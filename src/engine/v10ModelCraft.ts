import * as THREE from 'three';
import { MaterialLibrary } from './materials';
import { ensureLightmapUV2 } from './modular3dKit';

export type V10AnimatorFn = (elapsedSec: number, reducedMotion: boolean) => void;

export interface V10ModelResult {
  group: THREE.Group;
  animate: V10AnimatorFn;
}

export interface UvCipherSpec {
  theme: 'prison' | 'sewer' | 'town' | 'precinct' | 'train' | 'dock' | 'archive';
  code: string;
  note: string;
  bearingHint: string;
}

export const UV_FORENSIC_CIPHERS: Record<UvCipherSpec['theme'], UvCipherSpec> = {
  prison: {
    theme: 'prison',
    code: 'CASE-84 // CELL-B04',
    note: 'CHECK BELOW MAT & DRAIN',
    bearingHint: 'N 015° -> CORRIDOR',
  },
  sewer: {
    theme: 'sewer',
    code: 'SLUICE-02 // VALVE-W',
    note: 'GEAR RATIO 3:1 DRAIN',
    bearingHint: 'W 270° -> PUMP',
  },
  town: {
    theme: 'town',
    code: 'POST-1984 // ROUTE-09',
    note: 'KEYPAD IN TOWN HALL',
    bearingHint: 'N 000° -> SQUARE',
  },
  precinct: {
    theme: 'precinct',
    code: 'LAB-04 // EVIDENCE-6',
    note: 'OPTIC SLIDE VERIFIED',
    bearingHint: 'E 090° -> VAULT',
  },
  train: {
    theme: 'train',
    code: 'CAR-05 // MORSE-741',
    note: 'BRAKE VALVE LOCKED',
    bearingHint: 'N 005° -> ENGINE',
  },
  dock: {
    theme: 'dock',
    code: 'PIER-06 // BERTH-14',
    note: 'SIX RELICS UNLOCK SEAL',
    bearingHint: 'N 355° -> BEACON',
  },
  archive: {
    theme: 'archive',
    code: 'ARCHIVE-84 // TRUTH',
    note: 'ALL SIX SEALS ALIGNED',
    bearingHint: 'CENTER DAIS',
  },
};

