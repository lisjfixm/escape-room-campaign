import * as THREE from 'three';
import { MaterialLibrary } from './materials';
import { addContactShadow } from './roomHelpers';

/**
 * Creates a rounded rectangle 2D THREE.Shape centered at (0, 0).
 */
export function createRoundedRectShape(w: number, h: number, radius: number): THREE.Shape {
  const s = new THREE.Shape();
  const r = Math.min(radius, w * 0.45, h * 0.45);
  const hw = w / 2;
  const hh = h / 2;
  s.moveTo(-hw + r, -hh);
  s.lineTo(hw - r, -hh);
  s.quadraticCurveTo(hw, -hh, hw, -hh + r);
  s.lineTo(hw, hh - r);
  s.quadraticCurveTo(hw, hh, hw - r, hh);
  s.lineTo(-hw + r, hh);
  s.quadraticCurveTo(-hw, hh, -hw, hh - r);
  s.lineTo(-hw, -hh + r);
  s.quadraticCurveTo(-hw, -hh, -hw + r, -hh);
  return s;
}

/**
 * Creates a crisp chamfered / beveled rounded-corner 3D panel centered at (0, 0, 0).
 * Catches realistic specular edge highlights instead of razor-sharp BoxGeometry corners.
 */
export function createBeveledPanel(
  w: number,
  h: number,
  depth: number,
  cornerRadius = 0.015,
  bevel = 0.008,
): THREE.ExtrudeGeometry {
  const b = Math.min(bevel, depth * 0.35, w * 0.2, h * 0.2);
  const shape = createRoundedRectShape(Math.max(0.01, w - b * 2), Math.max(0.01, h - b * 2), cornerRadius);
  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: Math.max(0.004, depth - b * 2),
    bevelEnabled: true,
    bevelThickness: b,
    bevelSize: b,
    bevelSegments: 2,
    curveSegments: 6,
  });
  geo.center();
  return geo;
}

/**
 * Creates an organic, puffed, pillowy cushion / mattress / quilt / soap geometry.
 * Uses smooth superellipsoid edge rounding plus subtle organic surface undulation.
 */
export function createSoftCushionGeo(
  w: number,
  h: number,
  d: number,
  segX = 12,
  segY = 4,
  segZ = 10,
  dentCenter = 0.0,
): THREE.BufferGeometry {
  const geo = new THREE.BoxGeometry(w, h, d, segX, segY, segZ);
  const pos = geo.attributes.position;
  const hw = w / 2;
  const hh = h / 2;
  const hd = d / 2;

  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);
    const nx = x / hw; // -1..1
    const ny = y / hh;
    const nz = z / hd;

    // Pillow profile: smoothly taper thickness near edges and corners
    const edgeX = Math.cos(nx * Math.PI * 0.5);
    const edgeZ = Math.cos(nz * Math.PI * 0.5);
    const puff = Math.pow(Math.max(0, edgeX * edgeZ), 0.38);
    // Subtle corner pinch inward
    const cornerRound = 1 - 0.06 * (nx * nx * nz * nz);
    // Optional gentle head/fold impression on top surface
    const r2 = nx * nx + nz * nz;
    const dent = ny > 0 ? -dentCenter * Math.exp(-r2 * 2.8) * hh : 0;
    // Soft cloth wrinkle ripple
    const ripple = Math.sin(nx * 5.2 + nz * 3.7) * 0.035 * hh * puff;

    pos.setXYZ(
      i,
      x * cornerRound,
      y * (0.28 + 0.82 * puff) + dent + ripple,
      z * cornerRound,
    );
  }
  geo.computeVertexNormals();
  return geo;
}

/**
 * Creates a sculpted draped hanging cloth (towel, curtain rag, folded fabric) with organic folds.
 * Origin at top-center (hangs downward in -Y, spans Z width, rippled along X).
 */
export function createDrapedClothGeo(
  width: number,
  height: number,
  thickness = 0.012,
  folds = 4,
): THREE.BufferGeometry {
  const geo = new THREE.BoxGeometry(thickness, height, width, 2, 12, 16);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    const z = pos.getZ(i);
    // Normalized hang factor: 0 at top hook, 1 at bottom hem (clamped against fp rounding)
    const hangT = Math.max(0, Math.min(1, 0.5 - y / height));
    const nz = z / (width / 2); // -1..1
    // Narrow slightly near the top hanging peg, flare gently lower down
    const gather = 0.42 + 0.62 * Math.pow(hangT, 0.55);
    // Vertical drapery folds growing downward
    const wave = Math.sin(nz * folds * Math.PI + hangT * 1.4) * 0.018 * (0.25 + hangT * 0.95);
    // Natural gravity curve away from wall slightly
    const belly = Math.sin(hangT * Math.PI) * 0.014;
    pos.setXYZ(i, x + wave + belly, y - height / 2, z * gather);
  }
  geo.computeVertexNormals();
  return geo;
}

/**
 * Creates a true 3D helical spring/coil tube geometry along the Y axis.
 */
export function createHelicalCoilGeo(
  radius: number,
  height: number,
  turns: number,
  tubeRadius: number,
  segments = 48,
): THREE.TubeGeometry {
  const pts: THREE.Vector3[] = [];
  for (let i = 0; i <= segments; i++) {
    const t = i / segments;
    const ang = t * turns * Math.PI * 2;
    pts.push(new THREE.Vector3(Math.cos(ang) * radius, (t - 0.5) * height, Math.sin(ang) * radius));
  }
  const curve = new THREE.CatmullRomCurve3(pts);
  return new THREE.TubeGeometry(curve, segments, tubeRadius, 6, false);
}

/**
 * Creates an authentic extruded spoked industrial steel gear with machined teeth and central hub.
 */
export function createSpokedGearGeo(
  outerR: number,
  innerR: number,
  teeth: number,
  thickness: number,
): THREE.ExtrudeGeometry {
  const shape = new THREE.Shape();
  const step = (Math.PI * 2) / teeth;
  const rootR = outerR * 0.84;
  for (let i = 0; i < teeth; i++) {
    const a0 = i * step;
    const a1 = a0 + step * 0.18;
    const a2 = a0 + step * 0.34;
    const a3 = a0 + step * 0.62;
    const a4 = a0 + step * 0.78;
    if (i === 0) shape.moveTo(Math.cos(a0) * rootR, Math.sin(a0) * rootR);
    else shape.lineTo(Math.cos(a0) * rootR, Math.sin(a0) * rootR);
    shape.lineTo(Math.cos(a1) * rootR, Math.sin(a1) * rootR);
    shape.lineTo(Math.cos(a2) * outerR, Math.sin(a2) * outerR);
    shape.lineTo(Math.cos(a3) * outerR, Math.sin(a3) * outerR);
    shape.lineTo(Math.cos(a4) * rootR, Math.sin(a4) * rootR);
  }
  shape.closePath();

  // Hollow hub bore
  const bore = new THREE.Path();
  bore.absarc(0, 0, innerR, 0, Math.PI * 2, true);
  shape.holes.push(bore);

  // 4 lightening weight-reduction holes around gear web
  const webR = (rootR + innerR) * 0.52;
  const holeR = (rootR - innerR) * 0.26;
  if (holeR > 0.014) {
    for (let k = 0; k < 4; k++) {
      const ka = (k / 4) * Math.PI * 2 + Math.PI / 4;
      const hole = new THREE.Path();
      hole.absarc(Math.cos(ka) * webR, Math.sin(ka) * webR, holeR, 0, Math.PI * 2, true);
      shape.holes.push(hole);
    }
  }

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: thickness,
    bevelEnabled: true,
    bevelThickness: 0.004,
    bevelSize: 0.004,
    bevelSegments: 1,
    curveSegments: 8,
  });
  geo.center();
  return geo;
}

/**
 * Builds a realistic vintage industrial hanging pendant lamp with spun-enamel Lathe shade,
 * stepped porcelain socket, pear-shaped Edison bulb, and wire birdcage guard.
 */
