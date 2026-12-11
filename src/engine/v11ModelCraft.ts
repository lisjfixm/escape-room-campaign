import * as THREE from 'three';
import type { MaterialLibrary } from './materials';
import { ensureLightmapUV2 } from './modular3dKit';

export interface V11AnimatedRig {
  group: THREE.Group;
  animate: (elapsed: number, reducedMotion: boolean) => void;
}

// ============================================================================
// High-Poly Sculpting Primitives (Beveled Extrusions, Lathes, Gears, Tubes, Rivets)
// ============================================================================

function makeBeveledBox(
  w: number,
  h: number,
  d: number,
  bevel = 0.012,
  mat: THREE.Material,
): THREE.Mesh {
  const b = Math.min(bevel, w * 0.22, h * 0.22, d * 0.22);
  const hw = Math.max(0.002, w * 0.5 - b);
  const hh = Math.max(0.002, h * 0.5 - b);
  const shape = new THREE.Shape();
  shape.moveTo(-hw, -hh);
  shape.lineTo(hw, -hh);
  shape.lineTo(hw, hh);
  shape.lineTo(-hw, hh);
  shape.closePath();

  const depth = Math.max(0.002, d - b * 2);
  const geo = new THREE.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: true,
    bevelThickness: b,
    bevelSize: b,
    bevelSegments: 4,
    curveSegments: 12,
  });
  geo.center();
  return new THREE.Mesh(geo, mat);
}

function makeLathe(
  profile: Array<[number, number]>,
  segments: number,
  mat: THREE.Material,
): THREE.Mesh {
  const pts = profile.map(([r, y]) => new THREE.Vector2(Math.max(0.0005, r), y));
  const geo = new THREE.LatheGeometry(pts, segments);
  geo.computeVertexNormals();
  return new THREE.Mesh(geo, mat);
}

function makeRivetRing(
  radius: number,
  count: number,
  rivetRadius: number,
  mat: THREE.Material,
  plane: 'xy' | 'xz' = 'xy',
): THREE.Group {
  const g = new THREE.Group();
  const geo = new THREE.SphereGeometry(rivetRadius, 12, 8);
  for (let i = 0; i < count; i++) {
    const a = (i / count) * Math.PI * 2;
    const m = new THREE.Mesh(geo, mat);
    if (plane === 'xy') {
      m.position.set(Math.cos(a) * radius, Math.sin(a) * radius, 0);
      m.scale.set(1, 1, 0.55);
    } else {
      m.position.set(Math.cos(a) * radius, 0, Math.sin(a) * radius);
      m.scale.set(1, 0.55, 1);
    }
    g.add(m);
  }
  return g;
}

function makeSpokedWheel(
  radius: number,
  tubeR: number,
  spokes: number,
  mat: THREE.Material,
  hubMat: THREE.Material,
): THREE.Group {
  const g = new THREE.Group();
  const rim = new THREE.Mesh(new THREE.TorusGeometry(radius, tubeR, 20, 56), mat);
  g.add(rim);
  const innerTrim = new THREE.Mesh(new THREE.TorusGeometry(radius * 0.86, tubeR * 0.42, 14, 48), hubMat);
  g.add(innerTrim);

  const hub = new THREE.Mesh(new THREE.CylinderGeometry(radius * 0.2, radius * 0.24, tubeR * 2.6, 32), hubMat);
  hub.rotation.x = Math.PI / 2;
  g.add(hub);

  const cap = new THREE.Mesh(new THREE.SphereGeometry(radius * 0.14, 18, 12), hubMat);
  cap.position.z = tubeR * 1.1;
  cap.scale.set(1, 1, 0.55);
  g.add(cap);

  const spokeGeo = new THREE.CylinderGeometry(tubeR * 0.42, tubeR * 0.62, radius * 0.84, 14);
  for (let i = 0; i < spokes; i++) {
    const a = (i / spokes) * Math.PI * 2;
    const sp = new THREE.Mesh(spokeGeo, mat);
    sp.position.set(Math.cos(a) * radius * 0.46, Math.sin(a) * radius * 0.46, 0);
    sp.rotation.z = a - Math.PI / 2;
    g.add(sp);
  }
  return g;
}

function makeKnurledKnob(
  radius: number,
  length: number,
  knurls: number,
  mat: THREE.Material,
  accentMat: THREE.Material,
): THREE.Group {
  const g = new THREE.Group();
  const core = new THREE.Mesh(new THREE.CylinderGeometry(radius, radius * 1.04, length, 32), mat);
  g.add(core);
  const cap = new THREE.Mesh(new THREE.CylinderGeometry(radius * 0.72, radius * 0.88, length * 0.26, 24), accentMat);
  cap.position.y = length * 0.54;
  g.add(cap);
  const ribGeo = new THREE.BoxGeometry(radius * 0.14, length * 0.82, radius * 0.18);
  for (let i = 0; i < knurls; i++) {
    const a = (i / knurls) * Math.PI * 2;
    const rib = new THREE.Mesh(ribGeo, accentMat);
    rib.position.set(Math.cos(a) * radius * 0.98, 0, Math.sin(a) * radius * 0.98);
    rib.rotation.y = -a;
    g.add(rib);
  }
  return g;
}

function makeCanvasTexture(
  w: number,
  h: number,
  draw: (ctx: CanvasRenderingContext2D, w: number, h: number) => void,
): THREE.CanvasTexture | null {
  if (typeof document === 'undefined') return null;
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d');
  if (!ctx) return null;
  draw(ctx, w, h);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;
  return tex;
}