function makeDialCanvasTexture(draw: (ctx: CanvasRenderingContext2D, w: number, h: number) => void, size = 256): THREE.CanvasTexture | null {
  if (typeof document === 'undefined') return null;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;
  draw(ctx, size, size);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

function finalizeV10Model(group: THREE.Group, animate: V10AnimatorFn): V10ModelResult {
  ensureLightmapUV2(group);
  group.userData.v10Craft = true;
  return { group, animate };
}

/**
 * 1. L1 Prison — Brass Aneroid Barometer
 * Beveled oak wall plaque, machined brass bezel, engraved atmospheric dial,
 * trembling barometer needle + brass reference pointer, frostedQuartz dome.
 */
export function createBrassBarometer(mats: MaterialLibrary): V10ModelResult {
  const group = new THREE.Group();
  group.name = 'v10_brass_barometer';

  // Beveled dark oak wall plaque
  const plaque = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.26, 0.036, 56), mats.agedOak);
  plaque.rotation.x = Math.PI / 2;
  plaque.position.z = 0.018;
  group.add(plaque);

  // Brass hanging ring at top
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.032, 0.006, 20, 56), mats.patinaBronze);
  ring.position.set(0, 0.27, 0.02);
  group.add(ring);

  // Machined brass housing & outer bezel
  const casing = new THREE.Mesh(new THREE.CylinderGeometry(0.185, 0.195, 0.062, 64), mats.patinaBronze);
  casing.rotation.x = Math.PI / 2;
  casing.position.z = 0.056;
  group.add(casing);

  const bezel = new THREE.Mesh(new THREE.TorusGeometry(0.182, 0.016, 28, 72), mats.patinaBronze);
  bezel.position.z = 0.088;
  group.add(bezel);

  // Dial face with custom pressure ticks
  const dialTex = makeDialCanvasTexture((ctx, w, h) => {
    const cx = w / 2;
    const cy = h / 2;
    ctx.fillStyle = '#efe6cf';
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = '#33291d';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(cx, cy, 108, 0, Math.PI * 2);
    ctx.stroke();
    for (let i = 0; i < 36; i++) {
      const ang = (i / 36) * Math.PI * 2;
      const major = i % 3 === 0;
      const r1 = major ? 84 : 94;
      const r2 = 104;
      ctx.lineWidth = major ? 3 : 1.4;
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(ang) * r1, cy + Math.sin(ang) * r1);
      ctx.lineTo(cx + Math.cos(ang) * r2, cy + Math.sin(ang) * r2);
      ctx.stroke();
    }
    ctx.fillStyle = '#2d2419';
    ctx.font = 'bold 18px serif';
    ctx.textAlign = 'center';
    ctx.fillText('STORMY', cx - 42, cy - 28);
    ctx.fillText('FAIR', cx + 44, cy - 28);
    ctx.font = '14px monospace';
    ctx.fillText('1984 hPa', cx, cy + 56);
  });

  const dialMat = new THREE.MeshStandardMaterial({
    color: 0xf0e7d0,
    ...(dialTex ? { map: dialTex } : {}),
    roughness: 0.72,
    metalness: 0.05,
  });
  const dial = new THREE.Mesh(new THREE.CircleGeometry(0.172, 32), dialMat);
  dial.position.z = 0.089;
  group.add(dial);

  // Reference brass pointer
  const refPointer = new THREE.Mesh(new THREE.BoxGeometry(0.008, 0.13, 0.004), mats.patinaBronze);
  refPointer.position.set(0.025, 0.03, 0.094);
  refPointer.rotation.z = -0.68;
  group.add(refPointer);

  // Live trembling needle pivot
  const needlePivot = new THREE.Group();
  needlePivot.position.set(0, 0, 0.098);
  const needleBlade = new THREE.Mesh(new THREE.BoxGeometry(0.007, 0.145, 0.004), mats.rustedIron);
  needleBlade.position.y = 0.045;
  needlePivot.add(needleBlade);
  const needleTail = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.006, 36), mats.patinaBronze);
  needleTail.rotation.x = Math.PI / 2;
  needleTail.position.y = -0.025;
  needlePivot.add(needleTail);
  group.add(needlePivot);

  // Center cap nut
  const centerNut = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.016, 0.014, 36), mats.patinaBronze);
  centerNut.rotation.x = Math.PI / 2;
  centerNut.position.z = 0.102;
  group.add(centerNut);

  // Domed optical quartz glass
  const dome = new THREE.Mesh(
    new THREE.SphereGeometry(0.174, 48, 28, 0, Math.PI * 2, 0, Math.PI * 0.32),
    mats.frostedQuartz,
  );
  dome.rotation.x = Math.PI / 2;
  dome.position.z = 0.016;
  group.add(dome);

  // 4 mounting brass rivets around oak rim
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2 + Math.PI / 4;
    const rivet = new THREE.Mesh(new THREE.SphereGeometry(0.01, 32, 24), mats.patinaBronze);
    rivet.position.set(Math.cos(a) * 0.215, Math.sin(a) * 0.215, 0.038);
    group.add(rivet);
  }

  const animate: V10AnimatorFn = (elapsedSec, reducedMotion) => {
    const scale = reducedMotion ? 0.18 : 1;
    needlePivot.rotation.z =
      -0.42 +
      Math.sin(elapsedSec * 1.1) * 0.18 * scale +
      Math.sin(elapsedSec * 5.7) * 0.025 * scale;
  };

  return finalizeV10Model(group, animate);
}