export function createIndustrialHangingLamp(
  mats: MaterialLibrary,
  extraMats: THREE.Material[],
  cordLength = 0.36,
  isLit = true,
  bulbColor = 0xf4f0dc,
  emissiveColor = 0xdde6cc,
  emissiveIntensity = 1.85,
): { group: THREE.Group; bulbMat: THREE.MeshStandardMaterial } {
  const g = new THREE.Group();

  // Ceiling canopy rose
  const canopy = new THREE.Mesh(
    new THREE.LatheGeometry(
      [
        new THREE.Vector2(0.065, 0),
        new THREE.Vector2(0.058, -0.022),
        new THREE.Vector2(0.022, -0.042),
        new THREE.Vector2(0.012, -0.055),
      ],
      14,
    ),
    mats.darkIron,
  );
  g.add(canopy);

  // Braided cord
  const cord = new THREE.Mesh(new THREE.CylinderGeometry(0.007, 0.007, cordLength, 8), mats.agedRubber);
  cord.position.y = -cordLength / 2;
  g.add(cord);

  // Turned porcelain/brass lamp socket neck + flared spun-enamel industrial shade
  const shadeProfile = [
    new THREE.Vector2(0.022, 0.06),
    new THREE.Vector2(0.036, 0.045),
    new THREE.Vector2(0.042, 0.015),
    new THREE.Vector2(0.075, -0.01),
    new THREE.Vector2(0.165, -0.055),
    new THREE.Vector2(0.245, -0.115),
    new THREE.Vector2(0.258, -0.132),
    new THREE.Vector2(0.242, -0.14),
  ];
  const shadeMat = new THREE.MeshStandardMaterial({
    color: 0x282d2b,
    roughness: 0.42,
    metalness: 0.62,
    side: THREE.DoubleSide,
  });
  extraMats.push(shadeMat);
  const shade = new THREE.Mesh(new THREE.LatheGeometry(shadeProfile, 22), shadeMat);
  shade.position.y = -cordLength;
  g.add(shade);

  // Pear-shaped Edison glass bulb
  const bulbMat = new THREE.MeshStandardMaterial({
    color: isLit ? bulbColor : 0x262a28,
    emissive: new THREE.Color(isLit ? emissiveColor : 0x000000),
    emissiveIntensity: isLit ? emissiveIntensity : 0,
    roughness: isLit ? 0.22 : 0.7,
  });
  extraMats.push(bulbMat);

  const bulbProfile = [
    new THREE.Vector2(0.0, -0.13),
    new THREE.Vector2(0.028, -0.125),
    new THREE.Vector2(0.046, -0.105),
    new THREE.Vector2(0.042, -0.072),
    new THREE.Vector2(0.022, -0.035),
    new THREE.Vector2(0.018, -0.015),
  ];
  const bulb = new THREE.Mesh(new THREE.LatheGeometry(bulbProfile, 14), bulbMat);
  bulb.position.y = -cordLength - 0.015;
  g.add(bulb);

  // Curved wire birdcage guard around bulb
  const cageRing1 = new THREE.Mesh(new THREE.TorusGeometry(0.076, 0.005, 6, 16), mats.rustedIron);
  cageRing1.rotation.x = Math.PI / 2;
  cageRing1.position.y = -cordLength - 0.095;
  g.add(cageRing1);
  const cageRing2 = new THREE.Mesh(new THREE.TorusGeometry(0.056, 0.0045, 6, 14), mats.rustedIron);
  cageRing2.rotation.x = Math.PI / 2;
  cageRing2.position.y = -cordLength - 0.145;
  g.add(cageRing2);
  for (let i = 0; i < 4; i++) {
    const ang = (i / 4) * Math.PI * 2;
    const ribCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(Math.cos(ang) * 0.07, -cordLength - 0.05, Math.sin(ang) * 0.07),
      new THREE.Vector3(Math.cos(ang) * 0.08, -cordLength - 0.105, Math.sin(ang) * 0.08),
      new THREE.Vector3(Math.cos(ang) * 0.045, -cordLength - 0.16, Math.sin(ang) * 0.045),
      new THREE.Vector3(0, -cordLength - 0.175, 0),
    ]);
    const rib = new THREE.Mesh(new THREE.TubeGeometry(ribCurve, 8, 0.0038, 5, false), mats.rustedIron);
    g.add(rib);
  }

  return { group: g, bulbMat };
}

/**
 * Returns the vertical offset from a surface Y to center a Retro CRT so its rubber feet rest flush.
 */
export function getRetroCrtBaseOffset(height: number): number {
  return height * 0.5 + 0.019;
}

/**
 * Builds an authentic retro 1980s CCTV CRT monitor with beveled front bezel,
 * recessed screen, rotary knobs, and tapered rear cathode-ray housing (not a cube!).
 */
export function createRetroCRT(
  mats: MaterialLibrary,
  screenMat: THREE.Material,
  w = 0.44,
  h = 0.36,
  depth = 0.32,
): { group: THREE.Group; screenMesh: THREE.Mesh; shellMesh: THREE.Mesh } {
  const g = new THREE.Group();

  // Beveled front casing frame
  const frontBezel = new THREE.Mesh(createBeveledPanel(w, h, depth * 0.45, 0.028, 0.012), mats.darkIron);
  frontBezel.position.z = depth * 0.22;
  g.add(frontBezel);

  // Tapered trapezoidal rear cathode-ray tube housing
  const rearCone = new THREE.Mesh(
    new THREE.CylinderGeometry(Math.min(w, h) * 0.32, Math.max(w, h) * 0.56, depth * 0.62, 4),
    mats.cabinetIron,
  );
  rearCone.rotation.y = Math.PI / 4;
  rearCone.rotation.x = Math.PI / 2;
  rearCone.scale.set(w / Math.max(w, h), 1, h / Math.max(w, h));
  rearCone.position.z = -depth * 0.22;
  g.add(rearCone);

  // Recessed glowing CRT screen glass
  const screenW = w * 0.78;
  const screenH = h * 0.72;
  const screenMesh = new THREE.Mesh(new THREE.PlaneGeometry(screenW, screenH), screenMat);
  screenMesh.position.set(-w * 0.04, h * 0.03, depth * 0.452);
  g.add(screenMesh);

  // Side vertical control strip with 3 rotary tuning knobs & power LED
  for (let k = 0; k < 3; k++) {
    const knob = new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.013, 0.018, 10), mats.agedBrass);
    knob.rotation.x = Math.PI / 2;
    knob.position.set(w * 0.41, h * 0.16 - k * (h * 0.16), depth * 0.45);
    g.add(knob);
  }

  // Rubber support feet underneath (bottom touches y = -h * 0.5 - 0.019)
  for (const fx of [-w * 0.32, w * 0.32]) {
    const foot = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.024, 0.022, 8), mats.agedRubber);
    foot.position.set(fx, -h * 0.5 - 0.008, depth * 0.15);
    g.add(foot);
  }

  return { group: g, screenMesh, shellMesh: frontBezel };
}

/**
 * Generates a weathered enamel metal room/warning plaque with chamfered steel plate & rivets.
 */
export function createEnamelPlaque(
  mats: MaterialLibrary,
  extraMats: THREE.Material[],
  text: string,
  subtext: string,
  width = 0.32,
  height = 0.14,
  variant: 'dark' | 'warning' | 'cell' = 'cell',
): THREE.Group {
  const g = new THREE.Group();
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 112;
  const ctx = canvas.getContext('2d')!;

  const bg = variant === 'warning' ? '#6c2920' : variant === 'dark' ? '#1f2624' : '#26302d';
  const border = variant === 'warning' ? '#d4a64a' : '#a8a290';
  const fg = variant === 'warning' ? '#f3e5c2' : '#ded8c6';

  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 256, 112);
  ctx.strokeStyle = border;
  ctx.lineWidth = 6;
  ctx.strokeRect(8, 8, 240, 96);

  ctx.fillStyle = fg;
  ctx.font = 'bold 42px "IBM Plex Mono", "Noto Sans TC", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(text, 128, subtext ? 62 : 70);
  if (subtext) {
    ctx.font = '18px "Noto Sans TC", sans-serif';
    ctx.fillStyle = '#c5bfb0';
    ctx.fillText(subtext, 128, 92);
  }
  ctx.fillStyle = 'rgba(115, 62, 32, 0.55)';
  ctx.fillRect(0, 0, 20, 14);
  ctx.fillRect(232, 94, 24, 18);
  ctx.fillRect(160, 0, 22, 8);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;

  const faceMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: tex,
    roughness: 0.42,
    metalness: 0.35,
  });
  extraMats.push(faceMat);

  const plate = new THREE.Mesh(createBeveledPanel(width, height, 0.016, 0.012, 0.004), mats.rustedIron);
  g.add(plate);
  const face = new THREE.Mesh(new THREE.PlaneGeometry(width - 0.016, height - 0.016), faceMat);
  face.position.z = 0.009;
  g.add(face);

  // 4 domed brass rivets
  const rGeo = new THREE.SphereGeometry(0.0065, 8, 6);
  for (const sx of [-1, 1]) {
    for (const sy of [-1, 1]) {
      const rivet = new THREE.Mesh(rGeo, mats.agedBrass);
      rivet.scale.set(1, 1, 0.55);
      rivet.position.set(sx * (width / 2 - 0.018), sy * (height / 2 - 0.018), 0.009);
      g.add(rivet);
    }
  }
  return g;
}

/**
 * Adds architectural skirting baseboards, corner angle-iron guards, and ceiling edge molding.
 */
export function addArchitecturalTrim(
  group: THREE.Group,
  mats: MaterialLibrary,
  W: number,
  D: number,
  H: number,
  skipWalls: { north?: boolean; south?: boolean; east?: boolean; west?: boolean } = {},
) {
  const trim = new THREE.Group();
  trim.name = 'static_arch_trim';
  const baseH = 0.11;
  const baseT = 0.032;

  if (!skipWalls.east) {
    const bEast = new THREE.Mesh(new THREE.BoxGeometry(baseT, baseH, D), mats.concreteTrim);
    bEast.position.set(W / 2 - baseT / 2, baseH / 2, 0);
    trim.add(bEast);
  }
  if (!skipWalls.west) {
    const bWest = new THREE.Mesh(new THREE.BoxGeometry(baseT, baseH, D), mats.concreteTrim);
    bWest.position.set(-W / 2 + baseT / 2, baseH / 2, 0);
    trim.add(bWest);
  }
  if (!skipWalls.south) {
    const bSouth = new THREE.Mesh(new THREE.BoxGeometry(W, baseH, baseT), mats.concreteTrim);
    bSouth.position.set(0, baseH / 2, D / 2 - baseT / 2);
    trim.add(bSouth);
  }
  if (!skipWalls.north) {
    const bNorth = new THREE.Mesh(new THREE.BoxGeometry(W, baseH, baseT), mats.concreteTrim);
    bNorth.position.set(0, baseH / 2, -D / 2 + baseT / 2);
    trim.add(bNorth);
  }

  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      const col = new THREE.Mesh(new THREE.BoxGeometry(0.075, H, 0.075), mats.concreteTrim);
      col.position.set(sx * (W / 2 - 0.025), H / 2, sz * (D / 2 - 0.025));
      trim.add(col);

      for (const by of [0.45, 1.45, H - 0.35]) {
        const strap = new THREE.Mesh(createBeveledPanel(0.092, 0.038, 0.092, 0.008, 0.004), mats.rustedIron);
        strap.position.set(sx * (W / 2 - 0.025), by, sz * (D / 2 - 0.025));
        trim.add(strap);
      }
    }
  }

  const beamH = 0.12;
  const beamT = 0.1;
  const topE = new THREE.Mesh(new THREE.BoxGeometry(beamT, beamH, D), mats.concreteTrim);
  topE.position.set(W / 2 - beamT / 2, H - beamH / 2, 0);
  trim.add(topE);
  const topW = new THREE.Mesh(new THREE.BoxGeometry(beamT, beamH, D), mats.concreteTrim);
  topW.position.set(-W / 2 + beamT / 2, H - beamH / 2, 0);
  trim.add(topW);
  const topN = new THREE.Mesh(new THREE.BoxGeometry(W, beamH, beamT), mats.concreteTrim);
  topN.position.set(0, H - beamH / 2, -D / 2 + beamT / 2);
  trim.add(topN);
  const topS = new THREE.Mesh(new THREE.BoxGeometry(W, beamH, beamT), mats.concreteTrim);
  topS.position.set(0, H - beamH / 2, D / 2 - beamT / 2);
  trim.add(topS);

  group.add(trim);
}

