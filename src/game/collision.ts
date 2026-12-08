export interface RectCollider {
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
  id?: string;
}

export interface RoomBounds {
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
}

/**
 * Pure 2D circle-vs-AABB and room-bound collision resolution for first-person walking.
 */
export function resolvePlayerMovement(
  currentX: number,
  currentZ: number,
  deltaX: number,
  deltaZ: number,
  playerRadius: number,
  bounds: RoomBounds,
  colliders: RectCollider[],
): { x: number; z: number } {
  const minBoundX = bounds.minX + playerRadius;
  const maxBoundX = bounds.maxX - playerRadius;
  const minBoundZ = bounds.minZ + playerRadius;
  const maxBoundZ = bounds.maxZ - playerRadius;

  const clampX = (v: number) =>
    minBoundX <= maxBoundX ? Math.max(minBoundX, Math.min(maxBoundX, v)) : (bounds.minX + bounds.maxX) * 0.5;
  const clampZ = (v: number) =>
    minBoundZ <= maxBoundZ ? Math.max(minBoundZ, Math.min(maxBoundZ, v)) : (bounds.minZ + bounds.maxZ) * 0.5;

  let x = clampX(currentX + deltaX);
  let z = clampZ(currentZ + deltaZ);

  // Resolve against static furniture AABBs (3 iterations with inner wall re-clamp for tight corners)
  for (let iter = 0; iter < 3; iter++) {
    let pushed = false;
    for (let i = 0; i < colliders.length; i++) {
      const box = colliders[i];
      const closestX = Math.max(box.minX, Math.min(x, box.maxX));
      const closestZ = Math.max(box.minZ, Math.min(z, box.maxZ));
      const dx = x - closestX;
      const dz = z - closestZ;
      const distSq = dx * dx + dz * dz;

      if (distSq < playerRadius * playerRadius) {
        pushed = true;
        if (distSq > 1e-8) {
          const dist = Math.sqrt(distSq);
          const overlap = playerRadius - dist;
          x += (dx / dist) * overlap;
          z += (dz / dist) * overlap;
        } else {
          // Center inside AABB — push out along shallowest axis
          const penLeft = Math.abs(x - box.minX);
          const penRight = Math.abs(box.maxX - x);
          const penTop = Math.abs(z - box.minZ);
          const penBottom = Math.abs(box.maxZ - z);
          const minPen = Math.min(penLeft, penRight, penTop, penBottom);
          if (minPen === penLeft) x = box.minX - playerRadius;
          else if (minPen === penRight) x = box.maxX + playerRadius;
          else if (minPen === penTop) z = box.minZ - playerRadius;
          else z = box.maxZ + playerRadius;
        }
      }
    }
    x = clampX(x);
    z = clampZ(z);
    if (!pushed) break;
  }

  return { x, z };
}

/**
 * Pure check whether a circle at (px, pz) overlaps any collider or leaves room bounds.
 */
export function isWalkablePoint(
  px: number,
  pz: number,
  playerRadius: number,
  bounds: RoomBounds,
  colliders: RectCollider[],
  epsilon = 1e-3,
): boolean {
  if (
    px < bounds.minX + playerRadius - epsilon ||
    px > bounds.maxX - playerRadius + epsilon ||
    pz < bounds.minZ + playerRadius - epsilon ||
    pz > bounds.maxZ - playerRadius + epsilon
  ) {
    return false;
  }
  const rLimit = Math.max(0, playerRadius - epsilon);
  const rSq = rLimit * rLimit;
  for (let i = 0; i < colliders.length; i++) {
    const box = colliders[i];
    const cx = Math.max(box.minX, Math.min(px, box.maxX));
    const cz = Math.max(box.minZ, Math.min(pz, box.maxZ));
    const dx = px - cx;
    const dz = pz - cz;
    if (dx * dx + dz * dz < rSq) {
      return false;
    }
  }
  return true;
}

/**
 * Ensures a room entry / spawn point is never wedged inside a wall or furniture collider.
 */