/**
 * 2. L2 Sewer — Sluice Gearbox
 * Heavy cast-iron housing, dual interlocking meshed brass spur gears counter-rotating,
 * spoked iron handwheel, amber oil-level sight glass.
 */
export function createSluiceGearbox(mats: MaterialLibrary): V10ModelResult {
  const group = new THREE.Group();
  group.name = 'v10_sluice_gearbox';

  // Cast-iron ribbed base & housing
  const basePlate = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.07, 0.44), mats.oxidizedZinc);
  basePlate.position.y = 0.035;
  group.add(basePlate);

  const housing = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.46, 0.3), mats.rustedIron);
  housing.position.set(0, 0.3, -0.02);
  group.add(housing);

  // Top oil cap & bolts
  const oilCap = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.036, 0.04, 36), mats.patinaBronze);
  oilCap.position.set(-0.14, 0.55, -0.02);
  group.add(oilCap);

  // Oil-level sight glass tube
  const sightTube = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.18, 36), mats.amberGlass);
  sightTube.position.set(0.24, 0.31, 0.145);
  group.add(sightTube);

  // Helper to build a toothed brass spur gear
  const buildGear = (radius: number, teeth: number, thickness: number, mat: THREE.Material) => {
    const gear = new THREE.Group();
    const disc = new THREE.Mesh(new THREE.CylinderGeometry(radius, radius, thickness, 48), mat);
    disc.rotation.x = Math.PI / 2;
    gear.add(disc);
    const hub = new THREE.Mesh(new THREE.CylinderGeometry(radius * 0.32, radius * 0.35, thickness * 1.45, 36), mats.brushedNickel);
    hub.rotation.x = Math.PI / 2;
    gear.add(hub);
    for (let i = 0; i < teeth; i++) {
      const ang = (i / teeth) * Math.PI * 2;
      const tooth = new THREE.Mesh(new THREE.BoxGeometry(radius * 0.22, radius * 0.24, thickness * 0.92), mat);
      tooth.position.set(Math.cos(ang) * (radius + radius * 0.09), Math.sin(ang) * (radius + radius * 0.09), 0);
      tooth.rotation.z = ang;
      gear.add(tooth);
    }
    return gear;
  };

  // Large drive gear (left)
  const gearA = buildGear(0.145, 14, 0.042, mats.patinaBronze);
  gearA.position.set(-0.11, 0.31, 0.165);
  group.add(gearA);

  // Smaller pinion gear (right, meshed)
  const gearB = buildGear(0.092, 9, 0.042, mats.patinaBronze);
  gearB.position.set(0.135, 0.31, 0.165);
  group.add(gearB);

  // Side spoked handwheel
  const handwheel = new THREE.Group();
  handwheel.position.set(-0.33, 0.31, -0.02);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.016, 24, 56), mats.rustedIron);
  rim.rotation.y = Math.PI / 2;
  handwheel.add(rim);
  for (let i = 0; i < 4; i++) {
    const spoke = new THREE.Mesh(new THREE.CylinderGeometry(0.009, 0.009, 0.31, 36), mats.rustedIron);
    spoke.rotation.x = (i / 4) * Math.PI;
    handwheel.add(spoke);
  }
  group.add(handwheel);

  const animate: V10AnimatorFn = (elapsedSec, reducedMotion) => {
    const speed = reducedMotion ? 0.15 : 0.75;
    gearA.rotation.z = elapsedSec * speed;
    gearB.rotation.z = -elapsedSec * speed * (14 / 9) + 0.18;
    handwheel.rotation.x = elapsedSec * speed * 0.5;
  };

  return finalizeV10Model(group, animate);
}

/**
 * 3. L3 Ghost Town — Vintage Cast-Iron Postbox
 * Cobalt-enamel fluted pillar, octagonal plinth, domed rain cap with finial,
 * spring-hinged creaking mail flap, brass collection-time plaque.
 */