/**
 * Multi-part industrial flanged pipe run with bolted clamp collars, spoked red valve & brass gauge.
 */
export function createIndustrialPipeRun(
  mats: MaterialLibrary,
  length: number,
  radius = 0.034,
  withValve = true,
  useCopper = false,
): THREE.Group {
  const g = new THREE.Group();
  const pipeMat = useCopper ? mats.copperPipe : mats.rustedIron;

  const mainPipe = new THREE.Mesh(new THREE.CylinderGeometry(radius, radius, length, 12), pipeMat);
  g.add(mainPipe);

  // Turned flanged joint collars along the run
  const collarCount = Math.max(2, Math.floor(length / 1.1));
  const flangeProfile = [
    new THREE.Vector2(radius, -0.028),
    new THREE.Vector2(radius * 1.55, -0.022),
    new THREE.Vector2(radius * 1.55, -0.008),
    new THREE.Vector2(radius * 1.32, 0),
    new THREE.Vector2(radius * 1.55, 0.008),
    new THREE.Vector2(radius * 1.55, 0.022),
    new THREE.Vector2(radius, 0.028),
  ];
  const collarGeo = new THREE.LatheGeometry(flangeProfile, 12);
  for (let i = 0; i <= collarCount; i++) {
    const y = -length / 2 + (i / collarCount) * length;
    const collar = new THREE.Mesh(collarGeo, mats.darkIron);
    collar.position.y = y;
    g.add(collar);
  }

  if (withValve) {
    // Brass valve bonnet + stem + red spoked handwheel
    const bonnet = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.028, 0.055, 10), mats.agedBrass);
    bonnet.rotation.z = Math.PI / 2;
    bonnet.position.set(radius + 0.022, 0.15, 0);
    g.add(bonnet);

    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.012, 0.11, 8), mats.agedBrass);
    stem.rotation.z = Math.PI / 2;
    stem.position.set(radius + 0.052, 0.15, 0);
    g.add(stem);

    const wheel = new THREE.Mesh(new THREE.TorusGeometry(0.078, 0.012, 8, 18), mats.redIron);
    wheel.rotation.y = Math.PI / 2;
    wheel.position.set(radius + 0.1, 0.15, 0);
    g.add(wheel);

    const nut = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 0.018, 6), mats.agedBrass);
    nut.rotation.z = Math.PI / 2;
    nut.position.set(radius + 0.105, 0.15, 0);
    g.add(nut);

    for (let s = 0; s < 3; s++) {
      const spoke = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.006, 0.145, 6), mats.redIron);
      spoke.rotation.x = (s / 3) * Math.PI;
      spoke.position.set(radius + 0.1, 0.15, 0);
      g.add(spoke);
    }

    // Industrial pressure gauge dial beside valve
    const gaugeStem = new THREE.Mesh(new THREE.CylinderGeometry(0.009, 0.009, 0.05, 8), mats.agedBrass);
    gaugeStem.rotation.z = Math.PI / 2;
    gaugeStem.position.set(radius + 0.018, -0.18, 0);
    g.add(gaugeStem);

    const gaugeBody = new THREE.Mesh(new THREE.CylinderGeometry(0.056, 0.052, 0.036, 16), mats.agedBrass);
    gaugeBody.rotation.z = Math.PI / 2;
    gaugeBody.position.set(radius + 0.042, -0.18, 0);
    g.add(gaugeBody);

    const gaugeRim = new THREE.Mesh(new THREE.TorusGeometry(0.053, 0.006, 6, 16), mats.darkIron);
    gaugeRim.rotation.y = Math.PI / 2;
    gaugeRim.position.set(radius + 0.06, -0.18, 0);
    g.add(gaugeRim);

    const gaugeFace = new THREE.Mesh(new THREE.CircleGeometry(0.049, 16), mats.gaugeFace);
    gaugeFace.rotation.y = Math.PI / 2;
    gaugeFace.position.set(radius + 0.061, -0.18, 0);
    g.add(gaugeFace);
  }

  return g;
}

/**
 * Recessed chamfered metal ventilation grille with stamped louvers & corner bolts.
 */
export function createWallVentGrille(mats: MaterialLibrary, w = 0.44, h = 0.28): THREE.Group {
  const g = new THREE.Group();
  const backing = new THREE.Mesh(new THREE.BoxGeometry(w - 0.02, h - 0.02, 0.026), mats.darkIron);
  g.add(backing);

  const frameShape = createRoundedRectShape(w, h, 0.02);
  const innerHole = new THREE.Path();
  const iw = w / 2 - 0.032;
  const ih = h / 2 - 0.032;
  innerHole.moveTo(-iw, -ih);
  innerHole.lineTo(iw, -ih);
  innerHole.lineTo(iw, ih);
  innerHole.lineTo(-iw, ih);
  innerHole.closePath();
  frameShape.holes.push(innerHole);

  const frameGeo = new THREE.ExtrudeGeometry(frameShape, {
    depth: 0.024,
    bevelEnabled: true,
    bevelThickness: 0.006,
    bevelSize: 0.006,
    bevelSegments: 2,
  });
  frameGeo.center();
  const frame = new THREE.Mesh(frameGeo, mats.rustedIron);
  frame.position.z = 0.014;
  g.add(frame);

  const slats = 6;
  for (let i = 0; i < slats; i++) {
    const sy = -h / 2 + 0.048 + (i / (slats - 1)) * (h - 0.096);
    const louver = new THREE.Mesh(createBeveledPanel(w - 0.06, 0.014, 0.034, 0.004, 0.003), mats.rustedIron);
    louver.position.set(0, sy, 0.012);
    louver.rotation.x = 0.44;
    g.add(louver);
  }
  return g;
}

/**
 * Sculpted wall-mounted curved porcelain prison washbasin with hollow D-shaped bowl,
 * scroll-cast wall brackets, gooseneck faucet, sculpted soap bar, S-trap pipe & beveled mirror.
 */
export function createPrisonSinkUnit(mats: MaterialLibrary): THREE.Group {
  const g = new THREE.Group();
  g.name = 'static_prison_sink';

  // Sculpted D-shaped curved porcelain outer basin shell (LatheGeometry half/full oval stretched cleanly)
  const basinProfile = [
    new THREE.Vector2(0.0, 0.72),
    new THREE.Vector2(0.085, 0.725),
    new THREE.Vector2(0.165, 0.765),
    new THREE.Vector2(0.22, 0.84),
    new THREE.Vector2(0.235, 0.905),
    new THREE.Vector2(0.228, 0.922),
    new THREE.Vector2(0.185, 0.922),
    new THREE.Vector2(0.172, 0.875),
    new THREE.Vector2(0.132, 0.805),
    new THREE.Vector2(0.06, 0.785),
    new THREE.Vector2(0.0, 0.78),
  ];
  const basinMesh = new THREE.Mesh(new THREE.LatheGeometry(basinProfile, 24), mats.agedPorcelain);
  basinMesh.scale.set(0.95, 1.0, 1.15);
  basinMesh.position.set(0.21, 0, 0);
  basinMesh.castShadow = true;
  basinMesh.receiveShadow = true;
  g.add(basinMesh);

  // Sculpted beveled porcelain backsplash deck joining curved basin cleanly to wall
  const backDeck = new THREE.Mesh(createBeveledPanel(0.12, 0.14, 0.52, 0.022, 0.008), mats.agedPorcelain);
  backDeck.position.set(0.06, 0.865, 0);
  g.add(backDeck);

  const splashLip = new THREE.Mesh(createBeveledPanel(0.036, 0.1, 0.5, 0.012, 0.006), mats.agedPorcelain);
  splashLip.position.set(0.018, 0.96, 0);
  g.add(splashLip);

  // Recessed shallow murky water & brass drain strainer inside hollow curved basin
  const basinWell = new THREE.Mesh(new THREE.CircleGeometry(0.145, 18), mats.murkyWater);
  basinWell.rotation.x = -Math.PI / 2;
  basinWell.scale.set(0.92, 1.12, 1);
  basinWell.position.set(0.21, 0.822, 0);
  g.add(basinWell);

  const drainRing = new THREE.Mesh(new THREE.TorusGeometry(0.024, 0.006, 6, 14), mats.agedBrass);
  drainRing.rotation.x = Math.PI / 2;
  drainRing.position.set(0.21, 0.79, 0);
  g.add(drainRing);

  // Two curved forged-iron gusset support brackets underneath (ExtrudeGeometry arch brackets!)
  const bracketShape = new THREE.Shape();
  bracketShape.moveTo(0, 0);
  bracketShape.lineTo(0.28, 0);
  bracketShape.lineTo(0.28, -0.028);
  bracketShape.quadraticCurveTo(0.11, -0.045, 0.03, -0.22);
  bracketShape.lineTo(0, -0.22);
  bracketShape.closePath();
  const bracketGeo = new THREE.ExtrudeGeometry(bracketShape, {
    depth: 0.024,
    bevelEnabled: true,
    bevelThickness: 0.004,
    bevelSize: 0.004,
    bevelSegments: 1,
  });
  for (const sz of [-0.15, 0.15]) {
    const bracket = new THREE.Mesh(bracketGeo, mats.rustedIron);
    bracket.position.set(0.005, 0.77, sz - 0.012);
    g.add(bracket);
  }

  // Curved copper S-trap drain pipe underneath leading into wall flange
  const drainCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.21, 0.75, 0),
    new THREE.Vector3(0.21, 0.56, 0),
    new THREE.Vector3(0.15, 0.51, 0),
    new THREE.Vector3(0.1, 0.58, 0),
    new THREE.Vector3(0.0, 0.58, 0),
  ]);
  const sTrap = new THREE.Mesh(new THREE.TubeGeometry(drainCurve, 18, 0.021, 10, false), mats.copperPipe);
  g.add(sTrap);
  const wallEscutcheon = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.042, 0.018, 12), mats.darkIron);
  wallEscutcheon.rotation.z = Math.PI / 2;
  wallEscutcheon.position.set(0.009, 0.58, 0);
  g.add(wallEscutcheon);

  // Curved brass gooseneck faucet + cross-head tap handles
  const faucetCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.04, 0.93, 0),
    new THREE.Vector3(0.08, 1.07, 0),
    new THREE.Vector3(0.16, 1.08, 0),
    new THREE.Vector3(0.19, 1.01, 0),
  ]);
  const faucet = new THREE.Mesh(new THREE.TubeGeometry(faucetCurve, 16, 0.011, 8, false), mats.agedBrass);
  g.add(faucet);
  const aerator = new THREE.Mesh(new THREE.CylinderGeometry(0.013, 0.015, 0.018, 10), mats.darkIron);
  aerator.position.set(0.19, 1.005, 0);
  g.add(aerator);

  for (const sz of [-0.095, 0.095]) {
    const knobBase = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.02, 0.045, 10), mats.agedBrass);
    knobBase.position.set(0.06, 0.945, sz);
    g.add(knobBase);
    for (const rotY of [0, Math.PI / 2]) {
      const handleBar = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.006, 0.056, 6), mats.agedBrass);
      handleBar.rotation.z = Math.PI / 2;
      handleBar.rotation.y = rotY;
      handleBar.position.set(0.06, 0.972, sz);
      g.add(handleBar);
    }
  }

  // Organic rounded bar of worn soap sitting on deck
  const soap = new THREE.Mesh(createSoftCushionGeo(0.058, 0.022, 0.086, 8, 3, 8), mats.oldPaper);
  soap.position.set(0.08, 0.942, 0.18);
  soap.rotation.y = 0.3;
  g.add(soap);

  // Beveled rounded-corner steel-framed mirror above sink
  const mirrorFrame = new THREE.Mesh(createBeveledPanel(0.032, 0.54, 0.42, 0.014, 0.006), mats.rustedIron);
  mirrorFrame.position.set(0.016, 1.48, 0);
  g.add(mirrorFrame);
  const mirrorPane = new THREE.Mesh(new THREE.PlaneGeometry(0.35, 0.46), mats.mirrorGlass);
  mirrorPane.rotation.y = Math.PI / 2;
  mirrorPane.position.set(0.034, 1.48, 0);
  g.add(mirrorPane);

  return g;
}

