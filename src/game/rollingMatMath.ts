/**
 * Pure mathematical kernel for rolling a flexible rectangular straw mat along its Z length
 * into a tight Archimedean spiral roll at the head end (z = -length / 2).
 *
 * Local coordinate convention:
 * - u in [-0.5, +0.5] spans mat width along X
 * - v in [0, 1] spans mat length from head (v = 0, z = -length/2) to foot (v = 1, z = +length/2)
 * - h in [-0.5, +0.5] spans mat thickness along surface normal
 * - progress in [0, 1]: 0 = laid completely flat on bed; 1 = rolled up neatly near headboard
 */

export interface RolledPoint {
  x: number;
  y: number;
  z: number;
  nx: number;
  ny: number;
  nz: number;
}

export function clamp01(v: number): number {
  if (v <= 0) return 0;
  if (v >= 1) return 1;
  return v;
}

export function easeInOutCubic(t: number): number {
  const c = clamp01(t);
  return c < 0.5 ? 4 * c * c * c : 1 - Math.pow(-2 * c + 2, 3) / 2;
}

/**
 * Computes the 3D position and surface normal of a point on a rolling straw mat.
 * Preserves arc-length along the mat so the rolled section forms a realistic spiral cylinder
 * resting cleanly atop the bed surface (y >= 0) without stretching or self-clipping.
 */
export function computeRolledMatPoint(
  u: number,
  v: number,
  h: number,
  width: number,
  length: number,
  thickness: number,
  progress: number,
): RolledPoint {
  const p = clamp01(progress);
  const x = u * width;

  // Distance along mat from head (0) to foot (length)
  const s = clamp01(v) * length;
  const halfLen = length * 0.5;
  const halfThick = thickness * 0.5;

  // Keep a tiny anchored flat flap near the headboard (8% of length) when fully rolled
  const minFlatLen = length * 0.08;
  const rollStart = length - p * (length - minFlatLen);

  if (p <= 0.0001 || s <= rollStart) {
    // Still flat on the bed board, bottom resting at y = 0
    const z = -halfLen + s;
    const y = halfThick + h * thickness;
    return { x, y, z, nx: 0, ny: 1, nz: 0 };
  }

  // Arc length wrapped into the spiral cylinder past the moving tangent line `rollStart`
  const arc = s - rollStart;

  // Spiral roll geometry: grows smoothly in radius as more length winds up
  // Base inner core radius r0 + radial pitch per radian b
  const r0 = 0.036;
  const b = (thickness * 1.18) / (Math.PI * 2); // each full 2*PI turn adds ~1.18*thickness

  // Solve arc-length integral s(theta) ≈ r0*theta + 0.5*b*theta^2 for theta >= 0
  // Quadratic formula: 0.5*b*theta^2 + r0*theta - arc = 0
  const disc = r0 * r0 + 2 * b * arc;
  const theta = (-r0 + Math.sqrt(Math.max(0, disc))) / Math.max(1e-6, b);

  // Instantaneous radius of this point in the spiral
  const r = r0 + b * theta;

  // Outer radius of the entire roll so the roll center rises smoothly to rest flush on the bed
  const totalRolledArc = Math.max(0, length - rollStart);
  const totalDisc = r0 * r0 + 2 * b * totalRolledArc;
  const maxTheta = (-r0 + Math.sqrt(Math.max(0, totalDisc))) / Math.max(1e-6, b);
  const outerR = r0 + b * maxTheta;

  // Center of the spiral cylinder sits directly above `rollStart` at height `outerR + halfThick`
  const centerZ = -halfLen + rollStart;
  const centerY = outerR + halfThick;

  // Angle measured from bottom tangent (-PI/2) winding upward (+Z -> +Y -> -Z -> -Y)
  // At theta = 0: sin(0)=0, cos(0)=1 -> z = centerZ, y = centerY - r (meets flat sheet smoothly!)
  const sinT = Math.sin(theta);
  const cosT = Math.cos(theta);

  // Outward radial unit vector from roll center is (0, -cosT, sinT)
  // Inward normal (originally +Y when flat) is (0, cosT, -sinT)
  const radWithThick = r - h * thickness;
  const z = centerZ + sinT * radWithThick;
  const y = Math.max(0, centerY - cosT * radWithThick);

  const ny = cosT;
  const nz = -sinT;

  return { x, y, z, nx: 0, ny, nz };
}