export function createVintagePostbox(mats: MaterialLibrary): V10ModelResult {
  const group = new THREE.Group();
  group.name = 'v10_vintage_postbox';

  // Octagonal cast-iron plinth
  const plinth = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.27, 0.18, 36), mats.rustedIron);
  plinth.position.y = 0.09;
  group.add(plinth);

  // Cobalt-enamel pillar shaft
  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.21, 0.88, 48), mats.cobaltEnamel);
  shaft.position.y = 0.62;
  group.add(shaft);

  // Decorative collar rings
  const lowerRing = new THREE.Mesh(new THREE.TorusGeometry(0.208, 0.016, 20, 56), mats.patinaBronze);
  lowerRing.rotation.x = Math.PI / 2;
  lowerRing.position.y = 0.22;
  group.add(lowerRing);

  const upperRing = new THREE.Mesh(new THREE.TorusGeometry(0.214, 0.018, 20, 56), mats.cobaltEnamel);
  upperRing.rotation.x = Math.PI / 2;
  upperRing.position.y = 1.05;
  group.add(upperRing);

  // Domed rain cap + brass finial
  const cap = new THREE.Mesh(
    new THREE.SphereGeometry(0.235, 48, 28, 0, Math.PI * 2, 0, Math.PI * 0.5),
    mats.cobaltEnamel,
  );
  cap.position.y = 1.06;
  group.add(cap);

  const finial = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.032, 0.09, 36), mats.patinaBronze);
  finial.position.y = 1.32;
  group.add(finial);

  // Mail slot frame + animated spring-hinged flap
  const slotFrame = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.075, 0.04), mats.patinaBronze);
  slotFrame.position.set(0, 0.88, 0.195);
  group.add(slotFrame);

  const flapPivot = new THREE.Group();
  flapPivot.position.set(0, 0.905, 0.215);
  const flap = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.044, 0.014), mats.patinaBronze);
  flap.position.y = -0.022;
  flapPivot.add(flap);
  group.add(flapPivot);

  // Brass collection schedule plaque
  const plaque = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.19, 0.016), mats.patinaBronze);
  plaque.position.set(0, 0.62, 0.202);
  group.add(plaque);

  const animate: V10AnimatorFn = (elapsedSec, reducedMotion) => {
    if (reducedMotion) {
      flapPivot.rotation.x = 0.05;
      return;
    }
    // Periodic wind gust gently rattles the mail flap
    const gust = Math.max(0, Math.sin(elapsedSec * 0.85) - 0.65) * 3.0;
    flapPivot.rotation.x = 0.03 + gust * (0.14 + Math.sin(elapsedSec * 14) * 0.06);
  };

  return finalizeV10Model(group, animate);
}

/**
 * 4. L4 Precinct — Forensic Microscope
 * Horseshoe iron base, curved brushed-nickel arm, dual focus knobs,
 * revolving 3-lens turret, illuminated specimen stage & concave mirror.
 */