/**
 * Industrial caged bulkhead wall sconce lamp with stepped cast base & ribbed glass dome.
 */
export function createCagedWallSconce(
  mats: MaterialLibrary,
  extraMats: THREE.Material[],
  glowColor = 0xe8c78a,
  intensity = 1.4,
): THREE.Group {
  const g = new THREE.Group();
  const baseProfile = [
    new THREE.Vector2(0.115, 0),
    new THREE.Vector2(0.112, 0.02),
    new THREE.Vector2(0.095, 0.035),
    new THREE.Vector2(0.088, 0.048),
  ];
  const base = new THREE.Mesh(new THREE.LatheGeometry(baseProfile, 16), mats.darkIron);
  base.rotation.x = Math.PI / 2;
  g.add(base);

  const glowMat = new THREE.MeshStandardMaterial({
    color: intensity > 0.05 ? 0xf4ecd4 : 0x2a2f2d,
    emissive: new THREE.Color(glowColor),
    emissiveIntensity: intensity,
    roughness: intensity > 0.05 ? 0.3 : 0.72,
  });
  extraMats.push(glowMat);

  const glassDome = new THREE.Mesh(new THREE.SphereGeometry(0.072, 14, 10), glowMat);
  glassDome.scale.set(1, 1, 1.28);
  glassDome.position.z = 0.052;
  g.add(glassDome);

  const ring1 = new THREE.Mesh(new THREE.TorusGeometry(0.088, 0.007, 6, 16), mats.rustedIron);
  ring1.position.z = 0.042;
  g.add(ring1);
  const ring2 = new THREE.Mesh(new THREE.TorusGeometry(0.072, 0.006, 6, 14), mats.rustedIron);
  ring2.position.z = 0.098;
  g.add(ring2);
  for (let i = 0; i < 4; i++) {
    const ang = (i / 4) * Math.PI * 2;
    const ribCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(Math.cos(ang) * 0.09, Math.sin(ang) * 0.09, 0.035),
      new THREE.Vector3(Math.cos(ang) * 0.082, Math.sin(ang) * 0.082, 0.1),
      new THREE.Vector3(Math.cos(ang) * 0.03, Math.sin(ang) * 0.03, 0.145),
    ]);
    const rib = new THREE.Mesh(new THREE.TubeGeometry(ribCurve, 6, 0.0045, 5, false), mats.rustedIron);
    g.add(rib);
  }
  return g;
}

/**
 * Beveled cast-iron wall light switch box + vertical steel conduit pipe up to ceiling.
 */
export function createWallSwitchConduit(mats: MaterialLibrary, switchY = 1.28, ceilingH = 3.0): THREE.Group {
  const g = new THREE.Group();
  const box = new THREE.Mesh(createBeveledPanel(0.078, 0.122, 0.036, 0.01, 0.004), mats.darkIron);
  box.position.set(0, switchY, 0.018);
  g.add(box);
  const plate = new THREE.Mesh(createBeveledPanel(0.06, 0.102, 0.008, 0.006, 0.002), mats.agedBrass);
  plate.position.set(0, switchY, 0.038);
  g.add(plate);
  const toggle = new THREE.Mesh(new THREE.CylinderGeometry(0.005, 0.0075, 0.026, 8), mats.agedRubber);
  toggle.rotation.x = Math.PI / 2 - 0.35;
  toggle.position.set(0, switchY, 0.048);
  g.add(toggle);

  const topY = ceilingH - 0.12;
  const pipeLen = Math.max(0.2, topY - (switchY + 0.07));
  const pipe = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, pipeLen, 8), mats.rustedIron);
  pipe.position.set(0, switchY + 0.07 + pipeLen / 2, 0.018);
  g.add(pipe);

  const topCollar = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.022, 0.028, 10), mats.darkIron);
  topCollar.position.set(0, topY - 0.014, 0.018);
  g.add(topCollar);

  for (let y = switchY + 0.45; y < topY - 0.18; y += 0.65) {
    const clamp = new THREE.Mesh(new THREE.TorusGeometry(0.016, 0.005, 6, 10, Math.PI), mats.darkIron);
    clamp.rotation.x = Math.PI / 2;
    clamp.position.set(0, y, 0.012);
    g.add(clamp);
  }
  return g;
}

/**
 * Wall-mounted beveled wooden shelf on scroll brackets, loaded with rounded-spine books,
 * ribbed tin can, glass medicine bottle, and melted wax candle on saucer.
 */