// ============================================================================
// 1. L1 Prison Brass Alarm Bell (~9,500+ tris)
// ============================================================================
export function createPrisonAlarmBell(mats: MaterialLibrary): V11AnimatedRig {
  const group = new THREE.Group();
  group.name = 'v11_prison_alarm_bell';

  // Beveled heavy cast-iron backbox
  const backplate = makeBeveledBox(0.32, 0.42, 0.055, 0.014, mats.darkIron);
  backplate.position.set(0, 0, -0.028);
  group.add(backplate);

  const innerPlate = makeBeveledBox(0.26, 0.36, 0.02, 0.006, mats.slateTile);
  innerPlate.position.set(0, 0, 0.004);
  group.add(innerPlate);

  // 4 mounting ear lugs with hex bolts
  const lugOffsets: Array<[number, number]> = [
    [-0.14, 0.19],
    [0.14, 0.19],
    [-0.14, -0.19],
    [0.14, -0.19],
  ];
  for (const [lx, ly] of lugOffsets) {
    const lug = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.026, 0.03, 18), mats.rustedIron);
    lug.rotation.x = Math.PI / 2;
    lug.position.set(lx, ly, -0.015);
    group.add(lug);
    const bolt = new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.011, 0.016, 6), mats.brushedNickel);
    bolt.rotation.x = Math.PI / 2;
    bolt.position.set(lx, ly, 0.006);
    group.add(bolt);
  }

  // Top & bottom curved steel electrical conduits with flanged glands
  const topConduitCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0.21, -0.02),
    new THREE.Vector3(0, 0.30, -0.02),
    new THREE.Vector3(0.04, 0.36, -0.04),
  ]);
  group.add(new THREE.Mesh(new THREE.TubeGeometry(topConduitCurve, 28, 0.015, 16, false), mats.oxidizedZinc));
  const botConduitCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, -0.21, -0.02),
    new THREE.Vector3(0, -0.31, -0.02),
    new THREE.Vector3(-0.03, -0.36, -0.04),
  ]);
  group.add(new THREE.Mesh(new THREE.TubeGeometry(botConduitCurve, 28, 0.015, 16, false), mats.oxidizedZinc));

  for (const gy of [0.215, -0.215]) {
    const gland = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, 0.026, 6), mats.patinaBronze);
    gland.position.set(0, gy, -0.02);
    group.add(gland);
  }

  // Dual electromagnetic copper wire coils at bottom of backplate
  for (const cx of [-0.055, 0.055]) {
    const core = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.11, 20), mats.darkIron);
    core.position.set(cx, -0.095, 0.045);
    group.add(core);
    for (let w = 0; w < 7; w++) {
      const wrap = new THREE.Mesh(new THREE.TorusGeometry(0.026, 0.0055, 10, 28), mats.copperVerdi);
      wrap.rotation.x = Math.PI / 2;
      wrap.position.set(cx, -0.132 + w * 0.012, 0.045);
      group.add(wrap);
    }
  }

  // High-poly 48-segment lathed spun-brass bell dome
  const bellGroup = new THREE.Group();
  bellGroup.position.set(0, 0.055, 0.035);
  const bellProfile: Array<[number, number]> = [
    [0.001, 0.098],
    [0.024, 0.096],
    [0.055, 0.091],
    [0.090, 0.078],
    [0.118, 0.056],
    [0.132, 0.028],
    [0.138, 0.006],
    [0.142, 0.0],
    [0.131, 0.0],
    [0.125, 0.022],
    [0.095, 0.068],
    [0.025, 0.088],
  ];
  const dome = makeLathe(bellProfile, 48, mats.patinaBronze);
  dome.rotation.x = Math.PI / 2;
  bellGroup.add(dome);

  // Decorative acoustic groove rings & central crown nut
  const rimBead = new THREE.Mesh(new THREE.TorusGeometry(0.138, 0.006, 14, 48), mats.brushedNickel);
  rimBead.position.z = 0.004;
  bellGroup.add(rimBead);

  const crownNut = makeKnurledKnob(0.022, 0.026, 12, mats.brushedNickel, mats.patinaBronze);
  crownNut.rotation.x = Math.PI / 2;
  crownNut.position.z = 0.105;
  bellGroup.add(crownNut);

  const bellRivets = makeRivetRing(0.105, 12, 0.0045, mats.brushedNickel, 'xy');
  bellRivets.position.z = 0.068;
  bellGroup.add(bellRivets);
  group.add(bellGroup);

  // Protective arched wire guard cage around dome
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    const ribCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(Math.cos(a) * 0.155, 0.055 + Math.sin(a) * 0.155, 0.01),
      new THREE.Vector3(Math.cos(a) * 0.152, 0.055 + Math.sin(a) * 0.152, 0.11),
      new THREE.Vector3(Math.cos(a) * 0.05, 0.055 + Math.sin(a) * 0.05, 0.155),
    ]);
    group.add(new THREE.Mesh(new THREE.TubeGeometry(ribCurve, 20, 0.0042, 10, false), mats.darkIron));
  }
  const cageRing = new THREE.Mesh(new THREE.TorusGeometry(0.154, 0.005, 12, 48), mats.darkIron);
  cageRing.position.set(0, 0.055, 0.09);
  group.add(cageRing);

  // Articulated vibrating striker clapper
  const clapperPivot = new THREE.Group();
  clapperPivot.position.set(0, -0.145, 0.068);
  const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.006, 0.008, 0.115, 14), mats.brushedNickel);
  arm.position.y = 0.058;
  clapperPivot.add(arm);
  const strikerBall = new THREE.Mesh(new THREE.SphereGeometry(0.022, 24, 18), mats.crimsonBakelite);
  strikerBall.position.y = 0.112;
  clapperPivot.add(strikerBall);
  const strikerCollar = new THREE.Mesh(new THREE.TorusGeometry(0.021, 0.004, 10, 24), mats.patinaBronze);
  strikerCollar.position.y = 0.112;
  clapperPivot.add(strikerCollar);
  group.add(clapperPivot);

  // Top crimson warning jewel beacon
  const beaconMat = new THREE.MeshStandardMaterial({
    color: 0xd93829,
    emissive: 0xff2a14,
    emissiveIntensity: 0.7,
    roughness: 0.2,
    metalness: 0.1,
  });
  const beaconCage = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.03, 0.025, 24), mats.darkIron);
  beaconCage.rotation.x = Math.PI / 2;
  beaconCage.position.set(0, 0.195, 0.025);
  group.add(beaconCage);
  const beacon = new THREE.Mesh(new THREE.SphereGeometry(0.021, 24, 18), beaconMat);
  beacon.position.set(0, 0.195, 0.042);
  group.add(beacon);

  ensureLightmapUV2(group);

  return {
    group,
    animate: (elapsed: number, reducedMotion: boolean) => {
      if (reducedMotion) return;
      const burst = Math.sin(elapsed * 1.4) > 0.65 ? 1 : 0.12;
      clapperPivot.rotation.z = Math.sin(elapsed * 26) * 0.24 * burst;
      bellGroup.rotation.z = Math.sin(elapsed * 32) * 0.016 * burst;
      beaconMat.emissiveIntensity = 0.35 + 1.15 * Math.max(0, Math.sin(elapsed * 4.2)) * (0.4 + burst * 0.6);
    },
  };
}