export function createForensicMicroscope(mats: MaterialLibrary): V10ModelResult {
  const group = new THREE.Group();
  group.name = 'v10_forensic_microscope';

  // Horseshoe base
  const baseBack = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.042, 0.12), mats.rustedIron);
  baseBack.position.set(0, 0.021, -0.08);
  group.add(baseBack);
  for (const sx of [-0.075, 0.075]) {
    const foot = new THREE.Mesh(new THREE.BoxGeometry(0.062, 0.038, 0.22), mats.rustedIron);
    foot.position.set(sx, 0.019, 0.03);
    group.add(foot);
  }

  // Pillar + curved brushed-nickel arm
  const pillar = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.03, 0.16, 36), mats.brushedNickel);
  pillar.position.set(0, 0.11, -0.085);
  group.add(pillar);

  const arm = new THREE.Mesh(new THREE.TorusGeometry(0.135, 0.022, 24, 56, Math.PI * 0.95), mats.brushedNickel);
  arm.rotation.y = Math.PI / 2;
  arm.rotation.z = -Math.PI * 0.45;
  arm.position.set(0, 0.28, -0.02);
  group.add(arm);

  // Specimen stage + illuminated slide
  const stage = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.018, 0.18), mats.rustedIron);
  stage.position.set(0, 0.21, 0.035);
  group.add(stage);

  const slide = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.006, 0.034), mats.frostedQuartz);
  slide.position.set(0, 0.224, 0.035);
  group.add(slide);

  const stageGlow = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, 0.008, 36), mats.amberGlass);
  stageGlow.position.set(0, 0.218, 0.035);
  group.add(stageGlow);

  // Tilted concave mirror below stage
  const mirrorPivot = new THREE.Group();
  mirrorPivot.position.set(0, 0.105, 0.035);
  const mirrorDisc = new THREE.Mesh(new THREE.CylinderGeometry(0.044, 0.044, 0.01, 40), mats.brushedNickel);
  mirrorDisc.rotation.x = 0.55;
  mirrorPivot.add(mirrorDisc);
  group.add(mirrorPivot);

  // Optical tube + eyepiece
  const tubeGroup = new THREE.Group();
  tubeGroup.position.set(0, 0.36, 0.035);
  const bodyTube = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.028, 0.22, 36), mats.patinaBronze);
  tubeGroup.add(bodyTube);
  const eyepiece = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.024, 0.055, 36), mats.rustedIron);
  eyepiece.position.y = 0.135;
  tubeGroup.add(eyepiece);

  // Revolving 3-lens objective turret
  const turret = new THREE.Group();
  turret.position.y = -0.115;
  const turretDisc = new THREE.Mesh(new THREE.CylinderGeometry(0.046, 0.046, 0.018, 36), mats.brushedNickel);
  turret.add(turretDisc);
  for (let i = 0; i < 3; i++) {
    const a = (i / 3) * Math.PI * 2;
    const lens = new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.009, 0.045 + i * 0.01, 36), mats.patinaBronze);
    lens.position.set(Math.cos(a) * 0.028, -0.028, Math.sin(a) * 0.028);
    turret.add(lens);
  }
  tubeGroup.add(turret);
  group.add(tubeGroup);

  // Dual brass coaxial focusing knobs
  const knobShaft = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.01, 0.14, 36), mats.patinaBronze);
  knobShaft.rotation.z = Math.PI / 2;
  knobShaft.position.set(0, 0.34, -0.075);
  group.add(knobShaft);
  for (const sx of [-0.075, 0.075]) {
    const knob = new THREE.Mesh(new THREE.CylinderGeometry(0.034, 0.034, 0.022, 36), mats.patinaBronze);
    knob.rotation.z = Math.PI / 2;
    knob.position.set(sx, 0.34, -0.075);
    group.add(knob);
  }

  const animate: V10AnimatorFn = (elapsedSec, reducedMotion) => {
    const scale = reducedMotion ? 0.15 : 1;
    turret.rotation.y = Math.sin(elapsedSec * 0.55) * 0.85 * scale;
    tubeGroup.position.y = 0.36 + Math.sin(elapsedSec * 1.1) * 0.012 * scale;
    mirrorPivot.rotation.x = Math.sin(elapsedSec * 0.7) * 0.15 * scale;
  };

  return finalizeV10Model(group, animate);
}

/**
 * 5. L5 Freight Train — Railway Telegraph Sounder
 * Weathered teak baseboard, twin copper electromagnet coils, brass resonant bell dome,
 * animated Morse-code tapping armature & knurled binding posts.
 */