export function createLoadedWallShelf(mats: MaterialLibrary, width = 0.92): THREE.Group {
  const g = new THREE.Group();
  const plank = new THREE.Mesh(createBeveledPanel(width, 0.034, 0.24, 0.012, 0.005), mats.agedWood);
  g.add(plank);

  // Curved cast-iron scroll brackets (ExtrudeGeometry)
  const brkShape = new THREE.Shape();
  brkShape.moveTo(0, 0);
  brkShape.lineTo(0.2, 0);
  brkShape.lineTo(0.2, -0.024);
  brkShape.quadraticCurveTo(0.07, -0.04, 0.024, -0.18);
  brkShape.lineTo(0, -0.18);
  brkShape.closePath();
  const brkGeo = new THREE.ExtrudeGeometry(brkShape, {
    depth: 0.02,
    bevelEnabled: true,
    bevelThickness: 0.003,
    bevelSize: 0.003,
    bevelSegments: 1,
  });
  for (const sx of [-width * 0.36, width * 0.36]) {
    const brk = new THREE.Mesh(brkGeo, mats.rustedIron);
    brk.rotation.y = -Math.PI / 2;
    brk.position.set(sx + 0.01, -0.017, -0.115);
    g.add(brk);
  }

  // Stack of hardbound books with rounded spines & recessed cream page blocks
  const coverMats = [mats.darkWood, mats.cabinetIron, mats.redIron, mats.darkLeather];
  for (let i = 0; i < 4; i++) {
    const bw = 0.165 - i * 0.008;
    const bh = 0.028;
    const bd = 0.12;
    const bookGrp = new THREE.Group();
    const pages = new THREE.Mesh(new THREE.BoxGeometry(bw - 0.01, bh - 0.008, bd - 0.008), mats.oldPaper);
    pages.position.x = 0.003;
    bookGrp.add(pages);
    const coverTop = new THREE.Mesh(createBeveledPanel(bw, 0.005, bd, 0.003, 0.001), coverMats[i % coverMats.length]);
    coverTop.position.y = bh / 2 - 0.002;
    bookGrp.add(coverTop);
    const coverBot = new THREE.Mesh(createBeveledPanel(bw, 0.005, bd, 0.003, 0.001), coverMats[i % coverMats.length]);
    coverBot.position.y = -bh / 2 + 0.002;
    bookGrp.add(coverBot);
    const spine = new THREE.Mesh(
      new THREE.CylinderGeometry(bh / 2, bh / 2, bd, 8, 1, false, Math.PI, Math.PI),
      coverMats[i % coverMats.length],
    );
    spine.rotation.x = Math.PI / 2;
    spine.position.x = -bw / 2 + 0.002;
    bookGrp.add(spine);

    bookGrp.position.set(-width * 0.28, 0.031 + i * 0.029, 0);
    bookGrp.rotation.y = (i - 1.5) * 0.09;
    g.add(bookGrp);
  }

  // Ribbed tin can & Lathe-turned glass medicine bottle with cork
  const can1 = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.105, 14), mats.rustedIron);
  can1.position.set(0.01, 0.07, -0.02);
  g.add(can1);
  for (const ry of [0.045, 0.07, 0.095]) {
    const rib = new THREE.Mesh(new THREE.TorusGeometry(0.0405, 0.0025, 5, 14), mats.darkIron);
    rib.rotation.x = Math.PI / 2;
    rib.position.set(0.01, ry, -0.02);
    g.add(rib);
  }

  const bottleProfile = [
    new THREE.Vector2(0, 0),
    new THREE.Vector2(0.028, 0),
    new THREE.Vector2(0.028, 0.068),
    new THREE.Vector2(0.013, 0.092),
    new THREE.Vector2(0.013, 0.115),
    new THREE.Vector2(0.016, 0.118),
    new THREE.Vector2(0.011, 0.12),
  ];
  const bottle = new THREE.Mesh(new THREE.LatheGeometry(bottleProfile, 12), mats.oldGlass);
  bottle.position.set(0.115, 0.017, 0.025);
  g.add(bottle);
  const cork = new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.009, 0.018, 8), mats.agedWood);
  cork.position.set(0.115, 0.14, 0.025);
  g.add(cork);

  // Turned tin saucer + melted wax candle stub with dripping ridge & wick
  const saucer = new THREE.Mesh(
    new THREE.LatheGeometry(
      [
        new THREE.Vector2(0, 0),
        new THREE.Vector2(0.044, 0),
        new THREE.Vector2(0.058, 0.014),
        new THREE.Vector2(0.052, 0.016),
        new THREE.Vector2(0.038, 0.005),
        new THREE.Vector2(0, 0.004),
      ],
      14,
    ),
    mats.darkIron,
  );
  saucer.position.set(width * 0.3, 0.017, 0.01);
  g.add(saucer);

  const candleProfile = [
    new THREE.Vector2(0, 0),
    new THREE.Vector2(0.026, 0),
    new THREE.Vector2(0.023, 0.024),
    new THREE.Vector2(0.025, 0.052),
    new THREE.Vector2(0.021, 0.072),
    new THREE.Vector2(0.012, 0.066),
    new THREE.Vector2(0, 0.064),
  ];
  const candle = new THREE.Mesh(new THREE.LatheGeometry(candleProfile, 12), mats.oldPaper);
  candle.position.set(width * 0.3, 0.022, 0.01);
  g.add(candle);
  const wick = new THREE.Mesh(new THREE.CylinderGeometry(0.002, 0.002, 0.014, 5), mats.agedRubber);
  wick.position.set(width * 0.3, 0.092, 0.01);
  g.add(wick);

  return g;
}

/**
 * Heavy timber slatted prison supply crate with diagonal cross-bracing & corner iron straps.
 */
export function createSlattedCrate(
  mats: MaterialLibrary,
  w = 0.54,
  h = 0.44,
  d = 0.48,
): THREE.Group {
  const g = new THREE.Group();
  const core = new THREE.Mesh(new THREE.BoxGeometry(w - 0.05, h - 0.04, d - 0.05), mats.darkWood);
  core.position.y = h / 2;
  g.add(core);

  // Chamfered corner posts + iron corner brackets
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      const post = new THREE.Mesh(new THREE.BoxGeometry(0.046, h, 0.046), mats.agedWood);
      post.position.set(sx * (w / 2 - 0.023), h / 2, sz * (d / 2 - 0.023));
      g.add(post);

      for (const cy of [0.032, h - 0.032]) {
        const cap = new THREE.Mesh(new THREE.BoxGeometry(0.054, 0.036, 0.054), mats.darkIron);
        cap.position.set(sx * (w / 2 - 0.023), cy, sz * (d / 2 - 0.023));
        g.add(cap);
      }
    }
  }

  // Horizontal beveled rail slats on all 4 sides
  for (const sy of [0.032, h / 2, h - 0.032]) {
    for (const sz of [-1, 1]) {
      const slat = new THREE.Mesh(createBeveledPanel(w, 0.054, 0.02, 0.005, 0.003), mats.agedWood);
      slat.position.set(0, sy, sz * (d / 2 - 0.01));
      g.add(slat);
    }
    for (const sx of [-1, 1]) {
      const slat = new THREE.Mesh(createBeveledPanel(0.02, 0.054, d, 0.005, 0.003), mats.agedWood);
      slat.position.set(sx * (w / 2 - 0.01), sy, 0);
      g.add(slat);
    }
  }

  // Diagonal timber cross-braces on front & back faces for unmistakable crate silhouette
  const diagLen = Math.hypot(w - 0.1, h - 0.1);
  const diagAng = Math.atan2(h - 0.1, w - 0.1);
  for (const sz of [-1, 1]) {
    const brace = new THREE.Mesh(new THREE.BoxGeometry(diagLen, 0.042, 0.016), mats.agedWood);
    brace.position.set(0, h / 2, sz * (d / 2 - 0.018));
    brace.rotation.z = sz * diagAng;
    g.add(brace);
  }

  // Beveled top deck planks (3 separate boards with subtle gaps)
  for (let p = -1; p <= 1; p++) {
    const topPlank = new THREE.Mesh(
      createBeveledPanel(w - 0.02, 0.022, d / 3 - 0.014, 0.004, 0.003),
      mats.agedWood,
    );
    topPlank.position.set(0, h - 0.011, p * (d / 3 - 0.005));
    g.add(topPlank);
  }

  return g;
}

/**
 * 55-gallon ribbed rusted metal barrel/drum with flared chimes, rolling hoops & bung caps.
 */
export function createRustedDrum(mats: MaterialLibrary, useRed = false): THREE.Group {
  const g = new THREE.Group();
  const bodyMat = useRed ? mats.redIron : mats.cabinetIron;
  const drumProfile = [
    new THREE.Vector2(0, 0),
    new THREE.Vector2(0.285, 0),
    new THREE.Vector2(0.285, 0.03),
    new THREE.Vector2(0.276, 0.04),
    new THREE.Vector2(0.276, 0.28),
    new THREE.Vector2(0.292, 0.3),
    new THREE.Vector2(0.276, 0.32),
    new THREE.Vector2(0.276, 0.54),
    new THREE.Vector2(0.292, 0.56),
    new THREE.Vector2(0.276, 0.58),
    new THREE.Vector2(0.276, 0.83),
    new THREE.Vector2(0.288, 0.85),
    new THREE.Vector2(0.282, 0.865),
    new THREE.Vector2(0.268, 0.842),
    new THREE.Vector2(0, 0.842),
  ];
  const body = new THREE.Mesh(new THREE.LatheGeometry(drumProfile, 20), bodyMat);
  g.add(body);

  const bung1 = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.026, 0.025, 10), mats.darkIron);
  bung1.position.set(0.12, 0.852, 0.06);
  g.add(bung1);
  const bung2 = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 0.022, 10), mats.agedBrass);
  bung2.position.set(-0.11, 0.852, -0.08);
  g.add(bung2);
  return g;
}

/**
 * Weathered cardboard storage box with slightly ajar folded top flaps & packing tape.
 */
export function createCardboardBox(mats: MaterialLibrary, w = 0.42, h = 0.32, d = 0.36): THREE.Group {
  const g = new THREE.Group();
  const box = new THREE.Mesh(createBeveledPanel(w, h, d, 0.008, 0.004), mats.cardboard);
  box.position.y = h / 2;
  g.add(box);

  // Two slightly uneven folded top flaps
  const flapL = new THREE.Mesh(new THREE.BoxGeometry(w - 0.01, 0.008, d * 0.48), mats.cardboard);
  flapL.position.set(0, h + 0.006, -d * 0.24);
  flapL.rotation.x = 0.04;
  g.add(flapL);

  const flapR = new THREE.Mesh(new THREE.BoxGeometry(w - 0.01, 0.008, d * 0.48), mats.cardboard);
  flapR.position.set(0, h + 0.011, d * 0.24);
  flapR.rotation.x = -0.09;
  g.add(flapR);

  const seam = new THREE.Mesh(new THREE.BoxGeometry(w + 0.006, 0.005, 0.045), mats.oldPaper);
  seam.position.y = h + 0.014;
  g.add(seam);
  return g;
}

/**
 * Floor rubble, irregular broken plaster shards, crumpled paper balls, and dented rusty can.
 */
export function createCornerDebris(mats: MaterialLibrary, seed = 1): THREE.Group {
  const g = new THREE.Group();
  const pseudo = (n: number) => {
    const x = Math.sin(seed * 127.1 + n * 311.7) * 43758.5453;
    return x - Math.floor(x);
  };
  for (let i = 0; i < 6; i++) {
    const r = 0.025 + pseudo(i) * 0.048;
    const chunk = new THREE.Mesh(new THREE.DodecahedronGeometry(r, 0), mats.concreteTrim);
    chunk.scale.set(1.25, 0.52, 0.88);
    chunk.position.set((pseudo(i + 10) - 0.5) * 0.55, r * 0.42, (pseudo(i + 20) - 0.5) * 0.45);
    chunk.rotation.set(pseudo(i + 30), pseudo(i + 40), pseudo(i + 50));
    g.add(chunk);
  }
  for (let i = 0; i < 2; i++) {
    const paper = new THREE.Mesh(new THREE.IcosahedronGeometry(0.032, 0), mats.oldPaper);
    paper.scale.set(1.1, 0.78, 0.95);
    paper.position.set((pseudo(i + 60) - 0.5) * 0.5, 0.024, (pseudo(i + 70) - 0.5) * 0.4);
    g.add(paper);
  }
  const can = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.035, 0.095, 12), mats.rustedIron);
  can.rotation.z = Math.PI / 2;
  can.rotation.y = pseudo(88) * Math.PI;
  can.position.set(0.18, 0.036, -0.06);
  g.add(can);
  return g;
}