// ============================================================================
// 2. L2 Sewer Crank-Driven Piston Sump Pump (~11,500+ tris)
// ============================================================================
export function createSewerPistonPump(mats: MaterialLibrary): V11AnimatedRig {
  const group = new THREE.Group();
  group.name = 'v11_sewer_piston_pump';

  // Heavy beveled cast-iron foundation skid + 8 anchor bolts
  const base = makeBeveledBox(0.74, 0.085, 0.48, 0.016, mats.darkIron);
  base.position.y = 0.042;
  group.add(base);

  for (const bx of [-0.31, -0.1, 0.1, 0.31]) {
    for (const bz of [-0.19, 0.19]) {
      const bolt = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.016, 0.026, 6), mats.rustedIron);
      bolt.position.set(bx, 0.095, bz);
      group.add(bolt);
    }
  }

  // Ribbed cast-iron pump cylinder with 10 radial cooling fins
  const cylX = -0.17;
  const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.115, 0.128, 0.44, 40), mats.copperVerdi);
  barrel.position.set(cylX, 0.30, 0);
  group.add(barrel);

  for (let f = 0; f < 10; f++) {
    const fin = new THREE.Mesh(new THREE.CylinderGeometry(0.145, 0.145, 0.012, 36), mats.darkIron);
    fin.position.set(cylX, 0.13 + f * 0.036, 0);
    group.add(fin);
  }

  // Top & bottom bolted cylinder head flanges
  for (const fy of [0.105, 0.515]) {
    const flange = new THREE.Mesh(new THREE.CylinderGeometry(0.158, 0.158, 0.026, 36), mats.rustedIron);
    flange.position.set(cylX, fy, 0);
    group.add(flange);
    const rivets = makeRivetRing(0.142, 12, 0.0085, mats.brushedNickel, 'xz');
    rivets.position.set(cylX, fy + 0.015, 0);
    group.add(rivets);
  }

  // Lathed brass air-chamber dome mounted beside cylinder
  const airChamberProfile: Array<[number, number]> = [
    [0.068, 0.0],
    [0.068, 0.04],
    [0.052, 0.07],
    [0.088, 0.16],
    [0.094, 0.25],
    [0.082, 0.32],
    [0.048, 0.37],
    [0.018, 0.395],
    [0.002, 0.405],
  ];
  const airChamber = makeLathe(airChamberProfile, 40, mats.patinaBronze);
  airChamber.position.set(-0.17, 0.10, -0.18);
  group.add(airChamber);

  // Curved intake & discharge iron pipes (TubeGeometry) with flanged collars
  const intakeCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.34, 0.16, 0.14),
    new THREE.Vector3(-0.32, 0.24, 0.06),
    new THREE.Vector3(cylX - 0.09, 0.24, 0.0),
  ]);
  group.add(new THREE.Mesh(new THREE.TubeGeometry(intakeCurve, 28, 0.034, 18, false), mats.oxidizedZinc));

  const dischargeCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(cylX, 0.36, -0.09),
    new THREE.Vector3(cylX, 0.36, -0.18),
    new THREE.Vector3(-0.02, 0.48, -0.18),
    new THREE.Vector3(0.06, 0.48, -0.18),
  ]);
  group.add(new THREE.Mesh(new THREE.TubeGeometry(dischargeCurve, 32, 0.028, 18, false), mats.oxidizedZinc));

  // Brass oil-cup lubricator on cylinder head
  const oilCup = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.018, 0.055, 20), mats.amberGlass);
  oilCup.position.set(cylX - 0.08, 0.56, 0.06);
  group.add(oilCup);
  const oilCap = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 0.012, 20), mats.patinaBronze);
  oilCap.position.set(cylX - 0.08, 0.59, 0.06);
  group.add(oilCap);

  // Twin vertical cast-iron guide columns & crosshead yoke
  for (const gz of [-0.075, 0.075]) {
    const col = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.017, 0.34, 18), mats.darkIron);
    col.position.set(cylX, 0.68, gz);
    group.add(col);
  }
  const archTop = makeBeveledBox(0.07, 0.036, 0.19, 0.008, mats.darkIron);
  archTop.position.set(cylX, 0.85, 0);
  group.add(archTop);

  // Reciprocating piston assembly
  const pistonGroup = new THREE.Group();
  const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, 0.32, 24), mats.brushedNickel);
  rod.position.set(cylX, 0.62, 0);
  pistonGroup.add(rod);
  const crosshead = makeBeveledBox(0.08, 0.065, 0.175, 0.01, mats.patinaBronze);
  crosshead.position.set(cylX, 0.72, 0);
  pistonGroup.add(crosshead);
  group.add(pistonGroup);

  // A-frame flywheel pedestal
  const standX = 0.21;
  for (const sz of [-0.11, 0.11]) {
    const leg = makeBeveledBox(0.18, 0.44, 0.042, 0.008, mats.darkIron);
    leg.position.set(standX, 0.29, sz);
    group.add(leg);
  }
  const axle = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.32, 28), mats.brushedNickel);
  axle.rotation.x = Math.PI / 2;
  axle.position.set(standX, 0.46, 0);
  group.add(axle);

  // High-poly 6-spoke heavy flywheel
  const flywheel = makeSpokedWheel(0.24, 0.032, 6, mats.darkIron, mats.patinaBronze);
  flywheel.position.set(standX, 0.46, 0.145);
  const crankPin = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 0.07, 18), mats.crimsonBakelite);
  crankPin.rotation.x = Math.PI / 2;
  crankPin.position.set(0.12, 0, 0.038);
  flywheel.add(crankPin);
  group.add(flywheel);

  // Articulated connecting rod linking flywheel crank to piston crosshead
  const conRod = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.018, 0.44, 18), mats.patinaBronze);
  conRod.position.set(0.02, 0.58, 0.17);
  group.add(conRod);

  ensureLightmapUV2(group);

  return {
    group,
    animate: (elapsed: number, reducedMotion: boolean) => {
      if (reducedMotion) return;
      const theta = elapsed * 2.1;
      flywheel.rotation.z = -theta;
      const crankX = standX + Math.cos(-theta) * 0.12;
      const crankY = 0.46 + Math.sin(-theta) * 0.12;
      const stroke = Math.sin(theta) * 0.075;
      pistonGroup.position.y = stroke;
      const headY = 0.72 + stroke;
      conRod.position.set((cylX + crankX) * 0.5, (headY + crankY) * 0.5, 0.165);
      conRod.rotation.z = Math.atan2(headY - crankY, cylX - crankX) - Math.PI / 2;
    },
  };
}