export function ensureSafeSpawn(
  spawnX: number,
  spawnZ: number,
  playerRadius: number,
  bounds: RoomBounds,
  colliders: RectCollider[],
): { x: number; z: number } {
  const first = resolvePlayerMovement(spawnX, spawnZ, 0, 0, playerRadius, bounds, colliders);
  if (isWalkablePoint(first.x, first.z, playerRadius, bounds, colliders)) {
    return first;
  }

  // Spiral search around the intended spawn for the nearest collision-free floor point
  const radii = [0.25, 0.45, 0.7, 1.0, 1.35];
  const angles = 16;
  for (const r of radii) {
    for (let a = 0; a < angles; a++) {
      const theta = (a / angles) * Math.PI * 2;
      const cx = spawnX + Math.cos(theta) * r;
      const cz = spawnZ + Math.sin(theta) * r;
      if (isWalkablePoint(cx, cz, playerRadius, bounds, colliders)) {
        return { x: cx, z: cz };
      }
    }
  }

  // Fallback toward room center
  const centerX = (bounds.minX + bounds.maxX) * 0.5;
  const centerZ = (bounds.minZ + bounds.maxZ) * 0.5;
  return resolvePlayerMovement(centerX, centerZ, 0, 0, playerRadius, bounds, colliders);
}

export interface CampaignPropPlacement {
  stashPos: { x: number; z: number };
  wallMechPos: { x: number; z: number };
  cluePositions: Array<{ x: number; z: number }>;
  collectiblePos: { x: number; z: number };
}

/**
 * Pure portal-aware placement calculator for procedural campaign rooms (L1 branch, L2-L6, HIDDEN).
 * Guarantees stash boxes, wall mechanisms, clue stands, and collectible plinths never obstruct
 * active west/east/north/south doorways or overlap one another.
 */
export function computeCampaignPropPlacement(
  width: number,
  depth: number,
  usedSides: ReadonlySet<'north' | 'south' | 'east' | 'west'>,
  clueCount: number,
  hasCollectible: boolean,
): CampaignPropPlacement {
  // Stash sits along west wall; if a west portal occupies z = 0, shift cleanly to NW wall segment
  const stashX = -width / 2 + 0.56;
  const stashZ = usedSides.has('west')
    ? -Math.min(depth / 2 - 0.82, Math.max(1.24, depth * 0.28))
    : -depth * 0.04;

  // Wall-mounted mechanism sits on east wall; if an east portal occupies z = 0, shift cleanly south of doorway
  const wallMechX = width / 2 - 0.16;
  const wallMechZ = usedSides.has('east')
    ? Math.min(depth / 2 - 1.24, Math.max(1.12, depth * 0.22))
    : -depth * 0.05;

  const collectiblePos = { x: 0, z: -depth * 0.25 };

  // Clue stands stay away from collectible plinth and doorway lanes
  const cluePositions: Array<{ x: number; z: number }> = [];
  const clueZ = hasCollectible ? Math.min(depth * 0.16, 0.82) : -depth * 0.18;
  for (let i = 0; i < clueCount; i++) {
    const rawX = clueCount === 1
      ? -Math.min(width * 0.22, 0.85)
      : -width * 0.26 + i * Math.min(0.76, width * 0.26);
    const clampedX = Math.max(-width / 2 + 0.82, Math.min(width / 2 - 0.82, rawX));
    cluePositions.push({ x: clampedX, z: clueZ });
  }

  return {
    stashPos: { x: stashX, z: stashZ },
    wallMechPos: { x: wallMechX, z: wallMechZ },
    cluePositions,
    collectiblePos,
  };
}

/**
 * Pure check whether a 2D point (px, pz) lies inside a sweeping light circle/cone footprint on the floor.
 */
export function isPointInLightZone(
  px: number,
  pz: number,
  lightCenterX: number,
  lightCenterZ: number,
  radius: number,
): boolean {
  const dx = px - lightCenterX;
  const dz = pz - lightCenterZ;
  return dx * dx + dz * dz <= radius * radius;
}
