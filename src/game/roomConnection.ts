import { RectCollider, RoomBounds, resolvePlayerMovement } from './collision';
import { GameState, RoomId } from './types';

export type WallCardinal = 'north' | 'south' | 'east' | 'west';

export interface DoorOpeningSpec {
  /** Local portal / object ID on this room (matches portalSpawns / doorVisuals key) */
  portalId: string;
  /** Connected neighbor room ID */
  targetRoom: RoomId;
  /** Matching portalId on the neighbor room */
  targetPortalId: string;
  /** Which wall of this room the opening lies on */
  side: WallCardinal;
  /** Doorway center on the INNER wall face in room-local coordinates */
  anchorX: number;
  anchorZ: number;
  /** Outward unit normal pointing OUT of this room into the neighbor */
  outX: number;
  outZ: number;
  /** Clear opening width in meters (default 0.9) */
  width: number;
  /** Clear opening height in meters (default 2.1) */
  height: number;
  /** Thickness of this room's wall from inner face to outer face */
  wallThickness: number;
  /** Optional extra corridor/driveway gap between outer wall faces (default 0) */
  extraGap?: number;
  /** Whether crossing this opening is a cross-chapter exit */
  isLevelExit?: boolean;
  /** Returns true when the door/fence/gate is currently open & physically passable */
  isOpen: (state: GameState) => boolean;
}

export interface NeighborPlacement {
  /** World X offset of neighbor room origin in active room coordinates */
  offsetX: number;
  /** World Z offset of neighbor room origin in active room coordinates */
  offsetZ: number;
  /** Y-axis rotation (radians) applied to neighborRoom.group so portals align face-to-face */
  rotY: number;
  /** Midpoint between Room A's outer wall face and Room B's outer wall face (in Room A coords) */
  jointX: number;
  jointZ: number;
  /** Total span between Room A inner wall face and Room B inner wall face */
  bridgeDepth: number;
  /** Clear width of the doorway bridge */
  bridgeWidth: number;
  /** Clear height of the doorway bridge */
  bridgeHeight: number;
  /** Yaw orientation of the bridge (parallel to opening normal) */
  bridgeYaw: number;
}

export function normalizeAngle(angle: number): number {
  let a = angle;
  while (a > Math.PI) a -= Math.PI * 2;
  while (a < -Math.PI) a += Math.PI * 2;
  return a;
}

/**
 * Right-handed Y-axis rotation matching Three.js Object3D.rotation.y:
 * x' = x * cos(rotY) + z * sin(rotY)
 * z' = -x * sin(rotY) + z * cos(rotY)
 */
export function rotateXZ(x: number, z: number, rotY: number): { x: number; z: number } {
  const c = Math.cos(rotY);
  const s = Math.sin(rotY);
  return {
    x: x * c + z * s,
    z: -x * s + z * c,
  };
}

/**
 * Returns the outward unit normal vector for a cardinal room wall.
 */
export function cardinalOutwardNormal(side: WallCardinal): { outX: number; outZ: number } {
  switch (side) {
    case 'north':
      return { outX: 0, outZ: -1 };
    case 'south':
      return { outX: 0, outZ: 1 };
    case 'east':
      return { outX: 1, outZ: 0 };
    case 'west':
      return { outX: -1, outZ: 0 };
  }
}

/**
 * Computes the exact 3D placement (offsetX, offsetZ, rotY) of neighbor Room B
 * inside active Room A's coordinate frame so that Room B's opening faces opposite
 * to Room A's opening and their outer wall faces meet cleanly with zero overlap or gap.
 */