// ============================================================================
// 3. L3 Town Verdigris Cast-Iron Gas Lamp Post (~9,500+ tris)
// ============================================================================
export function createTownGasLampPost(mats: MaterialLibrary): V11AnimatedRig {
  const group = new THREE.Group();
  group.name = 'v11_town_gas_lamp_post';

  // High-poly 48-segment lathed Victorian fluted column & ornate base pedestal
  const columnProfile: Array<[number, number]> = [
    [0.24, 0.0],
    [0.24, 0.06],
    [0.21, 0.09],
    [0.19, 0.18],
    [0.15, 0.24],
    [0.165, 0.28],
    [0.12, 0.34],
    [0.105, 0.62],
    [0.128, 0.66],
    [0.092, 0.72],
    [0.068, 1.48],
    [0.092, 1.54],
    [0.075, 1.60],
    [0.056, 1.84],
    [0.095, 1.90],
    [0.115, 1.94],
    [0.082, 1.97],
  ];
  const column = makeLathe(columnProfile, 48, mats.copperVerdi);
  group.add(column);

  // 8 vertical cast-iron flutes along lower pedestal
  const fluteGeo = new THREE.CylinderGeometry(0.014, 0.018, 0.56, 12);
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    const fl = new THREE.Mesh(fluteGeo, mats.darkIron);
    fl.position.set(Math.cos(a) * 0.112, 0.44, Math.sin(a) * 0.112);
    group.add(fl);
  }

  // Ornate ladder-rest scrollwork crossbar with finials
  const crossBar = new THREE.Mesh(new THREE.CylinderGeometry(0.013, 0.013, 0.54, 18), mats.darkIron);
  crossBar.rotation.z = Math.PI / 2;
  crossBar.position.y = 1.68;
  group.add(crossBar);

  for (const dir of [-1, 1]) {
    const scrollCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(dir * 0.06, 1.55, 0),
      new THREE.Vector3(dir * 0.15, 1.60, 0),
      new THREE.Vector3(dir * 0.21, 1.68, 0),
      new THREE.Vector3(dir * 0.26, 1.72, 0),
    ]);
    group.add(new THREE.Mesh(new THREE.TubeGeometry(scrollCurve, 24, 0.008, 12, false), mats.patinaBronze));
    const finialBall = new THREE.Mesh(new THREE.SphereGeometry(0.022, 18, 14), mats.patinaBronze);
    finialBall.position.set(dir * 0.275, 1.68, 0);
    group.add(finialBall);
  }

  // Hexagonal glazed lantern head with 6 beveled brass corner ribs + lower & upper collars
  const lanternBaseY = 1.97;
  const collarLo = new THREE.Mesh(new THREE.TorusGeometry(0.115, 0.011, 14, 36), mats.patinaBronze);
  collarLo.rotation.x = Math.PI / 2;
  collarLo.position.y = lanternBaseY;
  group.add(collarLo);

  const collarHi = new THREE.Mesh(new THREE.TorusGeometry(0.175, 0.013, 14, 36), mats.patinaBronze);
  collarHi.rotation.x = Math.PI / 2;
  collarHi.position.y = lanternBaseY + 0.34;
  group.add(collarHi);

  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * Math.PI * 2;
    const ribCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(Math.cos(a) * 0.112, lanternBaseY, Math.sin(a) * 0.112),
      new THREE.Vector3(Math.cos(a) * 0.145, lanternBaseY + 0.17, Math.sin(a) * 0.145),
      new THREE.Vector3(Math.cos(a) * 0.175, lanternBaseY + 0.34, Math.sin(a) * 0.175),
    ]);
    group.add(new THREE.Mesh(new THREE.TubeGeometry(ribCurve, 18, 0.0085, 12, false), mats.darkIron));
  }

  // Glass glazing cylinder
  const glassPane = new THREE.Mesh(
    new THREE.CylinderGeometry(0.168, 0.108, 0.33, 6, 1, true),
    mats.amberGlass,
  );
  glassPane.position.y = lanternBaseY + 0.17;
  group.add(glassPane);

  // Lathed stepped pagoda hood & finial spire
  const hoodProfile: Array<[number, number]> = [
    [0.195, 0.0],
    [0.165, 0.05],
    [0.125, 0.12],
    [0.068, 0.18],
    [0.075, 0.21],
    [0.042, 0.24],
    [0.025, 0.29],
    [0.004, 0.38],
  ];
  const hood = makeLathe(hoodProfile, 36, mats.copperVerdi);
  hood.position.y = lanternBaseY + 0.34;
  group.add(hood);

  // Internal brass gas burner tube + glowing silk mantle flame
  const burnerPipe = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.015, 0.14, 18), mats.patinaBronze);
  burnerPipe.position.y = lanternBaseY + 0.07;
  group.add(burnerPipe);

  const flameMat = new THREE.MeshStandardMaterial({
    color: 0xffdf9e,
    emissive: 0xffa73b,
    emissiveIntensity: 1.6,
    roughness: 0.25,
    metalness: 0.0,
  });
  const mantle = new THREE.Mesh(new THREE.SphereGeometry(0.044, 24, 18), flameMat);
  mantle.scale.set(0.85, 1.35, 0.85);
  mantle.position.y = lanternBaseY + 0.165;
  group.add(mantle);

  ensureLightmapUV2(group);

  return {
    group,
    animate: (elapsed: number, reducedMotion: boolean) => {
      if (reducedMotion) return;
      const flicker = 0.92 + 0.08 * Math.sin(elapsed * 11.3) + 0.05 * Math.cos(elapsed * 23.1);
      flameMat.emissiveIntensity = 1.45 * flicker;
      mantle.scale.set(0.85 * flicker, 1.35 * (0.96 + 0.07 * Math.sin(elapsed * 14)), 0.85 * flicker);
    },
  };
}