/**
 * Sculpted red fire extinguisher with Lathe-turned domed tank, pressure gauge, squeeze levers,
 * safety pin ring, rubber hose, and flared discharge horn nozzle.
 */
export function createFireExtinguisher(mats: MaterialLibrary): THREE.Group {
  const g = new THREE.Group();
  const bodyProfile = [
    new THREE.Vector2(0, 0),
    new THREE.Vector2(0.082, 0),
    new THREE.Vector2(0.082, 0.44),
    new THREE.Vector2(0.072, 0.485),
    new THREE.Vector2(0.045, 0.515),
    new THREE.Vector2(0.025, 0.525),
    new THREE.Vector2(0.025, 0.555),
  ];
  const body = new THREE.Mesh(new THREE.LatheGeometry(bodyProfile, 16), mats.redIron);
  g.add(body);

  const valve = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.026, 0.065, 10), mats.agedBrass);
  valve.position.y = 0.58;
  g.add(valve);

  // Lower carry handle + angled top squeeze trigger + safety pin ring
  const carryHandle = new THREE.Mesh(createBeveledPanel(0.11, 0.014, 0.022, 0.004, 0.002), mats.darkIron);
  carryHandle.position.set(0.052, 0.575, 0);
  g.add(carryHandle);
  const squeezeLever = new THREE.Mesh(createBeveledPanel(0.12, 0.014, 0.022, 0.004, 0.002), mats.darkIron);
  squeezeLever.position.set(0.055, 0.615, 0);
  squeezeLever.rotation.z = 0.28;
  g.add(squeezeLever);
  const pinRing = new THREE.Mesh(new THREE.TorusGeometry(0.014, 0.0025, 6, 10), mats.agedBrass);
  pinRing.position.set(0.018, 0.59, 0.022);
  g.add(pinRing);

  // Curved rubber discharge hose + flared cone horn
  const hoseCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.02, 0.575, 0.01),
    new THREE.Vector3(-0.115, 0.48, 0.03),
    new THREE.Vector3(-0.12, 0.22, 0.035),
    new THREE.Vector3(-0.105, 0.14, 0.03),
  ]);
  const hose = new THREE.Mesh(new THREE.TubeGeometry(hoseCurve, 14, 0.012, 7, false), mats.agedRubber);
  g.add(hose);
  const nozzle = new THREE.Mesh(new THREE.CylinderGeometry(0.013, 0.026, 0.075, 10), mats.darkIron);
  nozzle.position.set(-0.105, 0.11, 0.03);
  g.add(nozzle);

  const label = new THREE.Mesh(new THREE.CylinderGeometry(0.083, 0.083, 0.17, 16, 1, true, -0.9, 1.8), mats.oldPaper);
  label.position.y = 0.28;
  g.add(label);
  return g;
}

/**
 * Sculpted vintage oscillating desk fan with domed teardrop motor, swan-neck stand,
 * radial wire guard cage, and 4 sculpted teardrop brass paddle blades.
 */
export function createVintageDeskFan(mats: MaterialLibrary): THREE.Group {
  const g = new THREE.Group();

  // Stepped cast-iron weighted base
  const baseProfile = [
    new THREE.Vector2(0, 0),
    new THREE.Vector2(0.105, 0),
    new THREE.Vector2(0.098, 0.018),
    new THREE.Vector2(0.068, 0.034),
    new THREE.Vector2(0.024, 0.048),
  ];
  const base = new THREE.Mesh(new THREE.LatheGeometry(baseProfile, 16), mats.cabinetIron);
  g.add(base);

  // Curved swan-neck tilt stem
  const neckCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0.04, 0),
    new THREE.Vector3(0, 0.11, -0.02),
    new THREE.Vector3(0, 0.18, -0.01),
  ]);
  const neck = new THREE.Mesh(new THREE.TubeGeometry(neckCurve, 10, 0.014, 8, false), mats.darkIron);
  g.add(neck);

  // Oscillating head group (pivots smoothly left-right around top of neck)
  const oscillateHead = new THREE.Group();
  oscillateHead.position.set(0, 0.19, -0.015);
  g.add(oscillateHead);

  // Teardrop domed motor housing (LatheGeometry)
  const motorProfile = [
    new THREE.Vector2(0, -0.075),
    new THREE.Vector2(0.032, -0.068),
    new THREE.Vector2(0.048, -0.03),
    new THREE.Vector2(0.045, 0.035),
    new THREE.Vector2(0.016, 0.055),
    new THREE.Vector2(0, 0.058),
  ];
  const motor = new THREE.Mesh(new THREE.LatheGeometry(motorProfile, 14), mats.cabinetIron);
  motor.rotation.x = Math.PI / 2;
  oscillateHead.add(motor);

  // Wire guard cage (outer ring, inner ring & 6 curved radial guard struts)
  const cageRing = new THREE.Mesh(new THREE.TorusGeometry(0.135, 0.007, 6, 20), mats.rustedIron);
  cageRing.position.set(0, 0, 0.055);
  oscillateHead.add(cageRing);
  const cageRing2 = new THREE.Mesh(new THREE.TorusGeometry(0.075, 0.0045, 6, 16), mats.rustedIron);
  cageRing2.position.set(0, 0, 0.083);
  oscillateHead.add(cageRing2);
  for (let s = 0; s < 6; s++) {
    const ang = (s / 6) * Math.PI * 2;
    const strutCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(Math.cos(ang) * 0.04, Math.sin(ang) * 0.04, 0.025),
      new THREE.Vector3(Math.cos(ang) * 0.135, Math.sin(ang) * 0.135, 0.055),
      new THREE.Vector3(Math.cos(ang) * 0.075, Math.sin(ang) * 0.075, 0.083),
      new THREE.Vector3(0, 0, 0.09),
    ]);
    const strut = new THREE.Mesh(new THREE.TubeGeometry(strutCurve, 8, 0.0032, 5, false), mats.rustedIron);
    oscillateHead.add(strut);
  }

  // Spinning rotor sub-group (4 sculpted teardrop curved brass blades + spinner nose cone)
  const fanRotor = new THREE.Group();
  fanRotor.position.set(0, 0, 0.057);
  oscillateHead.add(fanRotor);

  const bladeShape = new THREE.Shape();
  bladeShape.moveTo(0, 0.012);
  bladeShape.quadraticCurveTo(0.042, 0.045, 0.036, 0.095);
  bladeShape.quadraticCurveTo(0.005, 0.118, -0.028, 0.092);
  bladeShape.quadraticCurveTo(-0.025, 0.042, 0, 0.012);
  const bladeGeo = new THREE.ExtrudeGeometry(bladeShape, { depth: 0.004, bevelEnabled: false });

  for (let i = 0; i < 4; i++) {
    const ang = (i / 4) * Math.PI * 2 + 0.3;
    const pivot = new THREE.Group();
    pivot.rotation.z = ang;
    const blade = new THREE.Mesh(bladeGeo, mats.agedBrass);
    blade.rotation.y = 0.32;
    pivot.add(blade);
    fanRotor.add(pivot);
  }
  const spinner = new THREE.Mesh(new THREE.SphereGeometry(0.018, 10, 8), mats.agedBrass);
  spinner.scale.set(1, 1, 1.3);
  spinner.position.set(0, 0, 0.006);
  fanRotor.add(spinner);

  g.userData.oscillateHead = oscillateHead;
  g.userData.fanRotor = fanRotor;

  return g;
}

/**
 * Sculpted vintage 1960s Bakelite rotary telephone with sloped contoured housing,
 * finger-wheel dial, arched ergonomic handset, and helical coiled cord!
 */