export function computeNeighborPlacement(
  activeOpening: DoorOpeningSpec,
  neighborOpening: DoorOpeningSpec,
): NeighborPlacement {
  const targetAngle = Math.atan2(-activeOpening.outX, -activeOpening.outZ);
  const neighborAngle = Math.atan2(neighborOpening.outX, neighborOpening.outZ);
  const rotY = normalizeAngle(targetAngle - neighborAngle);

  const extraGap = Math.max(activeOpening.extraGap ?? 0, neighborOpening.extraGap ?? 0);

  // Room A's outer wall face (plus half of any exterior driveway/corridor gap)
  const aOuterX = activeOpening.anchorX + activeOpening.outX * (activeOpening.wallThickness + extraGap);
  const aOuterZ = activeOpening.anchorZ + activeOpening.outZ * (activeOpening.wallThickness + extraGap);

  // Room B's outer wall face in Room B local coordinates
  const bOuterX = neighborOpening.anchorX + neighborOpening.outX * neighborOpening.wallThickness;
  const bOuterZ = neighborOpening.anchorZ + neighborOpening.outZ * neighborOpening.wallThickness;

  const rotB = rotateXZ(bOuterX, bOuterZ, rotY);
  const offsetX = aOuterX - rotB.x;
  const offsetZ = aOuterZ - rotB.z;

  const bridgeDepth = activeOpening.wallThickness + neighborOpening.wallThickness + extraGap;
  const jointX = activeOpening.anchorX + activeOpening.outX * (bridgeDepth * 0.5);
  const jointZ = activeOpening.anchorZ + activeOpening.outZ * (bridgeDepth * 0.5);

  return {
    offsetX,
    offsetZ,
    rotY,
    jointX,
    jointZ,
    bridgeDepth,
    bridgeWidth: Math.min(activeOpening.width, neighborOpening.width),
    bridgeHeight: Math.min(activeOpening.height, neighborOpening.height),
    bridgeYaw: Math.atan2(activeOpening.outX, activeOpening.outZ),
  };
}

/**
 * Converts a player world position (x, z) and camera yaw in active Room A
 * into the exact equivalent local position and yaw inside neighbor Room B
 * when Room B is promoted to become the new active room at origin (0, 0, 0).
 */
export function worldToNeighborLocal(
  worldX: number,
  worldZ: number,
  worldYaw: number,
  placement: Pick<NeighborPlacement, 'offsetX' | 'offsetZ' | 'rotY'>,
): { x: number; z: number; yaw: number } {
  const relX = worldX - placement.offsetX;
  const relZ = worldZ - placement.offsetZ;
  const local = rotateXZ(relX, relZ, -placement.rotY);
  return {
    x: local.x,
    z: local.z,
    yaw: normalizeAngle(worldYaw - placement.rotY),
  };
}

/**
 * Resolves circle-vs-room movement while allowing the player to walk seamlessly
 * straight through open doorway throats into mounted neighbor rooms,
 * while still colliding against solid walls, jambs, closed doors, and furniture.
 */