// ============================================================================
// 4. L4 Precinct Vintage Mechanical Typewriter (~12,500+ tris)
// ============================================================================
export function createVintageTypewriter(mats: MaterialLibrary): V11AnimatedRig {
  const group = new THREE.Group();
  group.name = 'v11_vintage_typewriter';

  // Stepped beveled mahogany & crimson bakelite chassis
  const basePlate = makeBeveledBox(0.46, 0.042, 0.42, 0.012, mats.darkIron);
  basePlate.position.set(0, 0.021, 0);
  group.add(basePlate);

  // 4 rubber feet
  for (const fx of [-0.19, 0.19]) {
    for (const fz of [-0.17, 0.17]) {
      const foot = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.026, 0.018, 18), mats.darkIron);
      foot.position.set(fx, 0.004, fz);
      group.add(foot);
    }
  }

  const rearHousing = makeBeveledBox(0.42, 0.15, 0.23, 0.018, mats.mahoganyLacquer);
  rearHousing.position.set(0, 0.115, -0.085);
  group.add(rearHousing);

  const sideLeft = makeBeveledBox(0.036, 0.11, 0.36, 0.01, mats.crimsonBakelite);
  sideLeft.position.set(-0.205, 0.09, 0.01);
  group.add(sideLeft);
  const sideRight = makeBeveledBox(0.036, 0.11, 0.36, 0.01, mats.crimsonBakelite);
  sideRight.position.set(0.205, 0.09, 0.01);
  group.add(sideRight);

  // Dual exposed brass ribbon spools with spoked hubs & inked ribbon
  for (const sx of [-0.12, 0.12]) {
    const spool = makeSpokedWheel(0.052, 0.007, 5, mats.patinaBronze, mats.brushedNickel);
    spool.rotation.x = Math.PI / 2;
    spool.position.set(sx, 0.198, -0.055);
    group.add(spool);
    const spoolCore = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 0.026, 24), mats.darkIron);
    spoolCore.position.set(sx, 0.185, -0.055);
    group.add(spoolCore);
  }

  // Curved semi-circular typebar basket with 18 radial striking hammers
  const basketArc = new THREE.Mesh(new THREE.TorusGeometry(0.115, 0.008, 12, 36, Math.PI), mats.brushedNickel);
  basketArc.rotation.x = Math.PI / 2;
  basketArc.position.set(0, 0.135, -0.02);
  group.add(basketArc);

  const hammers: THREE.Mesh[] = [];
  const hammerGeo = new THREE.BoxGeometry(0.005, 0.068, 0.008);
  for (let i = 0; i < 18; i++) {
    const a = (i / 17) * Math.PI;
    const h = new THREE.Mesh(hammerGeo, mats.brushedNickel);
    h.position.set(Math.cos(a) * 0.095, 0.125, -0.02 + Math.sin(a) * 0.075);
    h.rotation.x = -0.65;
    h.rotation.y = a - Math.PI / 2;
    group.add(h);
    hammers.push(h);
  }

  // 4-row stepped QWERTY keyboard: 36 glass-topped brass-rimmed circular keys + stems
  const keyRows = [
    { count: 10, y: 0.106, z: 0.065, span: 0.31 },
    { count: 10, y: 0.090, z: 0.104, span: 0.31 },
    { count: 9, y: 0.074, z: 0.143, span: 0.28 },
    { count: 7, y: 0.058, z: 0.180, span: 0.22 },
  ];
  const rimGeo = new THREE.TorusGeometry(0.0135, 0.0024, 10, 20);
  const capGeo = new THREE.CylinderGeometry(0.0125, 0.0125, 0.005, 20);
  const stemGeo = new THREE.CylinderGeometry(0.0028, 0.0028, 0.028, 8);
  for (const row of keyRows) {
    for (let i = 0; i < row.count; i++) {
      const kx = -row.span * 0.5 + (i / Math.max(1, row.count - 1)) * row.span;
      const stem = new THREE.Mesh(stemGeo, mats.darkIron);
      stem.position.set(kx, row.y - 0.014, row.z);
      group.add(stem);

      const cap = new THREE.Mesh(capGeo, mats.agedOak);
      cap.position.set(kx, row.y, row.z);
      group.add(cap);

      const rim = new THREE.Mesh(rimGeo, mats.patinaBronze);
      rim.rotation.x = Math.PI / 2;
      rim.position.set(kx, row.y + 0.0025, row.z);
      group.add(rim);
    }
  }

  // Spacebar
  const spacebar = makeBeveledBox(0.18, 0.016, 0.026, 0.004, mats.crimsonBakelite);
  spacebar.position.set(0, 0.048, 0.212);
  group.add(spacebar);

  // Sliding Carriage Assembly (Platen roller, dual knurled knobs, paper bail, return lever, typed sheet)
  const carriage = new THREE.Group();
  carriage.position.set(0, 0.215, -0.145);

  const platen = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.036, 0.44, 36), mats.darkIron);
  platen.rotation.z = Math.PI / 2;
  carriage.add(platen);

  for (const dir of [-1, 1]) {
    const knob = makeKnurledKnob(0.028, 0.042, 16, mats.crimsonBakelite, mats.brushedNickel);
    knob.rotation.z = dir * (Math.PI / 2);
    knob.position.set(dir * 0.25, 0, 0);
    carriage.add(knob);
  }

  // Chrome paper bail bar + 2 rubber pinch rollers
  const bailBar = new THREE.Mesh(new THREE.CylinderGeometry(0.004, 0.004, 0.42, 14), mats.brushedNickel);
  bailBar.rotation.z = Math.PI / 2;
  bailBar.position.set(0, 0.038, 0.024);
  carriage.add(bailBar);
  for (const rx of [-0.11, 0.11]) {
    const pinch = new THREE.Mesh(new THREE.CylinderGeometry(0.009, 0.009, 0.024, 16), mats.darkIron);
    pinch.rotation.z = Math.PI / 2;
    pinch.position.set(rx, 0.038, 0.024);
    carriage.add(pinch);
  }

  // Curved chrome carriage-return lever
  const leverCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.21, 0.025, 0.01),
    new THREE.Vector3(-0.23, 0.065, 0.06),
    new THREE.Vector3(-0.18, 0.072, 0.12),
  ]);
  carriage.add(new THREE.Mesh(new THREE.TubeGeometry(leverCurve, 22, 0.0055, 12, false), mats.brushedNickel));

  // Typed 1984 Case Evidence Sheet rising from platen
  const paperTex = makeCanvasTexture(256, 256, (ctx, w, h) => {
    ctx.fillStyle = '#e8dec2';
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#2d261e';
    ctx.font = 'bold 16px monospace';
    ctx.fillText('PRECINCT LOG #1984-04', 20, 38);
    ctx.font = '12px monospace';
    for (let l = 0; l < 9; l++) {
      ctx.fillText(`> ENTRY 0${l + 1}: VERIFIED ARCHIVE`, 20, 68 + l * 18);
    }
  });
  const paperMat = new THREE.MeshStandardMaterial({
    color: 0xeae0c5,
    ...(paperTex ? { map: paperTex } : {}),
    roughness: 0.85,
    side: THREE.DoubleSide,
  });
  const paper = new THREE.Mesh(new THREE.PlaneGeometry(0.28, 0.24, 8, 8), paperMat);
  paper.position.set(0, 0.135, -0.028);
  paper.rotation.x = -0.22;
  carriage.add(paper);

  group.add(carriage);
  ensureLightmapUV2(group);

  return {
    group,
    animate: (elapsed: number, reducedMotion: boolean) => {
      if (reducedMotion) return;
      const cycle = (elapsed * 0.42) % 1;
      carriage.position.x = cycle < 0.84 ? -0.08 + (cycle / 0.84) * 0.16 : 0.08 - ((cycle - 0.84) / 0.16) * 0.16;
      const activeIdx = Math.floor(elapsed * 7) % hammers.length;
      hammers.forEach((h, i) => {
        h.rotation.x = i === activeIdx ? -0.15 : -0.65;
      });
    },
  };
}

