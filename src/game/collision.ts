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
  let x = currentX + deltaX;
  let z = currentZ + deltaZ;

  // Clamp to inner room walls
  x = Math.max(bounds.minX + playerRadius, Math.min(bounds.maxX - playerRadius, x));
  z = Math.max(bounds.minZ + playerRadius, Math.min(bounds.maxZ - playerRadius, z));

  // Resolve against static furniture AABBs (2 iterations for corners)
  for (let iter = 0; iter < 2; iter++) {
    for (let i = 0; i < colliders.length; i++) {
      const box = colliders[i];
      const closestX = Math.max(box.minX, Math.min(x, box.maxX));
      const closestZ = Math.max(box.minZ, Math.min(z, box.maxZ));
      const dx = x - closestX;
      const dz = z - closestZ;
      const distSq = dx * dx + dz * dz;

      if (distSq < playerRadius * playerRadius) {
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
  }

  // Re-clamp to room bounds
  x = Math.max(bounds.minX + playerRadius, Math.min(bounds.maxX - playerRadius, x));
  z = Math.max(bounds.minZ + playerRadius, Math.min(bounds.maxZ - playerRadius, z));

  return { x, z };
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