export function createRotaryPhone(mats: MaterialLibrary): THREE.Group {
  const g = new THREE.Group();

  // Sloped contoured Bakelite base profile extruded across X
  const bodyShape = new THREE.Shape();
  bodyShape.moveTo(-0.095, 0);
  bodyShape.lineTo(0.095, 0);
  bodyShape.lineTo(0.088, 0.042);
  bodyShape.quadraticCurveTo(0.045, 0.092, -0.015, 0.098);
  bodyShape.lineTo(-0.075, 0.094);
  bodyShape.quadraticCurveTo(-0.095, 0.06, -0.095, 0);
  const bodyGeo = new THREE.ExtrudeGeometry(bodyShape, {
    depth: 0.155,
    bevelEnabled: true,
    bevelThickness: 0.014,
    bevelSize: 0.012,
    bevelSegments: 2,
  });
  bodyGeo.center();
  const base = new THREE.Mesh(bodyGeo, mats.agedRubber);
  base.rotation.y = -Math.PI / 2;
  base.position.y = 0.052;
  g.add(base);

  // Angled rotary finger-wheel + brass center hub + finger stop
  const dialGroup = new THREE.Group();
  dialGroup.position.set(0, 0.072, 0.058);
  dialGroup.rotation.x = 0.72;
  const dialFace = new THREE.Mesh(new THREE.CylinderGeometry(0.046, 0.048, 0.01, 18), mats.oldPaper);
  dialGroup.add(dialFace);
  const dialWheel = new THREE.Mesh(new THREE.TorusGeometry(0.044, 0.005, 6, 18), mats.darkIron);
  dialWheel.rotation.x = Math.PI / 2;
  dialWheel.position.y = 0.006;
  dialGroup.add(dialWheel);
  const dialCenter = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, 0.013, 12), mats.agedBrass);
  dialGroup.add(dialCenter);
  g.add(dialGroup);

  // Twin curved cradle forks
  for (const sx of [-0.048, 0.048]) {
    const fork = new THREE.Mesh(new THREE.TorusGeometry(0.018, 0.006, 6, 10, Math.PI), mats.agedBrass);
    fork.rotation.z = Math.PI;
    fork.rotation.y = Math.PI / 2;
    fork.position.set(sx, 0.114, -0.032);
    g.add(fork);
  }

  // Ergonomic arched handset (TubeGeometry + flared Lathe speaker/earpiece cups)
  const handsetCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.095, 0.106, -0.032),
    new THREE.Vector3(-0.05, 0.125, -0.032),
    new THREE.Vector3(0.05, 0.125, -0.032),
    new THREE.Vector3(0.095, 0.106, -0.032),
  ]);
  const handsetBar = new THREE.Mesh(new THREE.TubeGeometry(handsetCurve, 14, 0.015, 8, false), mats.agedRubber);
  g.add(handsetBar);
  const cupGeo = new THREE.CylinderGeometry(0.022, 0.032, 0.036, 12);
  for (const sx of [-0.098, 0.098]) {
    const cup = new THREE.Mesh(cupGeo, mats.agedRubber);
    cup.position.set(sx, 0.098, -0.032);
    cup.rotation.z = sx < 0 ? -0.35 : 0.35;
    g.add(cup);
  }

  // Coiled phone cord looping cleanly on the side
  const cordPts: THREE.Vector3[] = [];
  for (let i = 0; i <= 24; i++) {
    const t = i / 24;
    const ang = t * 6 * Math.PI * 2;
    const cx = -0.095 - Math.sin(t * Math.PI) * 0.045 + Math.cos(ang) * 0.008;
    const cy = 0.092 * (1 - t) + 0.022 * t + Math.sin(ang) * 0.008;
    const cz = -0.032 * (1 - t) + 0.04 * t;
    cordPts.push(new THREE.Vector3(cx, cy, cz));
  }
  const cord = new THREE.Mesh(
    new THREE.TubeGeometry(new THREE.CatmullRomCurve3(cordPts), 28, 0.004, 5, false),
    mats.agedRubber,
  );
  g.add(cord);

  return g;
}

/**
 * Detailed 5-star rolling swivel leather guard chair with contoured tufted cushions,
 * bent tubular steel armrests, and curved J-spring backrest spine.
 */
export function createSwivelGuardChair(mats: MaterialLibrary): THREE.Group {
  const g = new THREE.Group();

  // 5-spoke tapered steel star base with hooded casters
  for (let i = 0; i < 5; i++) {
    const ang = (i / 5) * Math.PI * 2;
    const legCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0.09, 0),
      new THREE.Vector3(Math.sin(ang) * 0.14, 0.075, Math.cos(ang) * 0.14),
      new THREE.Vector3(Math.sin(ang) * 0.26, 0.048, Math.cos(ang) * 0.26),
    ]);
    const leg = new THREE.Mesh(new THREE.TubeGeometry(legCurve, 6, 0.016, 7, false), mats.rustedIron);
    g.add(leg);
    const wheel = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, 0.024, 10), mats.agedRubber);
    wheel.rotation.z = Math.PI / 2;
    wheel.rotation.y = ang;
    wheel.position.set(Math.sin(ang) * 0.26, 0.024, Math.cos(ang) * 0.26);
    g.add(wheel);
  }

  // Stepped pneumatic piston column
  const pistonOuter = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.036, 0.22, 12), mats.darkIron);
  pistonOuter.position.y = 0.18;
  g.add(pistonOuter);
  const pistonRod = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.2, 10), mats.rustedIron);
  pistonRod.position.y = 0.35;
  g.add(pistonRod);

  // Plush contoured leather seat cushion (not a sharp box!)
  const seat = new THREE.Mesh(createSoftCushionGeo(0.49, 0.095, 0.47, 12, 4, 12, 0.22), mats.darkLeather);
  seat.position.y = 0.47;
  g.add(seat);

  // Curved J-shaped spring steel spine connecting under-seat to backrest
  const spineCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0.43, 0.05),
    new THREE.Vector3(0, 0.44, 0.24),
    new THREE.Vector3(0, 0.62, 0.26),
    new THREE.Vector3(0, 0.78, 0.23),
  ]);
  const spine = new THREE.Mesh(new THREE.TubeGeometry(spineCurve, 12, 0.018, 8, false), mats.rustedIron);
  g.add(spine);

  // Plush curved leather backrest pad
  const backPad = new THREE.Mesh(createSoftCushionGeo(0.46, 0.42, 0.085, 10, 8, 4, 0.15), mats.darkLeather);
  backPad.position.set(0, 0.78, 0.2);
  backPad.rotation.x = -0.1;
  g.add(backPad);

  // Bent tubular steel loop armrests with cushioned leather elbow pads
  for (const sx of [-0.255, 0.255]) {
    const armCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(sx * 0.78, 0.44, 0.14),
      new THREE.Vector3(sx, 0.47, 0.14),
      new THREE.Vector3(sx, 0.65, 0.12),
      new THREE.Vector3(sx, 0.66, -0.11),
      new THREE.Vector3(sx, 0.47, -0.12),
      new THREE.Vector3(sx * 0.78, 0.44, -0.12),
    ]);
    const armTube = new THREE.Mesh(new THREE.TubeGeometry(armCurve, 16, 0.012, 7, false), mats.rustedIron);
    g.add(armTube);

    const armPad = new THREE.Mesh(createSoftCushionGeo(0.056, 0.03, 0.26, 6, 3, 8), mats.darkLeather);
    armPad.position.set(sx, 0.672, 0.005);
    g.add(armPad);
  }
  return g;
}

/**
 * Vintage institutional round wall clock with stepped spun-steel bezel.
 */
export function createWallClock(mats: MaterialLibrary): THREE.Group {
  const g = new THREE.Group();
  const bezelProfile = [
    new THREE.Vector2(0.162, -0.024),
    new THREE.Vector2(0.166, 0.016),
    new THREE.Vector2(0.155, 0.03),
    new THREE.Vector2(0.142, 0.03),
    new THREE.Vector2(0.141, 0.02),
  ];
  const bezel = new THREE.Mesh(new THREE.LatheGeometry(bezelProfile, 24), mats.darkIron);
  bezel.rotation.x = Math.PI / 2;
  g.add(bezel);
  const backDisc = new THREE.Mesh(new THREE.CircleGeometry(0.16, 20), mats.darkIron);
  backDisc.rotation.y = Math.PI;
  backDisc.position.z = -0.024;
  g.add(backDisc);
  const face = new THREE.Mesh(new THREE.CircleGeometry(0.142, 22), mats.clockFace);
  face.position.z = 0.021;
  g.add(face);

  // Physical 3D ticking clock hands (hour, minute, crimson second hand + brass pin + glass cover)
  const hourPivot = new THREE.Group();
  hourPivot.position.set(0, 0, 0.024);
  const hourBar = new THREE.Mesh(new THREE.BoxGeometry(0.0095, 0.068, 0.003), mats.darkIron);
  hourBar.position.y = 0.028;
  hourPivot.add(hourBar);
  g.add(hourPivot);

  const minPivot = new THREE.Group();
  minPivot.position.set(0, 0, 0.026);
  const minBar = new THREE.Mesh(new THREE.BoxGeometry(0.0065, 0.1, 0.003), mats.darkIron);
  minBar.position.y = 0.042;
  minPivot.add(minBar);
  g.add(minPivot);

  const secPivot = new THREE.Group();
  secPivot.position.set(0, 0, 0.028);
  const secBar = new THREE.Mesh(new THREE.BoxGeometry(0.0028, 0.114, 0.002), mats.redIron);
  secBar.position.y = 0.044;
  secPivot.add(secBar);
  g.add(secPivot);

  const centerPin = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.011, 10), mats.agedBrass);
  centerPin.rotation.x = Math.PI / 2;
  centerPin.position.z = 0.027;
  g.add(centerPin);

  const clockGlass = new THREE.Mesh(new THREE.CircleGeometry(0.141, 22), mats.oldGlass);
  clockGlass.position.z = 0.03;
  g.add(clockGlass);

  // Initial institutional time ~11:42
  hourPivot.rotation.z = 0.35;
  minPivot.rotation.z = 1.88;
  g.userData.hourHand = hourPivot;
  g.userData.minuteHand = minPivot;
  g.userData.secondHand = secPivot;

  return g;
}

/**
 * Wet glossy floor puddle grounded smoothly just above floor level.
 */
export function addFloorPuddle(
  group: THREE.Group,
  mats: MaterialLibrary,
  x: number,
  z: number,
  rx: number,
  rz: number,
  rotY = 0,
) {
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(rx * 2, rz * 2), mats.waterPuddle);
  mesh.rotation.x = -Math.PI / 2;
  mesh.rotation.z = rotY;
  mesh.position.set(x, 0.004, z);
  mesh.name = 'static_water_puddle';
  group.add(mesh);
}

/**
 * Coiled concertina barbed wire along top of outdoor yard fences + diagonal outrigger arms.
 */
export function createBarbedWireRun(mats: MaterialLibrary, length: number): THREE.Group {
  const g = new THREE.Group();
  const coils = Math.max(8, Math.floor(length * 3.2));
  const coilGeo = new THREE.TorusGeometry(0.18, 0.008, 5, 10);
  const inst = new THREE.InstancedMesh(coilGeo, mats.rustedIron, coils);
  const dummy = new THREE.Object3D();
  for (let i = 0; i < coils; i++) {
    const t = i / (coils - 1);
    dummy.position.set(-length / 2 + t * length, 0.18, 0);
    dummy.rotation.set(0.35, Math.PI / 2 + (i % 2 === 0 ? 0.35 : -0.35), i * 0.5);
    dummy.updateMatrix();
    inst.setMatrixAt(i, dummy.matrix);
  }
  inst.instanceMatrix.needsUpdate = true;
  inst.computeBoundingSphere();
  g.add(inst);

  for (const sy of [0.08, 0.22, 0.34]) {
    const wire = new THREE.Mesh(new THREE.CylinderGeometry(0.005, 0.005, length, 5), mats.darkIron);
    wire.rotation.z = Math.PI / 2;
    wire.position.set(0, sy, sy * 0.25);
    g.add(wire);
  }

  const posts = Math.max(2, Math.floor(length / 2.0) + 1);
  for (let i = 0; i < posts; i++) {
    const px = -length / 2 + (i / (posts - 1)) * length;
    const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.018, 0.42, 6), mats.rustedIron);
    arm.position.set(px, 0.16, 0.1);
    arm.rotation.x = 0.45;
    g.add(arm);
  }
  return g;
}