export function createRailwayTelegraphSounder(mats: MaterialLibrary): V10ModelResult {
  const group = new THREE.Group();
  group.name = 'v10_railway_telegraph_sounder';

  // Beveled weathered-teak baseboard
  const board = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.048, 0.3), mats.weatheredTeak);
  board.position.y = 0.024;
  group.add(board);

  // Brass bedplate
  const plate = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.014, 0.22), mats.patinaBronze);
  plate.position.y = 0.055;
  group.add(plate);

  // Twin copper-wound electromagnet coils
  for (const sz of [-0.048, 0.048]) {
    const coil = new THREE.Mesh(new THREE.CylinderGeometry(0.034, 0.034, 0.11, 36), mats.patinaBronze);
    coil.position.set(-0.075, 0.115, sz);
    group.add(coil);
    const capTop = new THREE.Mesh(new THREE.CylinderGeometry(0.038, 0.038, 0.012, 36), mats.rustedIron);
    capTop.position.set(-0.075, 0.172, sz);
    group.add(capTop);
  }

  // Resonant brass signal bell dome
  const bellPost = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.014, 0.12, 36), mats.brushedNickel);
  bellPost.position.set(0.115, 0.12, 0);
  group.add(bellPost);

  const bellDome = new THREE.Mesh(
    new THREE.SphereGeometry(0.068, 40, 24, 0, Math.PI * 2, 0, Math.PI * 0.55),
    mats.patinaBronze,
  );
  bellDome.position.set(0.115, 0.145, 0);
  group.add(bellDome);

  // Animated Morse-code telegraph armature bar
  const armaturePivot = new THREE.Group();
  armaturePivot.position.set(-0.01, 0.195, 0);
  const armBar = new THREE.Mesh(new THREE.BoxGeometry(0.23, 0.016, 0.024), mats.brushedNickel);
  armBar.position.x = 0.015;
  armaturePivot.add(armBar);
  const striker = new THREE.Mesh(new THREE.SphereGeometry(0.015, 32, 24), mats.patinaBronze);
  striker.position.set(0.118, -0.015, 0);
  armaturePivot.add(striker);
  group.add(armaturePivot);

  // 4 knurled brass binding posts at corners
  for (const [bx, bz] of [[-0.175, -0.09], [-0.175, 0.09], [0.175, -0.09], [0.175, 0.09]]) {
    const post = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.016, 0.044, 36), mats.patinaBronze);
    post.position.set(bx, 0.078, bz);
    group.add(post);
  }

  // Morse pattern for "1984" pulse rhythm
  const morsePattern = [1, 0, 1, 1, 0, 1, 0, 0, 1, 1, 1, 0, 1, 0, 0, 0];
  const animate: V10AnimatorFn = (elapsedSec, reducedMotion) => {
    if (reducedMotion) {
      armaturePivot.rotation.z = 0;
      return;
    }
    const idx = Math.floor(elapsedSec * 5.2) % morsePattern.length;
    const active = morsePattern[idx] === 1;
    armaturePivot.rotation.z = active ? -0.14 : 0.04;
  };

  return finalizeV10Model(group, animate);
}

/**
 * 6. L6 / Hidden Archive — 1984 Cipher Rotor Machine
 * Oak & brushed-nickel sloped chassis, 4 stepped indexing brass cipher rotors,
 * glowing amber vacuum-tube indicators, front brass toggle switch bank.
 */