export function resolveConnectedMovement(
  x: number,
  z: number,
  dx: number,
  dz: number,
  radius: number,
  bounds: RoomBounds,
  colliders: RectCollider[],
  openings: DoorOpeningSpec[],
  state: GameState,
): { x: number; z: number } {
  const openList = openings.filter((op) => op.isOpen(state));
  if (openList.length === 0) {
    return resolvePlayerMovement(x, z, dx, dz, radius, bounds, colliders);
  }

  let nx = x + dx;
  let nz = z + dz;

  // Determine relaxed bounds when aligned with an open doorway throat
  let minX = bounds.minX + radius;
  let maxX = bounds.maxX - radius;
  let minZ = bounds.minZ + radius;
  let maxZ = bounds.maxZ - radius;

  // Check if player is currently inside any open doorway throat (or aligned to enter one)
  for (const op of openList) {
    const passHalf = Math.max(0.26, op.width * 0.5 - radius * 0.45);
    const funnelHalf = op.width * 0.5 + 0.04;
    const throatReach = op.wallThickness + (op.extraGap ?? 0) + 0.55;

    if (op.side === 'north') {
      const aligned = Math.abs(nx - op.anchorX) <= funnelHalf || Math.abs(x - op.anchorX) <= passHalf;
      const enteringOrInside = nz < bounds.minZ + radius + 0.06 || z < bounds.minZ + radius;
      if (aligned && enteringOrInside) {
        minZ = Math.min(minZ, op.anchorZ - throatReach);
        if (nz < bounds.minZ + radius) {
          const targetX = Math.max(op.anchorX - passHalf, Math.min(op.anchorX + passHalf, nx));
          nx += (targetX - nx) * 0.65;
        }
      }
    } else if (op.side === 'south') {
      const aligned = Math.abs(nx - op.anchorX) <= funnelHalf || Math.abs(x - op.anchorX) <= passHalf;
      const enteringOrInside = nz > bounds.maxZ - radius - 0.06 || z > bounds.maxZ - radius;
      if (aligned && enteringOrInside) {
        maxZ = Math.max(maxZ, op.anchorZ + throatReach);
        if (nz > bounds.maxZ - radius) {
          const targetX = Math.max(op.anchorX - passHalf, Math.min(op.anchorX + passHalf, nx));
          nx += (targetX - nx) * 0.65;
        }
      }
    } else if (op.side === 'east') {
      const aligned = Math.abs(nz - op.anchorZ) <= funnelHalf || Math.abs(z - op.anchorZ) <= passHalf;
      const enteringOrInside = nx > bounds.maxX - radius - 0.06 || x > bounds.maxX - radius;
      if (aligned && enteringOrInside) {
        maxX = Math.max(maxX, op.anchorX + throatReach);
        if (nx > bounds.maxX - radius) {
          const targetZ = Math.max(op.anchorZ - passHalf, Math.min(op.anchorZ + passHalf, nz));
          nz += (targetZ - nz) * 0.65;
        }
      }
    } else if (op.side === 'west') {
      const aligned = Math.abs(nz - op.anchorZ) <= funnelHalf || Math.abs(z - op.anchorZ) <= passHalf;
      const enteringOrInside = nx < bounds.minX + radius + 0.06 || x < bounds.minX + radius;
      if (aligned && enteringOrInside) {
        minX = Math.min(minX, op.anchorX - throatReach);
        if (nx < bounds.minX + radius) {
          const targetZ = Math.max(op.anchorZ - passHalf, Math.min(op.anchorZ + passHalf, nz));
          nz += (targetZ - nz) * 0.65;
        }
      }
    }
  }

  // Clamp to expanded bounds
  nx = Math.max(minX, Math.min(maxX, nx));
  nz = Math.max(minZ, Math.min(maxZ, nz));

  // Push out from internal furniture AABBs (2 iterations for corners)
  for (let iter = 0; iter < 2; iter++) {
    for (const c of colliders) {
      const closestX = Math.max(c.minX, Math.min(nx, c.maxX));
      const closestZ = Math.max(c.minZ, Math.min(nz, c.maxZ));
      const vx = nx - closestX;
      const vz = nz - closestZ;
      const distSq = vx * vx + vz * vz;

      if (distSq < radius * radius) {
        if (distSq > 1e-8) {
          const dist = Math.sqrt(distSq);
          const overlap = radius - dist;
          nx += (vx / dist) * overlap;
          nz += (vz / dist) * overlap;
        } else {
          const penLeft = Math.abs(nx - c.minX);
          const penRight = Math.abs(c.maxX - nx);
          const penTop = Math.abs(nz - c.minZ);
          const penBottom = Math.abs(c.maxZ - nz);
          const minPen = Math.min(penLeft, penRight, penTop, penBottom);
          if (minPen === penLeft) nx = c.minX - radius;
          else if (minPen === penRight) nx = c.maxX + radius;
          else if (minPen === penTop) nz = c.minZ - radius;
          else nz = c.maxZ + radius;
        }
      }
    }
  }

  // Final bound clamp
  nx = Math.max(minX, Math.min(maxX, nx));
  nz = Math.max(minZ, Math.min(maxZ, nz));

  return { x: nx, z: nz };
}

/**
 * Detects whether the player has walked past the threshold plane of an open doorway
 * into the adjoining neighbor room. Uses a small positive hysteresis margin (+0.04m
 * past the outer wall joint) so room transitions never oscillate at the seam.
 */
export function detectCrossedOpening(
  x: number,
  z: number,
  openings: DoorOpeningSpec[],
  state: GameState,
): DoorOpeningSpec | null {
  for (const op of openings) {
    if (!op.isOpen(state)) continue;
    const relX = x - op.anchorX;
    const relZ = z - op.anchorZ;
    // Signed depth past inner wall face along outward normal
    const depth = relX * op.outX + relZ * op.outZ;
    // Tangent offset along the wall
    const tangent = Math.abs(relX * -op.outZ + relZ * op.outX);
    const triggerDepth = op.wallThickness + (op.extraGap ?? 0) * 0.5 + 0.04;
    if (depth >= triggerDepth && tangent <= op.width * 0.5 + 0.16) {
      return op;
    }
  }
  return null;
}