/**
 * Sculpted janitor mop bucket on rolling casters with curved steel wringer lever & frayed string mop.
 */
export function createMopBucketSet(mats: MaterialLibrary, parent: THREE.Group, x: number, z: number) {
  const g = new THREE.Group();
  g.position.set(x, 0, z);
  addContactShadow(parent, mats, x, z, 0.28, 0.28);

  // Tapered flared oval-rounded mop bucket via LatheGeometry stretched slightly
  const bucketProfile = [
    new THREE.Vector2(0, 0.04),
    new THREE.Vector2(0.14, 0.04),
    new THREE.Vector2(0.175, 0.32),
    new THREE.Vector2(0.19, 0.34),
    new THREE.Vector2(0.168, 0.34),
    new THREE.Vector2(0.14, 0.1),
    new THREE.Vector2(0, 0.095),
  ];
  const bucket = new THREE.Mesh(new THREE.LatheGeometry(bucketProfile, 16), mats.safetyYellow);
  bucket.scale.set(1.08, 1.0, 0.88);
  g.add(bucket);

  // 4 caster wheels underneath
  for (const cx of [-0.11, 0.11]) {
    for (const cz of [-0.09, 0.09]) {
      const wheel = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.018, 8), mats.agedRubber);
      wheel.rotation.z = Math.PI / 2;
      wheel.position.set(cx, 0.02, cz);
      g.add(wheel);
    }
  }

  const water = new THREE.Mesh(new THREE.CircleGeometry(0.15, 14), mats.murkyWater);
  water.rotation.x = -Math.PI / 2;
  water.scale.set(1.05, 0.86, 1);
  water.position.y = 0.26;
  g.add(water);

  // Wringer basket + curved steel lever handle
  const wringer = new THREE.Mesh(createBeveledPanel(0.14, 0.15, 0.22, 0.016, 0.006), mats.darkIron);
  wringer.position.set(-0.11, 0.38, 0);
  g.add(wringer);
  const lever = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.34, 6), mats.rustedIron);
  lever.position.set(-0.14, 0.54, 0.11);
  lever.rotation.z = 0.25;
  g.add(lever);
  const leverGrip = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.075, 8), mats.agedRubber);
  leverGrip.position.set(-0.18, 0.69, 0.11);
  leverGrip.rotation.z = 0.25;
  g.add(leverGrip);

  // Leaning wooden mop pole + clustered string mop strands
  const mopPole = new THREE.Mesh(new THREE.CylinderGeometry(0.013, 0.014, 1.38, 8), mats.agedWood);
  mopPole.position.set(0.06, 0.72, 0.04);
  mopPole.rotation.z = -0.18;
  mopPole.rotation.x = 0.08;
  g.add(mopPole);
  const mopClamp = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.032, 0.045, 8), mats.rustedIron);
  mopClamp.position.set(-0.04, 0.31, -0.01);
  g.add(mopClamp);
  for (let s = 0; s < 6; s++) {
    const a = (s / 6) * Math.PI * 2;
    const strand = new THREE.Mesh(new THREE.ConeGeometry(0.028, 0.17, 6), mats.agedFabric);
    strand.position.set(-0.04 + Math.cos(a) * 0.038, 0.22, -0.01 + Math.sin(a) * 0.038);
    strand.rotation.set(Math.sin(a) * 0.22, 0, -Math.cos(a) * 0.22);
    g.add(strand);
  }

  parent.add(g);
  return g;
}

/**
 * Instanced clumps of wild weeds & moss sprouting along concrete cracks in outdoor yard.
 */
export function createYardWeeds(mats: MaterialLibrary, centers: [number, number][]): THREE.InstancedMesh {
  const bladesPerClump = 7;
  const total = centers.length * bladesPerClump;
  const bladeGeo = new THREE.ConeGeometry(0.025, 0.24, 4);
  bladeGeo.translate(0, 0.12, 0);
  const inst = new THREE.InstancedMesh(bladeGeo, mats.weedGreen, total);
  const dummy = new THREE.Object3D();
  const color = new THREE.Color();

  let idx = 0;
  centers.forEach(([cx, cz], ci) => {
    for (let b = 0; b < bladesPerClump; b++) {
      const ang = (b / bladesPerClump) * Math.PI * 2 + ci * 0.7;
      const dist = 0.03 + (b % 3) * 0.05;
      dummy.position.set(cx + Math.cos(ang) * dist, 0.0, cz + Math.sin(ang) * dist);
      dummy.rotation.set((b % 2 ? 1 : -1) * 0.26, ang, 0.22);
      const s = 0.65 + ((ci * 7 + b * 3) % 10) * 0.08;
      dummy.scale.set(s * 0.9, s, s * 0.9);
      dummy.updateMatrix();
      inst.setMatrixAt(idx, dummy.matrix);
      color.setHSL(0.24 + ((ci + b) % 5) * 0.015, 0.22, 0.24 + ((b * 3) % 4) * 0.03);
      inst.setColorAt(idx, color);
      idx++;
    }
  });
  inst.instanceMatrix.needsUpdate = true;
  if (inst.instanceColor) inst.instanceColor.needsUpdate = true;
  inst.computeBoundingSphere();
  return inst;
}

/**
 * Multi-part grounded wooden office desk / clue side table with 4 legs, apron rails,
 * and optional under-drawer with brass pull (replaces solid monolith box blocks).
 * Top surface sits strictly at `y = height`.
 */
export function createWorkDesk(
  mats: MaterialLibrary,
  w = 1.16,
  height = 0.76,
  d = 0.6,
  withDrawer = true,
): THREE.Group {
  const g = new THREE.Group();
  g.name = 'static_work_desk';
  const topT = 0.044;
  const top = new THREE.Mesh(createBeveledPanel(w, topT, d, 0.014, 0.006), mats.agedWood);
  top.position.y = height - topT / 2;
  top.castShadow = true;
  top.receiveShadow = true;
  g.add(top);

  const legH = height - topT;
  const insetX = w / 2 - 0.065;
  const insetZ = d / 2 - 0.065;
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      const leg = new THREE.Mesh(new THREE.BoxGeometry(0.052, legH, 0.052), mats.darkWood);
      leg.position.set(sx * insetX, legH / 2, sz * insetZ);
      leg.castShadow = true;
      g.add(leg);
    }
  }

  // Apron rails & side stretchers
  const apronH = 0.095;
  const apronY = height - topT - apronH / 2;
  const backApron = new THREE.Mesh(new THREE.BoxGeometry(w - 0.12, apronH, 0.024), mats.darkWood);
  backApron.position.set(0, apronY, -insetZ);
  g.add(backApron);
  for (const sx of [-1, 1]) {
    const sideApron = new THREE.Mesh(new THREE.BoxGeometry(0.024, apronH, d - 0.12), mats.darkWood);
    sideApron.position.set(sx * insetX, apronY, 0);
    g.add(sideApron);
    const stretcher = new THREE.Mesh(new THREE.BoxGeometry(0.026, 0.026, d - 0.12), mats.darkWood);
    stretcher.position.set(sx * insetX, 0.16, 0);
    g.add(stretcher);
  }

  if (withDrawer && w >= 0.85) {
    const drwW = Math.min(0.42, w * 0.42);
    const drw = new THREE.Mesh(createBeveledPanel(drwW, 0.11, d - 0.14, 0.006, 0.003), mats.darkWood);
    drw.position.set(w * 0.22, height - topT - 0.06, 0.01);
    g.add(drw);
    const pull = new THREE.Mesh(new THREE.TorusGeometry(0.024, 0.005, 6, 12, Math.PI), mats.agedBrass);
    pull.rotation.z = Math.PI;
    pull.position.set(w * 0.22, height - topT - 0.055, d / 2 - 0.055);
    g.add(pull);
  }

  return g;
}

/**
 * Realistic 0.68m-tall road traffic cone with weighted square rubber base and dual white reflective bands.
 */
export function createTrafficCone(mats: MaterialLibrary, height = 0.68): THREE.Group {
  const g = new THREE.Group();
  g.name = 'static_traffic_cone';

  const base = new THREE.Mesh(createBeveledPanel(0.34, 0.038, 0.34, 0.02, 0.006), mats.agedRubber);
  base.position.y = 0.019;
  g.add(base);

  const coneH = height - 0.036;
  const body = new THREE.Mesh(new THREE.CylinderGeometry(0.034, 0.125, coneH, 12), mats.redIron);
  body.position.y = 0.036 + coneH / 2;
  body.castShadow = true;
  g.add(body);

  // Two white reflective collar bands wrapped cleanly around tapered cone
  for (const [frac, hBand] of [
    [0.68, 0.095],
    [0.44, 0.07],
  ] as [number, number][]) {
    const rBot = THREE.MathUtils.lerp(0.125, 0.034, frac - hBand / (2 * coneH)) + 0.003;
    const rTop = THREE.MathUtils.lerp(0.125, 0.034, frac + hBand / (2 * coneH)) + 0.003;
    const collar = new THREE.Mesh(
      new THREE.CylinderGeometry(rTop, rBot, hBand, 12, 1, true),
      mats.oldPaper,
    );
    collar.position.y = 0.036 + coneH * frac;
    g.add(collar);
  }

  return g;
}