export function createCipherRotorMachine(mats: MaterialLibrary): V10ModelResult {
  const group = new THREE.Group();
  group.name = 'v10_cipher_rotor_machine';

  // Aged oak outer case
  const oakCase = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.24, 0.42), mats.agedOak);
  oakCase.position.y = 0.12;
  group.add(oakCase);

  // Brushed-nickel top control deck
  const deck = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.024, 0.36), mats.brushedNickel);
  deck.position.y = 0.245;
  group.add(deck);

  // 4 stepped brass cipher rotors mounted on a common axle
  const axle = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.38, 36), mats.rustedIron);
  axle.rotation.z = Math.PI / 2;
  axle.position.set(0, 0.285, -0.055);
  group.add(axle);

  const rotors: THREE.Group[] = [];
  for (let i = 0; i < 4; i++) {
    const rGroup = new THREE.Group();
    rGroup.position.set(-0.12 + i * 0.08, 0.285, -0.055);
    const wheel = new THREE.Mesh(new THREE.CylinderGeometry(0.064, 0.064, 0.036, 48), mats.patinaBronze);
    wheel.rotation.z = Math.PI / 2;
    rGroup.add(wheel);
    // Notched grip teeth
    for (let t = 0; t < 10; t++) {
      const a = (t / 10) * Math.PI * 2;
      const notch = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.012, 0.012), mats.patinaBronze);
      notch.position.set(0, Math.cos(a) * 0.066, Math.sin(a) * 0.066);
      rGroup.add(notch);
    }
    rotors.push(rGroup);
    group.add(rGroup);
  }

  // 4 glowing amber vacuum-tube indicator lamps behind rotors
  const tubes: THREE.Mesh[] = [];
  for (let i = 0; i < 4; i++) {
    const tube = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 0.072, 36), mats.amberGlass);
    tube.position.set(-0.12 + i * 0.08, 0.292, -0.145);
    tubes.push(tube);
    group.add(tube);
  }

  // Front brass toggle switch bank (6 switches)
  for (let i = 0; i < 6; i++) {
    const sx = -0.15 + i * 0.06;
    const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.014, 0.014, 36), mats.patinaBronze);
    collar.position.set(sx, 0.262, 0.11);
    group.add(collar);
    const lever = new THREE.Mesh(new THREE.CylinderGeometry(0.004, 0.004, 0.038, 36), mats.brushedNickel);
    lever.position.set(sx, 0.282, 0.11);
    lever.rotation.x = i % 2 === 0 ? 0.35 : -0.35;
    group.add(lever);
  }

  const animate: V10AnimatorFn = (elapsedSec, reducedMotion) => {
    const scale = reducedMotion ? 0.12 : 1;
    rotors.forEach((r, idx) => {
      // Stepped mechanical indexing at different periods per rotor
      const step = Math.floor(elapsedSec * (1.2 / (idx + 1))) * (Math.PI / 10);
      const smooth = elapsedSec * (0.28 / (idx + 1));
      r.rotation.x = (step * 0.65 + smooth * 0.35) * scale;
    });
    tubes.forEach((tube, idx) => {
      tube.position.y = 0.292 + Math.sin(elapsedSec * 2.2 + idx * 1.4) * 0.0015 * scale;
    });
  };

  return finalizeV10Model(group, animate);
}

/**
 * 365nm UV-Reactive Forensic Wall Cipher Decal
 * Nearly invisible under warm tungsten light (opacity 0.025);
 * glows vividly in cyan-violet phosphor when 365nm UV Blacklight (U) is active.
 */
export function createUvForensicMarking(spec: UvCipherSpec): THREE.Mesh {
  const tex = makeDialCanvasTexture((ctx, w, h) => {
    ctx.clearRect(0, 0, w, h);
    ctx.strokeStyle = 'rgba(130, 232, 255, 0.92)';
    ctx.lineWidth = 4;
    ctx.strokeRect(14, 24, w - 28, h - 48);

    // Corner forensic ticks
    ctx.fillStyle = '#a78bfa';
    ctx.font = 'bold 24px monospace';
    ctx.fillText(spec.code, 28, 72);

    ctx.fillStyle = '#67e8f9';
    ctx.font = 'bold 18px monospace';
    ctx.fillText(spec.note, 28, 118);

    ctx.fillStyle = '#c4b5fd';
    ctx.font = '16px monospace';
    ctx.fillText(spec.bearingHint, 28, 162);

    // Chalk tally marks + compass arrow
    ctx.strokeStyle = 'rgba(167, 139, 250, 0.85)';
    ctx.lineWidth = 3;
    for (let i = 0; i < 4; i++) {
      ctx.beginPath();
      ctx.moveTo(32 + i * 14, 186);
      ctx.lineTo(30 + i * 14, 214);
      ctx.stroke();
    }
    ctx.beginPath();
    ctx.moveTo(26, 208);
    ctx.lineTo(82, 192);
    ctx.stroke();
  }, 384);

  const mat = new THREE.MeshBasicMaterial({
    ...(tex ? { map: tex } : {}),
    color: 0x9f7bff,
    transparent: true,
    opacity: 0.025,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    polygonOffset: true,
    polygonOffsetFactor: -2,
  });

  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(0.95, 0.62), mat);
  mesh.name = `v10_uv_cipher_${spec.theme}`;
  mesh.userData.uvReactive = true;
  mesh.userData.uvBaseOpacity = 0.025;
  mesh.userData.uvActiveOpacity = 0.92;
  mesh.userData.uvCipherCode = spec.code;
  ensureLightmapUV2(mesh);
  return mesh;
}