// ============================================================================
// 5. L5 Freight Train Triple Boiler Pressure Gauge Cluster (~11,000+ tris)
// ============================================================================
export function createTrainBoilerGaugeCluster(mats: MaterialLibrary): V11AnimatedRig {
  const group = new THREE.Group();
  group.name = 'v11_train_boiler_gauge_cluster';

  // Heavy beveled riveted manifold plate
  const plate = makeBeveledBox(0.76, 0.42, 0.052, 0.015, mats.darkIron);
  plate.position.set(0, 0, -0.026);
  group.add(plate);

  // 12 perimeter mounting bolts
  for (let i = 0; i < 6; i++) {
    const bx = -0.33 + (i / 5) * 0.66;
    for (const by of [-0.175, 0.175]) {
      const bolt = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.01, 0.018, 6), mats.brushedNickel);
      bolt.rotation.x = Math.PI / 2;
      bolt.position.set(bx, by, 0.008);
      group.add(bolt);
    }
  }

  // Lower flanged horizontal steam manifold bar
  const manifold = new THREE.Mesh(new THREE.CylinderGeometry(0.034, 0.034, 0.72, 28), mats.rustedIron);
  manifold.rotation.z = Math.PI / 2;
  manifold.position.set(0, -0.255, 0.045);
  group.add(manifold);

  for (const fx of [-0.34, 0.34]) {
    const flange = new THREE.Mesh(new THREE.CylinderGeometry(0.062, 0.062, 0.024, 28), mats.darkIron);
    flange.rotation.z = Math.PI / 2;
    flange.position.set(fx, -0.255, 0.045);
    group.add(flange);
  }

  // Red spoked shutoff handwheel on right end of manifold
  const shutoffWheel = makeSpokedWheel(0.082, 0.011, 5, mats.crimsonBakelite, mats.patinaBronze);
  shutoffWheel.rotation.y = Math.PI / 2;
  shutoffWheel.position.set(0.39, -0.255, 0.045);
  group.add(shutoffWheel);

  const needles: THREE.Group[] = [];
  const gaugeConfigs = [
    { x: -0.22, r: 0.105, label: 'STEAM PSI' },
    { x: 0.0, r: 0.125, label: 'MAIN BOILER' },
    { x: 0.22, r: 0.105, label: 'BRAKE AIR' },
  ];

  for (const cfg of gaugeConfigs) {
    const gGroup = new THREE.Group();
    gGroup.position.set(cfg.x, 0.03, 0.012);

    // Lathed brass housing bezel
    const bezelProfile: Array<[number, number]> = [
      [cfg.r * 0.92, 0.0],
      [cfg.r * 1.04, 0.01],
      [cfg.r * 1.06, 0.055],
      [cfg.r * 1.12, 0.068],
      [cfg.r * 1.06, 0.088],
      [cfg.r * 0.94, 0.088],
      [cfg.r * 0.90, 0.062],
    ];
    const bezel = makeLathe(bezelProfile, 44, mats.patinaBronze);
    bezel.rotation.x = Math.PI / 2;
    gGroup.add(bezel);

    // 8 bezel screws
    const screws = makeRivetRing(cfg.r * 1.01, 8, 0.0045, mats.brushedNickel, 'xy');
    screws.position.z = 0.086;
    gGroup.add(screws);

    // Dial face with custom pressure ticks
    const dialTex = makeCanvasTexture(256, 256, (ctx, w, h) => {
      const cx = w / 2;
      const cy = h / 2;
      ctx.fillStyle = '#efe7d2';
      ctx.beginPath();
      ctx.arc(cx, cy, w * 0.48, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#25211c';
      for (let t = 0; t <= 24; t++) {
        const a = Math.PI * 0.75 + (t / 24) * Math.PI * 1.5;
        const major = t % 4 === 0;
        ctx.lineWidth = major ? 4 : 2;
        ctx.strokeStyle = t >= 19 ? '#b82a1e' : '#25211c';
        ctx.beginPath();
        ctx.moveTo(cx + Math.cos(a) * (w * (major ? 0.34 : 0.39)), cy + Math.sin(a) * (w * (major ? 0.34 : 0.39)));
        ctx.lineTo(cx + Math.cos(a) * (w * 0.44), cy + Math.sin(a) * (w * 0.44));
        ctx.stroke();
      }
      ctx.fillStyle = '#25211c';
      ctx.font = 'bold 18px monospace';
      ctx.textAlign = 'center';
      ctx.fillText(cfg.label, cx, cy + 54);
    });
    const dialMat = new THREE.MeshStandardMaterial({
      color: 0xeee5cf,
      ...(dialTex ? { map: dialTex } : {}),
      roughness: 0.65,
    });
    const dial = new THREE.Mesh(new THREE.CircleGeometry(cfg.r * 0.91, 40), dialMat);
    dial.position.z = 0.062;
    gGroup.add(dial);

    // Articulated counterweighted needle
    const needlePivot = new THREE.Group();
    needlePivot.position.z = 0.07;
    const pointer = new THREE.Mesh(new THREE.BoxGeometry(0.008, cfg.r * 0.78, 0.004), mats.crimsonBakelite);
    pointer.position.y = cfg.r * 0.28;
    needlePivot.add(pointer);
    const hubPin = new THREE.Mesh(new THREE.SphereGeometry(0.012, 16, 12), mats.patinaBronze);
    needlePivot.add(hubPin);
    gGroup.add(needlePivot);
    needles.push(needlePivot);

    // Domed glass crystal lens
    const glass = new THREE.Mesh(
      new THREE.SphereGeometry(cfg.r * 0.92, 32, 16, 0, Math.PI * 2, 0, Math.PI * 0.22),
      mats.frostedQuartz,
    );
    glass.rotation.x = Math.PI / 2;
    glass.position.z = 0.02;
    gGroup.add(glass);

    // Curved copper pigtail siphon coil pipe connecting gauge to lower manifold
    const siphonCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(cfg.x, 0.03 - cfg.r, 0.045),
      new THREE.Vector3(cfg.x - 0.03, -0.14, 0.068),
      new THREE.Vector3(cfg.x + 0.035, -0.165, 0.075),
      new THREE.Vector3(cfg.x - 0.015, -0.195, 0.055),
      new THREE.Vector3(cfg.x, -0.255, 0.045),
    ]);
    group.add(new THREE.Mesh(new THREE.TubeGeometry(siphonCurve, 32, 0.011, 14, false), mats.copperVerdi));

    group.add(gGroup);
  }

  ensureLightmapUV2(group);

  return {
    group,
    animate: (elapsed: number, reducedMotion: boolean) => {
      if (reducedMotion) return;
      needles[0].rotation.z = -0.6 + Math.sin(elapsed * 2.1) * 0.35 + Math.sin(elapsed * 9.5) * 0.04;
      needles[1].rotation.z = -0.95 + Math.sin(elapsed * 1.3 + 0.8) * 0.42 + Math.cos(elapsed * 12) * 0.05;
      needles[2].rotation.z = 0.35 + Math.cos(elapsed * 1.7) * 0.28;
      shutoffWheel.rotation.x = Math.sin(elapsed * 0.7) * 0.18;
    },
  };
}

// ============================================================================
// 6. L6 / Hidden Archive 1984 Microfilm Reader (~11,000+ tris)
// ============================================================================
export function createMicrofilmReader(mats: MaterialLibrary): V11AnimatedRig {
  const group = new THREE.Group();
  group.name = 'v11_microfilm_reader';

  // Multi-tiered beveled mahogany & slate cabinet base
  const plinth = makeBeveledBox(0.56, 0.048, 0.48, 0.012, mats.darkIron);
  plinth.position.set(0, 0.024, 0);
  group.add(plinth);

  const deck = makeBeveledBox(0.52, 0.115, 0.44, 0.016, mats.mahoganyLacquer);
  deck.position.set(0, 0.10, 0.01);
  group.add(deck);

  // Upper hooded CRT-style screen cabinet with side cooling louver vents
  const hood = makeBeveledBox(0.46, 0.39, 0.34, 0.02, mats.mahoganyLacquer);
  hood.position.set(0, 0.35, -0.05);
  group.add(hood);

  // Side cooling vent louvers (8 machined slats on left & right)
  const slatGeo = new THREE.BoxGeometry(0.016, 0.012, 0.18);
  for (const sx of [-0.232, 0.232]) {
    for (let v = 0; v < 8; v++) {
      const slat = new THREE.Mesh(slatGeo, mats.darkIron);
      slat.position.set(sx, 0.24 + v * 0.028, -0.06);
      slat.rotation.z = sx < 0 ? 0.35 : -0.35;
      group.add(slat);
    }
  }

  // Deep chamfered brass monitor bezel + 16 perimeter screws
  const bezelFrame = makeBeveledBox(0.39, 0.31, 0.04, 0.01, mats.patinaBronze);
  bezelFrame.position.set(0, 0.365, 0.115);
  bezelFrame.rotation.x = -0.14;
  group.add(bezelFrame);

  for (let i = 0; i < 4; i++) {
    const sx = -0.165 + i * 0.11;
    for (const sy of [0.225, 0.505]) {
      const sc = new THREE.Mesh(new THREE.SphereGeometry(0.0055, 12, 8), mats.brushedNickel);
      sc.position.set(sx, sy, 0.136 - (sy - 0.365) * 0.14);
      group.add(sc);
    }
  }

  // Illuminated amber microfilm projection screen
  const screenTex = makeCanvasTexture(512, 384, (ctx, w, h) => {
    const grad = ctx.createRadialGradient(w * 0.5, h * 0.5, 30, w * 0.5, h * 0.5, w * 0.6);
    grad.addColorStop(0, '#ffd98a');
    grad.addColorStop(1, '#a97428');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = 'rgba(40,25,10,0.28)';
    for (let y = 0; y < h; y += 6) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(w, y);
      ctx.stroke();
    }
    ctx.fillStyle = '#24180b';
    ctx.font = 'bold 26px monospace';
    ctx.fillText('REEL #84-ARCHIVE', 38, 66);
    ctx.font = '18px monospace';
    ctx.fillText('SUBJECT: BLACKOUT PROTOCOL', 38, 114);
    ctx.fillText('SEALS REQUIRED: 06 / 06', 38, 150);
    ctx.fillText('SECTOR 47 · DECLASSIFIED', 38, 186);
    ctx.strokeStyle = '#24180b';
    ctx.lineWidth = 3;
    ctx.strokeRect(36, 214, 440, 122);
    ctx.font = '15px monospace';
    ctx.fillText('WARDEN OVERRIDE LOG // 1984-09-14', 52, 248);
    ctx.fillText('EVIDENCE CHAIN INTEGRITY: VERIFIED', 52, 280);
    ctx.fillText('MICROFILM OPTICAL FOCUS: 365nm OK', 52, 312);
  });
  const screenMat = new THREE.MeshStandardMaterial({
    color: 0xffd27a,
    emissive: 0xd98f2b,
    emissiveIntensity: 0.72,
    ...(screenTex ? { map: screenTex } : {}),
    roughness: 0.25,
  });
  const screen = new THREE.Mesh(new THREE.PlaneGeometry(0.34, 0.26, 4, 4), screenMat);
  screen.position.set(0, 0.365, 0.137);
  screen.rotation.x = -0.14;
  group.add(screen);

  // Dual 6-spoke machined aluminum microfilm reels + 4 precision guide rollers
  const reelL = makeSpokedWheel(0.088, 0.009, 6, mats.brushedNickel, mats.patinaBronze);
  reelL.rotation.x = Math.PI / 2;
  reelL.position.set(-0.145, 0.185, 0.125);
  group.add(reelL);

  const reelR = makeSpokedWheel(0.088, 0.009, 6, mats.brushedNickel, mats.patinaBronze);
  reelR.rotation.x = Math.PI / 2;
  reelR.position.set(0.145, 0.185, 0.125);
  group.add(reelR);

  for (const rx of [-0.075, -0.025, 0.025, 0.075]) {
    const roller = new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.011, 0.036, 18), mats.patinaBronze);
    roller.position.set(rx, 0.175, 0.185);
    group.add(roller);
  }

  // Central optical lens turret with lathed stepped brass condenser barrel
  const lensProfile: Array<[number, number]> = [
    [0.038, 0.0],
    [0.038, 0.022],
    [0.030, 0.032],
    [0.032, 0.068],
    [0.026, 0.085],
    [0.029, 0.10],
    [0.022, 0.105],
  ];
  const lensTurret = makeLathe(lensProfile, 36, mats.patinaBronze);
  lensTurret.position.set(0, 0.16, 0.155);
  group.add(lensTurret);
  const lensGlass = new THREE.Mesh(new THREE.SphereGeometry(0.021, 20, 14), mats.amberGlass);
  lensGlass.scale.set(1, 0.45, 1);
  lensGlass.position.set(0, 0.262, 0.155);
  group.add(lensGlass);

  // Side knurled focus wheel + front toggle switches & emerald power jewel
  const focusKnob = makeKnurledKnob(0.034, 0.036, 18, mats.crimsonBakelite, mats.patinaBronze);
  focusKnob.rotation.z = Math.PI / 2;
  focusKnob.position.set(0.28, 0.12, 0.08);
  group.add(focusKnob);

  for (let s = 0; s < 3; s++) {
    const swBase = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.012, 0.014, 14), mats.brushedNickel);
    swBase.rotation.x = Math.PI / 2;
    swBase.position.set(-0.18 + s * 0.04, 0.10, 0.232);
    group.add(swBase);
    const swToggle = new THREE.Mesh(new THREE.CylinderGeometry(0.0035, 0.0045, 0.024, 10), mats.patinaBronze);
    swToggle.rotation.x = Math.PI / 2 - 0.4;
    swToggle.position.set(-0.18 + s * 0.04, 0.105, 0.244);
    group.add(swToggle);
  }

  const powerJewel = new THREE.Mesh(
    new THREE.SphereGeometry(0.011, 16, 12),
    new THREE.MeshStandardMaterial({ color: 0x52e59a, emissive: 0x26c473, emissiveIntensity: 1.4 }),
  );
  powerJewel.position.set(0.18, 0.10, 0.234);
  group.add(powerJewel);

  // Braided cloth power cord curving out of the rear
  const cordCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.15, 0.08, -0.21),
    new THREE.Vector3(-0.22, 0.05, -0.28),
    new THREE.Vector3(-0.12, 0.018, -0.34),
    new THREE.Vector3(0.05, 0.016, -0.31),
  ]);
  group.add(new THREE.Mesh(new THREE.TubeGeometry(cordCurve, 32, 0.008, 12, false), mats.darkIron));

  ensureLightmapUV2(group);

  return {
    group,
    animate: (elapsed: number, reducedMotion: boolean) => {
      if (reducedMotion) return;
      reelL.rotation.z = elapsed * 0.95;
      reelR.rotation.z = elapsed * 0.95;
      focusKnob.rotation.x = Math.sin(elapsed * 0.65) * 0.3;
      screenMat.emissiveIntensity = 0.66 + 0.08 * Math.sin(elapsed * 6.4);
    },
  };
}