/**
 * Mounts each chapter's signature v10 animated 3D hero prop AND its hidden 365nm UV
 * forensic cipher safely inside the room without blocking doorways or movement.
 */
export function applyV10ModelCraftToRoom(
  roomGroup: THREE.Group,
  theme: UvCipherSpec['theme'],
  width: number,
  height: number,
  depth: number,
  mats: MaterialLibrary,
): V10AnimatorFn[] {
  const animators: V10AnimatorFn[] = [];
  const halfW = Math.max(2.1, width * 0.5);
  const halfD = Math.max(2.1, depth * 0.5);

  let built: V10ModelResult;
  switch (theme) {
    case 'prison':
      built = createBrassBarometer(mats);
      built.group.position.set(-halfW + 0.04, Math.min(height - 0.85, 1.72), -halfD * 0.36);
      built.group.rotation.y = Math.PI / 2;
      break;
    case 'sewer':
      built = createSluiceGearbox(mats);
      built.group.position.set(halfW - 0.56, 0, -halfD + 0.56);
      built.group.rotation.y = -Math.PI * 0.25;
      break;
    case 'town':
      built = createVintagePostbox(mats);
      built.group.position.set(-halfW + 0.54, 0, halfD - 0.58);
      built.group.rotation.y = Math.PI * 0.32;
      break;
    case 'precinct':
      built = createForensicMicroscope(mats);
      built.group.position.set(halfW - 0.52, 0.78, halfD - 0.54);
      built.group.rotation.y = -Math.PI * 0.72;
      break;
    case 'train':
      built = createRailwayTelegraphSounder(mats);
      built.group.position.set(-halfW + 0.44, 0.82, -halfD + 0.52);
      built.group.rotation.y = Math.PI * 0.25;
      break;
    case 'dock':
    case 'archive':
    default:
      built = createCipherRotorMachine(mats);
      built.group.position.set(halfW - 0.58, 0.76, -halfD + 0.56);
      built.group.rotation.y = -Math.PI * 0.3;
      break;
  }

  roomGroup.add(built.group);
  animators.push(built.animate);

  // Mount hidden 365nm UV forensic cipher on the right wall at eye level
  const uvSpec = UV_FORENSIC_CIPHERS[theme] ?? UV_FORENSIC_CIPHERS.prison;
  const uvMesh = createUvForensicMarking(uvSpec);
  uvMesh.position.set(halfW - 0.03, Math.min(height - 0.9, 1.58), -halfD * 0.22);
  uvMesh.rotation.y = -Math.PI / 2;
  roomGroup.add(uvMesh);

  return animators;
}

export function updateV10AnimatedProps(
  animators: V10AnimatorFn[],
  elapsedSec: number,
  reducedMotion: boolean,
): void {
  for (let i = 0; i < animators.length; i++) {
    animators[i](elapsedSec, reducedMotion);
  }
}