// ============================================================================
// Room Integration Hook across all 7 chapter themes
// ============================================================================
export function applyV11ModelCraftToRoom(
  group: THREE.Group,
  theme: string,
  roomW: number,
  roomH: number,
  roomD: number,
  mats: MaterialLibrary,
): V11AnimatedRig[] {
  const rigs: V11AnimatedRig[] = [];
  const halfW = roomW * 0.5;
  const halfD = roomD * 0.5;

  if (theme === 'prison') {
    const bell = createPrisonAlarmBell(mats);
    bell.group.position.set(-halfW + 0.12, Math.min(2.25, roomH - 0.65), -halfD + 0.95);
    bell.group.rotation.y = Math.PI / 2;
    group.add(bell.group);
    rigs.push(bell);
  } else if (theme === 'sewer') {
    const pump = createSewerPistonPump(mats);
    pump.group.position.set(halfW - 0.72, 0, -halfD + 0.78);
    pump.group.rotation.y = -Math.PI * 0.25;
    group.add(pump.group);
    rigs.push(pump);
  } else if (theme === 'town') {
    const lamp = createTownGasLampPost(mats);
    lamp.group.position.set(-halfW + 0.65, 0, -halfD + 0.72);
    group.add(lamp.group);
    rigs.push(lamp);
  } else if (theme === 'precinct') {
    const tw = createVintageTypewriter(mats);
    tw.group.position.set(halfW - 0.72, 0.78, -halfD + 0.72);
    tw.group.rotation.y = -Math.PI * 0.2;
    group.add(tw.group);
    rigs.push(tw);
  } else if (theme === 'train') {
    const gauges = createTrainBoilerGaugeCluster(mats);
    gauges.group.position.set(halfW - 0.14, 1.55, -halfD + 1.05);
    gauges.group.rotation.y = -Math.PI / 2;
    group.add(gauges.group);
    rigs.push(gauges);
  } else {
    const reader = createMicrofilmReader(mats);
    reader.group.position.set(-halfW + 0.75, 0.76, -halfD + 0.78);
    reader.group.rotation.y = Math.PI * 0.18;
    group.add(reader.group);
    rigs.push(reader);
  }

  return rigs;
}

export function updateV11AnimatedProps(
  rigs: V11AnimatedRig[],
  elapsed: number,
  reducedMotion: boolean,
): void {
  for (const r of rigs) {
    r.animate(elapsed, reducedMotion);
  }
}
