import * as THREE from 'three';
import { CampaignRoomSpec, WallSide } from '../game/campaignData';
import {
  computeExteriorLandmarks,
  DistantSilhouettePlacement,
  ExteriorLandmarkPlacement,
  OutdoorSidePlan,
  REAL_WORLD_SCALE_TARGETS,
} from '../game/outdoorLayout';
import {
  computeLighthouseSweepYaw,
  resolveAtmosphereProfile,
} from '../game/weatherProfile';
import { createVolumetricCone } from './fxKit';
import { MaterialLibrary } from './materials';
import { applyWorldWallUVs, createWallWithDoorway } from './roomHelpers';
import { createBeveledPanel, createYardWeeds } from './propKit';

type VolumetricConeRig = ReturnType<typeof createVolumetricCone>;

export interface OutdoorEnvironmentRig {
  /** Exterior sky dome, moon, outer ground apron & distant skyline (hidden when mounted as a neighbor room) */
  exteriorWorldGroup: THREE.Group;
  /** Volumetric cones / subtle swaying outdoor elements to update each frame */
  volCones: VolumetricConeRig[];
  /** Primary outdoor shadow-casting lights to toggle off when mounted as a neighbor */
  shadowLights: THREE.Light[];
  /** Per-frame animated exterior sky drift, drifting mist ribbons, sea shimmer, and harbor beacon */
  updateOutdoor: (dt: number, elapsed: number) => void;
}

/**
 * Generates a procedural moonlit foggy night sky dome with horizon mist glow,
 * layered night clouds, subtle stars, and a soft haloed moon disc (zero external assets).
 */
export function createNightSkyDome(
  extraMats: THREE.Material[],
  theme: CampaignRoomSpec['theme'],
): THREE.Mesh {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');

  if (ctx) {
    const grad = ctx.createLinearGradient(0, 0, 0, canvas.height);
    if (theme === 'town') {
      grad.addColorStop(0.0, '#070b14');
      grad.addColorStop(0.32, '#111b2c');
      grad.addColorStop(0.52, '#213044');
      grad.addColorStop(0.62, '#182230');
      grad.addColorStop(1.0, '#0a0e14');
    } else if (theme === 'dock') {
      grad.addColorStop(0.0, '#060a12');
      grad.addColorStop(0.34, '#0f1c2e');
      grad.addColorStop(0.54, '#1b2f42');
      grad.addColorStop(0.65, '#111b26');
      grad.addColorStop(1.0, '#070c12');
    } else if (theme === 'precinct') {
      grad.addColorStop(0.0, '#080b13');
      grad.addColorStop(0.32, '#151f31');
      grad.addColorStop(0.53, '#253244');
      grad.addColorStop(0.64, '#161f2b');
      grad.addColorStop(1.0, '#090d13');
    } else {
      grad.addColorStop(0.0, '#070a10');
      grad.addColorStop(0.34, '#131b28');
      grad.addColorStop(0.53, '#1e2938');
      grad.addColorStop(0.65, '#131922');
      grad.addColorStop(1.0, '#080b10');
    }
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Subtle crisp upper-hemisphere pinpoint stars
    let rng = 198407;
    const nextRand = () => {
      rng = (Math.imul(rng, 1664525) + 1013904223) >>> 0;
      return rng / 0xffffffff;
    };
    for (let i = 0; i < 240; i++) {
      const sx = nextRand() * canvas.width;
      const sy = nextRand() * (canvas.height * 0.42);
      const alpha = 0.1 + nextRand() * 0.26;
      const rad = nextRand() > 0.88 ? 0.85 : 0.55;
      ctx.fillStyle = `rgba(218, 232, 255, ${alpha.toFixed(2)})`;
      ctx.beginPath();
      ctx.arc(sx, sy, rad, 0, Math.PI * 2);
      ctx.fill();
    }

    // Drifting translucent nocturnal cloud banks
    for (let i = 0; i < 42; i++) {
      const cx = nextRand() * canvas.width;
      const cy = canvas.height * (0.16 + nextRand() * 0.34);
      const rx = 54 + nextRand() * 145;
      const ry = 12 + nextRand() * 32;
      const cloudGrad = ctx.createRadialGradient(cx, cy, 4, cx, cy, rx);
      cloudGrad.addColorStop(0, 'rgba(136, 164, 198, 0.16)');
      cloudGrad.addColorStop(0.6, 'rgba(72, 94, 122, 0.08)');
      cloudGrad.addColorStop(1, 'rgba(20, 30, 44, 0)');
      ctx.save();
      ctx.translate(cx, cy);
      ctx.scale(1, ry / rx);
      ctx.fillStyle = cloudGrad;
      ctx.beginPath();
      ctx.arc(0, 0, rx, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // Pale full moon with soft foggy lunar corona in the north-northwest night sky (u ≈ 0.72)
    const moonX = canvas.width * 0.72;
    const moonY = canvas.height * 0.3;
    const halo = ctx.createRadialGradient(moonX, moonY, 6, moonX, moonY, 108);
    halo.addColorStop(0, 'rgba(236, 244, 255, 0.92)');
    halo.addColorStop(0.14, 'rgba(196, 214, 240, 0.42)');
    halo.addColorStop(0.45, 'rgba(116, 146, 184, 0.14)');
    halo.addColorStop(1, 'rgba(30, 45, 68, 0)');
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(moonX, moonY, 108, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#eff5ff';
    ctx.beginPath();
    ctx.arc(moonX, moonY, 12.5, 0, Math.PI * 2);
    ctx.fill();
  }

  const skyTex = new THREE.CanvasTexture(canvas);
  skyTex.colorSpace = THREE.SRGBColorSpace;
  const skyMat = new THREE.MeshBasicMaterial({
    map: skyTex,
    side: THREE.BackSide,
    fog: false,
    depthWrite: false,
  });
  extraMats.push(skyMat);

  const dome = new THREE.Mesh(new THREE.SphereGeometry(52, 28, 18), skyMat);
  dome.name = 'static_outdoor_sky_dome';
  dome.renderOrder = -10;
  return dome;
}

/**
 * Creates a continuous dark nocturnal mountain / forest horizon ridge ring
 * surrounding outdoor zones so the ground never terminates in a sharp empty edge.
 */
export function createHorizonRidgeRing(
  extraMats: THREE.Material[],
  radius = 38,
  baseHeight = 6.2,
  seed = 19,
): THREE.Mesh {
  const segs = 48;
  const geo = new THREE.CylinderGeometry(radius, radius, baseHeight, segs, 1, true);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const y = pos.getY(i);
    if (y > 0) {
      const ang = Math.atan2(pos.getZ(i), pos.getX(i));
      const ridge =
        Math.sin(ang * 3 + seed) * 2.4 +
        Math.sin(ang * 7 - seed * 0.5) * 1.35 +
        Math.cos(ang * 13 + seed * 1.7) * 0.72;
      pos.setY(i, baseHeight * 0.5 + Math.max(-1.6, ridge));
    }
  }
  geo.computeVertexNormals();

  const ridgeMat = new THREE.MeshBasicMaterial({
    color: 0x0c131d,
    side: THREE.BackSide,
    fog: true,
  });
  extraMats.push(ridgeMat);
  const mesh = new THREE.Mesh(geo, ridgeMat);
  mesh.position.y = baseHeight * 0.5 - 0.6;
  mesh.name = 'static_horizon_ridge';
  return mesh;
}

/**
 * Builds an open-air perimeter boundary along local X (width `length`, thickness `wallT`, grounded at y=0):
 * low weathered stone/brick retaining wall + coping cap + transparent wrought-iron picket fence
 * (or industrial steel railing) + stone gate piers framing any doorway opening.
 */
export function createOpenIronFenceWall(
  mats: MaterialLibrary,
  length: number,
  wallT: number,
  hasDoorway: boolean,
  doorW: number,
  doorH: number,
  theme: CampaignRoomSpec['theme'],
  name: string,
): THREE.Group {
  const group = new THREE.Group();
  group.name = name;

  const lowH = theme === 'precinct' ? 1.12 : 1.02;
  const fenceTopH = theme === 'precinct' ? 1.56 : 2.38;
  const fenceSpanH = fenceTopH - lowH;
  const baseMat = theme === 'town' ? mats.blockWall : mats.concreteTrim;
  const ironMat = theme === 'town' ? mats.darkIron : mats.rustedIron;

  const segments: Array<{ start: number; end: number }> = hasDoorway
    ? [
        { start: -length / 2, end: -doorW / 2 },
        { start: doorW / 2, end: length / 2 },
      ]
    : [{ start: -length / 2, end: length / 2 }];

  for (const seg of segments) {
    const segW = seg.end - seg.start;
    if (segW <= 0.08) continue;
    const cx = (seg.start + seg.end) * 0.5;

    // Low weathered masonry curb wall
    const wallMesh = new THREE.Mesh(
      applyWorldWallUVs(new THREE.BoxGeometry(segW, lowH, wallT), cx, lowH / 2),
      baseMat,
    );
    wallMesh.position.set(cx, lowH / 2, 0);
    wallMesh.receiveShadow = true;
    wallMesh.castShadow = true;
    group.add(wallMesh);

    // Concrete coping cap overhanging slightly
    const coping = new THREE.Mesh(
      new THREE.BoxGeometry(segW + 0.04, 0.075, wallT + 0.08),
      mats.concreteTrim,
    );
    coping.position.set(cx, lowH + 0.035, 0);
    coping.receiveShadow = true;
    group.add(coping);

    // Horizontal wrought-iron rails
    for (const ry of [lowH + 0.16, fenceTopH - 0.08]) {
      const rail = new THREE.Mesh(new THREE.BoxGeometry(segW, 0.036, 0.042), ironMat);
      rail.position.set(cx, ry, 0);
      group.add(rail);
    }

    // Transparent vertical wrought-iron pickets (player sees right through to adjacent street/skyline!)
    const spacing = theme === 'town' ? 0.22 : 0.34;
    const count = Math.max(2, Math.floor(segW / spacing));
    for (let i = 0; i <= count; i++) {
      const px = seg.start + 0.08 + ((segW - 0.16) * i) / Math.max(1, count);
      const picket = new THREE.Mesh(
        new THREE.CylinderGeometry(0.011, 0.013, fenceSpanH, 6),
        ironMat,
      );
      picket.position.set(px, lowH + fenceSpanH / 2, 0);
      group.add(picket);

      if (theme === 'town') {
        const finial = new THREE.Mesh(new THREE.ConeGeometry(0.02, 0.08, 4), ironMat);
        finial.position.set(px, fenceTopH + 0.03, 0);
        group.add(finial);
      }
    }
  }

  // Stone corner piers & doorway gate piers
  const pierXs = hasDoorway
    ? [-length / 2 + 0.12, -doorW / 2 - 0.12, doorW / 2 + 0.12, length / 2 - 0.12]
    : [-length / 2 + 0.12, length / 2 - 0.12];

  const uniquePiers: number[] = [];
  for (const px of pierXs) {
    if (!uniquePiers.some((u) => Math.abs(u - px) < 0.28)) {
      uniquePiers.push(px);
    }
  }

  for (const px of uniquePiers) {
    const pierH = hasDoorway && Math.abs(px) < doorW ? doorH + 0.38 : fenceTopH + 0.18;
    const pier = new THREE.Mesh(
      applyWorldWallUVs(new THREE.BoxGeometry(0.28, pierH, wallT + 0.1), px, pierH / 2),
      mats.concreteTrim,
    );
    pier.position.set(px, pierH / 2, 0);
    pier.castShadow = true;
    pier.receiveShadow = true;
    group.add(pier);

    const cap = new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.09, wallT + 0.18), mats.blockWall);
    cap.position.set(px, pierH + 0.045, 0);
    group.add(cap);
  }

  // Open iron arch transom bar over doorway piers (maintaining open sky right above!)
  if (hasDoorway) {
    const transom = new THREE.Mesh(
      new THREE.BoxGeometry(doorW + 0.42, 0.08, 0.09),
      ironMat,
    );
    transom.position.set(0, doorH + 0.2, 0);
    group.add(transom);
  }

  return group;
}

/**
 * Builds an exterior 2-story town building facade wall (5.4m realistic height with optional real doorway cutout)
 * dressed with stone belt cornice, pitched roof eave overhang, 2nd-story shuttered/boarded windows at y=3.95m,
 * optional corrugated shopfront awning, hanging iron shop sign bracket, and rain downspout on the inward (+Z) face.
 */
export function createTownBuildingFacade(
  mats: MaterialLibrary,
  extraMats: THREE.Material[],
  length: number,
  wallH: number,
  wallT: number,
  hasDoorway: boolean,
  doorW: number,
  doorH: number,
  wallMat: THREE.Material,
  hasAwning: boolean,
  name: string,
): THREE.Group {
  const group = new THREE.Group();
  group.name = name;

  const facadeH = Math.max(wallH, REAL_WORLD_SCALE_TARGETS.twoStoryFacadeHeightM);
  if (hasDoorway) {
    const mainWall = createWallWithDoorway(
      length,
      facadeH,
      wallT,
      0,
      doorW,
      doorH,
      wallMat,
      `${name}_masonry`,
    );
    group.add(mainWall);
  } else {
    const mainWall = new THREE.Mesh(
      applyWorldWallUVs(new THREE.BoxGeometry(length, facadeH, wallT), 0, facadeH / 2),
      wallMat,
    );
    mainWall.position.set(0, facadeH / 2, 0);
    mainWall.receiveShadow = true;
    mainWall.castShadow = true;
    group.add(mainWall);
  }

  const faceZ = wallT / 2;

  // Lower stone plinth dado along street base (split cleanly around doorway)
  const plinthSegs = hasDoorway
    ? [
        { s: -length / 2, e: -doorW / 2 - 0.06 },
        { s: doorW / 2 + 0.06, e: length / 2 },
      ]
    : [{ s: -length / 2, e: length / 2 }];
  for (const seg of plinthSegs) {
    const w = seg.e - seg.s;
    if (w < 0.2) continue;
    const plinth = new THREE.Mesh(new THREE.BoxGeometry(w, 0.65, 0.06), mats.concreteTrim);
    plinth.position.set((seg.s + seg.e) * 0.5, 0.325, faceZ + 0.03);
    group.add(plinth);
  }

  // Realistic 1st-to-2nd floor horizontal stone belt course (y = 2.86m)
  const beltCourse = new THREE.Mesh(
    new THREE.BoxGeometry(length + 0.04, 0.12, 0.1),
    mats.concreteTrim,
  );
  beltCourse.position.set(0, 2.86, faceZ + 0.045);
  group.add(beltCourse);

  // Sloped corrugated-iron roof eave overhang + metal rain gutter at roofline
  const eave = new THREE.Mesh(
    new THREE.BoxGeometry(length + 0.14, 0.1, 0.64),
    mats.corrugatedIron,
  );
  eave.position.set(0, facadeH - 0.04, faceZ + 0.26);
  eave.rotation.x = 0.24;
  group.add(eave);

  const gutter = new THREE.Mesh(
    new THREE.CylinderGeometry(0.045, 0.045, length + 0.14, 8),
    mats.rustedIron,
  );
  gutter.rotation.z = Math.PI / 2;
  gutter.position.set(0, facadeH - 0.14, faceZ + 0.56);
  group.add(gutter);

  const cornice = new THREE.Mesh(
    new THREE.BoxGeometry(length + 0.08, 0.16, 0.16),
    mats.concreteTrim,
  );
  cornice.position.set(0, facadeH - 0.22, faceZ + 0.07);
  group.add(cornice);

  // Genuine second-story shuttered/boarded windows at realistic height (y = 3.95m)
  const winCount = length >= 6.4 ? 3 : length >= 3.8 ? 2 : 1;
  const winGlassMat = new THREE.MeshStandardMaterial({
    color: 0x101822,
    roughness: 0.24,
    metalness: 0.35,
  });
  extraMats.push(winGlassMat);

  for (let i = 0; i < winCount; i++) {
    const frac = winCount === 1 ? 0.5 : (i + 0.5) / winCount;
    const wx = -length / 2 + frac * length;
    const wy = REAL_WORLD_SCALE_TARGETS.secondStoryWindowY;

    const frame = new THREE.Mesh(new THREE.BoxGeometry(0.96, 1.18, 0.09), mats.darkWood);
    frame.position.set(wx, wy, faceZ + 0.035);
    group.add(frame);

    const glass = new THREE.Mesh(new THREE.PlaneGeometry(0.78, 1.0), winGlassMat);
    glass.position.set(wx, wy, faceZ + 0.082);
    group.add(glass);

    // Cross muntin bars inside upper window
    const vBar = new THREE.Mesh(new THREE.BoxGeometry(0.032, 1.0, 0.025), mats.darkWood);
    vBar.position.set(wx, wy, faceZ + 0.086);
    group.add(vBar);
    const hBar = new THREE.Mesh(new THREE.BoxGeometry(0.78, 0.032, 0.025), mats.darkWood);
    hBar.position.set(wx, wy + 0.04, faceZ + 0.086);
    group.add(hBar);

    // Hinged weathered wooden shutters flanking upper window
    for (const side of [-1, 1]) {
      const shutter = new THREE.Mesh(new THREE.BoxGeometry(0.32, 1.14, 0.03), mats.agedWood);
      shutter.position.set(wx + side * 0.64, wy, faceZ + 0.045);
      shutter.rotation.y = side * -0.14;
      group.add(shutter);
    }

    const sill = new THREE.Mesh(new THREE.BoxGeometry(1.12, 0.09, 0.18), mats.concreteTrim);
    sill.position.set(wx, wy - 0.63, faceZ + 0.075);
    group.add(sill);

    // Crossed weathered wooden boarding plank across abandoned window
    const plank = new THREE.Mesh(new THREE.BoxGeometry(0.98, 0.13, 0.032), mats.agedWood);
    plank.position.set(wx, wy - 0.08, faceZ + 0.105);
    plank.rotation.z = i % 2 === 0 ? 0.15 : -0.14;
    group.add(plank);
  }

  // Weathered corrugated-iron shopfront awning + hanging wrought-iron shop signboard
  if (hasAwning && length >= 4.2) {
    const awningW = Math.min(length - 1.0, 3.6);
    const awning = new THREE.Mesh(
      new THREE.BoxGeometry(awningW, 0.06, 0.96),
      mats.corrugatedIron,
    );
    awning.position.set(0, 2.48, faceZ + 0.45);
    awning.rotation.x = 0.24;
    awning.castShadow = true;
    group.add(awning);

    for (const sx of [-awningW * 0.42, awningW * 0.42]) {
      const strut = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 0.88, 6), mats.rustedIron);
      strut.position.set(sx, 2.24, faceZ + 0.36);
      strut.rotation.x = 0.72;
      group.add(strut);
    }

    // Hanging weathered metal shop signboard projecting perpendicular into street
    const signX = Math.min(length / 2 - 0.45, awningW * 0.5 + 0.35);
    const bracket = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.04, 0.62), mats.darkIron);
    bracket.position.set(signX, 2.74, faceZ + 0.31);
    group.add(bracket);
    const signBoard = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.38, 0.46), mats.agedWood);
    signBoard.position.set(signX, 2.5, faceZ + 0.36);
    signBoard.rotation.z = 0.06;
    group.add(signBoard);
  }

  // Vertical rusted rain downspout near left building edge with wall strap clamps
  const pipe = new THREE.Mesh(
    new THREE.CylinderGeometry(0.044, 0.044, facadeH - 0.16, 8),
    mats.rustedIron,
  );
  pipe.position.set(-length / 2 + 0.24, (facadeH - 0.16) / 2, faceZ + 0.06);
  group.add(pipe);
  for (const cy of [1.2, 2.6, 4.1]) {
    const clamp = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.035, 0.08), mats.darkIron);
    clamp.position.set(-length / 2 + 0.24, cy, faceZ + 0.04);
    group.add(clamp);
  }

  return group;
}

/**
 * Composite weathered cast-iron town streetlamp (realistic 4.55m lantern height) with
 * scroll brace, hexagonal sodium lantern, downward volumetric fog cone, and SpotLight.
 */
export function createStreetLampPost(
  mats: MaterialLibrary,
  extraMats: THREE.Material[],
  lampColor: number,
  volColor: number,
  isSoftwareGl: boolean,
): { group: THREE.Group; volCone: VolumetricConeRig; light: THREE.SpotLight } {
  const group = new THREE.Group();
  group.name = 'static_street_lamp_post';

  const lanternY = REAL_WORLD_SCALE_TARGETS.streetlampLanternHeightM; // 4.55m

  // 1. Concrete footing + stepped octagonal cast-iron pedestal base
  const footing = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.28, 0.18, 8), mats.concreteTrim);
  footing.position.y = 0.09;
  group.add(footing);

  const baseCol = new THREE.Mesh(new THREE.CylinderGeometry(0.115, 0.17, 0.92, 8), mats.darkIron);
  baseCol.position.y = 0.64;
  group.add(baseCol);

  // 2. Tall tapered cast-iron pole + decorative collar rings
  const poleH = lanternY - 0.92;
  const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.078, poleH, 10), mats.darkIron);
  pole.position.y = 1.08 + poleH / 2;
  pole.castShadow = true;
  group.add(pole);

  for (const ry of [1.1, 2.85, lanternY - 0.2]) {
    const collar = new THREE.Mesh(new THREE.TorusGeometry(0.082, 0.018, 8, 12), mats.rustedIron);
    collar.rotation.x = Math.PI / 2;
    collar.position.y = ry;
    group.add(collar);
  }

  // 3. Curved cantilevered bracket arm extending toward +X with diagonal scroll strut
  const armCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, lanternY + 0.08, 0),
    new THREE.Vector3(0.28, lanternY + 0.42, 0),
    new THREE.Vector3(0.68, lanternY + 0.36, 0),
    new THREE.Vector3(0.84, lanternY + 0.18, 0),
  ]);
  const arm = new THREE.Mesh(new THREE.TubeGeometry(armCurve, 12, 0.024, 7, false), mats.darkIron);
  group.add(arm);

  const braceCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.04, lanternY - 0.25, 0),
    new THREE.Vector3(0.3, lanternY + 0.06, 0),
    new THREE.Vector3(0.56, lanternY + 0.32, 0),
  ]);
  group.add(new THREE.Mesh(new THREE.TubeGeometry(braceCurve, 10, 0.013, 6, false), mats.rustedIron));

  // 4. Hexagonal lantern hood + finial + glowing sodium glass globe
  const hood = new THREE.Mesh(new THREE.ConeGeometry(0.26, 0.17, 6), mats.rustedIron);
  hood.position.set(0.84, lanternY + 0.16, 0);
  group.add(hood);

  const bulbMat = new THREE.MeshStandardMaterial({
    color: lampColor,
    emissive: lampColor,
    emissiveIntensity: 2.2,
    roughness: 0.25,
  });
  extraMats.push(bulbMat);
  const lantern = new THREE.Mesh(new THREE.CylinderGeometry(0.125, 0.092, 0.24, 6), bulbMat);
  lantern.position.set(0.84, lanternY - 0.02, 0);
  group.add(lantern);

  // 5. Volumetric foggy light cone beneath lantern
  const volCone = createVolumetricCone({
    topRadius: 0.18,
    bottomRadius: 2.55,
    height: lanternY - 0.15,
    color: volColor,
    opacity: 0.14,
    power: 1.9,
  });
  volCone.mesh.position.set(0.84, lanternY - 0.06, 0);
  extraMats.push(volCone.material);
  group.add(volCone.mesh);

  // 6. Real downward warm sodium streetlamp SpotLight
  const light = new THREE.SpotLight(lampColor, 30.0, 16.5, Math.PI * 0.5, 0.72, 1.65);
  light.position.set(0.84, lanternY - 0.08, 0);
  const target = new THREE.Object3D();
  target.position.set(0.84, 0, 0);
  group.add(target);
  light.target = target;
  if (!isSoftwareGl) {
    light.castShadow = true;
    light.shadow.mapSize.set(1024, 1024);
    light.shadow.bias = -0.0008;
  }
  group.add(light);

  return { group, volCone, light };
}

/**
 * Builds full-scale weathered wooden utility poles (7.2m tall) with twin timber crossarms,
 * ceramic insulators, pole-mounted transformer drum, climbing pegs, and 3 sagging overhead power lines.
 */
export function createUtilityPolesAndLines(
  mats: MaterialLibrary,
  W: number,
  D: number,
): THREE.Group {
  const group = new THREE.Group();
  group.name = 'static_utility_poles_and_lines';

  const poleH = REAL_WORLD_SCALE_TARGETS.utilityPoleHeightM; // 7.2m
  const poleA = new THREE.Vector3(-W / 2 + 0.38, 0, -D / 2 + 0.42);
  const poleB = new THREE.Vector3(W / 2 - 0.38, 0, D / 2 - 0.42);

  for (const pos of [poleA, poleB]) {
    const pGroup = new THREE.Group();
    pGroup.position.copy(pos);

    const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.095, 0.135, poleH, 8), mats.darkWood);
    mast.position.y = poleH / 2;
    mast.castShadow = true;
    pGroup.add(mast);

    // Twin crossarms + diagonal steel braces
    for (const armY of [poleH - 0.45, poleH - 1.1]) {
      const armW = armY > poleH - 0.7 ? 1.48 : 1.18;
      const crossarm = new THREE.Mesh(new THREE.BoxGeometry(armW, 0.1, 0.1), mats.agedWood);
      crossarm.position.set(0, armY, 0);
      pGroup.add(crossarm);

      for (const side of [-1, 1]) {
        const brace = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.025, 0.025), mats.rustedIron);
        brace.position.set(side * 0.22, armY - 0.18, 0.055);
        brace.rotation.z = side * 0.72;
        pGroup.add(brace);
      }

      for (const ix of [-armW * 0.4, 0, armW * 0.4]) {
        const insulator = new THREE.Mesh(
          new THREE.CylinderGeometry(0.026, 0.036, 0.09, 6),
          mats.agedPorcelain,
        );
        insulator.position.set(ix, armY + 0.095, 0);
        pGroup.add(insulator);
      }
    }

    // Steel climbing pegs alternating up pole
    for (let py = 2.4; py <= 5.4; py += 0.6) {
      const peg = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.01, 0.16, 5), mats.rustedIron);
      peg.rotation.z = Math.PI / 2;
      peg.position.set(Math.round(py * 10) % 2 === 0 ? 0.15 : -0.15, py, 0);
      pGroup.add(peg);
    }

    const transformer = new THREE.Mesh(new THREE.CylinderGeometry(0.19, 0.19, 0.56, 10), mats.rustedIron);
    transformer.position.set(0.24, poleH - 1.75, 0);
    pGroup.add(transformer);

    group.add(pGroup);
  }

  // Three sagging overhead power cables crossing the open moonlit sky
  const wireY = poleH - 0.36;
  for (const offset of [-0.52, 0, 0.52]) {
    const start = new THREE.Vector3(poleA.x + offset * 0.65, wireY, poleA.z);
    const end = new THREE.Vector3(poleB.x + offset * 0.65, wireY, poleB.z);
    const mid = start.clone().lerp(end, 0.5);
    mid.y -= 0.85 + Math.abs(offset) * 0.32;
    const curve = new THREE.CatmullRomCurve3([start, mid, end]);
    const wire = new THREE.Mesh(new THREE.TubeGeometry(curve, 16, 0.012, 5, false), mats.darkIron);
    group.add(wire);
  }

  return group;
}

/**
 * Multi-branch bare dead gnarled tree with root buttress flare silhouetted against the moonlit sky.
 */
export function createDeadTownTree(mats: MaterialLibrary, seed: number): THREE.Group {
  const group = new THREE.Group();
  group.name = 'static_dead_tree';

  const scale = 0.88 + ((seed % 5) * 0.11);
  group.scale.setScalar(scale);

  // Flared root collar + curved leaning trunk
  const rootBase = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.36, 0.55, 7), mats.darkWood);
  rootBase.position.y = 0.25;
  group.add(rootBase);

  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.24, 3.1, 7), mats.darkWood);
  trunk.position.y = 1.65;
  trunk.rotation.z = ((seed % 7) - 3) * 0.028;
  group.add(trunk);

  const branches: Array<{ pos: [number, number, number]; rot: [number, number, number]; len: number; r: number }> = [
    { pos: [-0.46, 3.25, 0.14], rot: [0.22, 0.3, 0.7], len: 1.95, r: 0.072 },
    { pos: [0.48, 3.45, -0.12], rot: [-0.24, -0.2, -0.64], len: 2.05, r: 0.068 },
    { pos: [0.06, 3.85, 0.34], rot: [0.58, 0.15, 0.12], len: 1.75, r: 0.055 },
    { pos: [-0.18, 4.05, -0.32], rot: [-0.52, 0.2, -0.22], len: 1.65, r: 0.048 },
    { pos: [-1.04, 4.15, 0.3], rot: [0.15, 0, 1.08], len: 1.25, r: 0.036 },
    { pos: [1.08, 4.35, -0.28], rot: [-0.18, 0, -1.02], len: 1.18, r: 0.034 },
    { pos: [-0.52, 4.75, -0.42], rot: [-0.45, 0.3, 0.42], len: 1.05, r: 0.026 },
    { pos: [0.42, 4.92, 0.48], rot: [0.48, -0.2, -0.35], len: 1.0, r: 0.024 },
  ];

  for (const b of branches) {
    const limb = new THREE.Mesh(
      new THREE.CylinderGeometry(b.r * 0.42, b.r, b.len, 6),
      mats.darkWood,
    );
    limb.position.set(...b.pos);
    limb.rotation.set(...b.rot);
    group.add(limb);
  }

  return group;
}

/**
 * Multi-part distant exterior building / skyline silhouette (grounded at y = 0)
 * placed beyond the perimeter fence in `exteriorWorldGroup`, tailored per archetype.
 */
export function createDistantTownBuilding(
  mats: MaterialLibrary,
  extraMats: THREE.Material[],
  placement: DistantSilhouettePlacement,
  seed: number,
): THREE.Group {
  const group = new THREE.Group();
  group.position.set(placement.x, -0.05, placement.z);
  group.rotation.y = placement.rotY;
  group.name = `static_distant_${placement.archetype}`;

  const darkWinMat = new THREE.MeshBasicMaterial({ color: 0x090d14 });
  const eerieWinMat = new THREE.MeshBasicMaterial({
    color: placement.archetype === 'city_tower' ? 0x3b4d5c : 0x2a3846,
  });
  const warmDimWinMat = new THREE.MeshBasicMaterial({ color: 0x5c472c });
  extraMats.push(darkWinMat, eerieWinMat, warmDimWinMat);

  if (placement.archetype === 'water_tower') {
    return buildWaterTowerMesh(mats, placement.x, placement.z, 1.0);
  }

  const bodyMat =
    placement.archetype === 'city_tower'
      ? mats.concreteTrim
      : seed % 2 === 0
        ? mats.blockWall
        : mats.townStucco;

  const body = new THREE.Mesh(
    new THREE.BoxGeometry(placement.width, placement.height, placement.depth),
    bodyMat,
  );
  body.position.y = placement.height / 2;
  group.add(body);

  if (placement.archetype === 'town_house' || placement.hasPitchedRoof) {
    // Pitched triangular roof + brick chimney stack + roof dormer accent
    const roofH = 1.95;
    const roofGeo = new THREE.ConeGeometry(
      Math.hypot(placement.width, placement.depth) * 0.56,
      roofH,
      4,
    );
    const roof = new THREE.Mesh(roofGeo, mats.corrugatedIron);
    roof.rotation.y = Math.PI / 4;
    roof.position.y = placement.height + roofH / 2 - 0.05;
    group.add(roof);

    const chimney = new THREE.Mesh(new THREE.BoxGeometry(0.48, 1.45, 0.48), mats.sewerBrick);
    chimney.position.set(placement.width * 0.24, placement.height + roofH * 0.58, 0);
    group.add(chimney);
  } else if (placement.archetype === 'town_shop') {
    // Stepped western/old-town false-front parapet + front cornice + awning
    const parapet = new THREE.Mesh(
      new THREE.BoxGeometry(placement.width + 0.16, 0.72, 0.28),
      mats.concreteTrim,
    );
    parapet.position.set(0, placement.height + 0.36, placement.depth / 2 - 0.14);
    group.add(parapet);
    const crown = new THREE.Mesh(
      new THREE.BoxGeometry(placement.width * 0.55, 0.45, 0.32),
      mats.concreteTrim,
    );
    crown.position.set(0, placement.height + 0.9, placement.depth / 2 - 0.14);
    group.add(crown);
    const awning = new THREE.Mesh(
      new THREE.BoxGeometry(placement.width * 0.88, 0.08, 0.95),
      mats.corrugatedIron,
    );
    awning.position.set(0, 2.7, placement.depth / 2 + 0.42);
    awning.rotation.x = 0.24;
    group.add(awning);
  } else if (placement.archetype === 'city_tower') {
    // Rooftop mechanical penthouse + antenna mast + red aviation beacon
    const penthouse = new THREE.Mesh(
      new THREE.BoxGeometry(placement.width * 0.52, 1.35, placement.depth * 0.52),
      mats.darkIron,
    );
    penthouse.position.y = placement.height + 0.68;
    group.add(penthouse);
    const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.08, 2.8, 6), mats.rustedIron);
    mast.position.set(placement.width * 0.22, placement.height + 1.4, 0);
    group.add(mast);
    const beaconMat = new THREE.MeshBasicMaterial({ color: 0xe64838 });
    extraMats.push(beaconMat);
    const beacon = new THREE.Mesh(new THREE.SphereGeometry(0.11, 8, 6), beaconMat);
    beacon.position.set(placement.width * 0.22, placement.height + 2.82, 0);
    group.add(beacon);
  } else {
    // Warehouse / rail depot clerestory roof monitor + exhaust stack
    const parapet = new THREE.Mesh(
      new THREE.BoxGeometry(placement.width + 0.18, 0.3, placement.depth + 0.18),
      mats.concreteTrim,
    );
    parapet.position.y = placement.height + 0.15;
    group.add(parapet);
    const monitor = new THREE.Mesh(
      new THREE.BoxGeometry(placement.width * 0.66, 0.85, placement.depth * 0.42),
      mats.corrugatedIron,
    );
    monitor.position.y = placement.height + 0.56;
    group.add(monitor);
  }

  // Dark / dimly lit silhouette windows facing the player (+Z in local building coords)
  const cols = Math.max(2, Math.floor(placement.width / 1.55));
  const rows = Math.max(1, Math.min(4, Math.floor((placement.height - 1.6) / 2.2)));
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const wx = -placement.width * 0.34 + (c / Math.max(1, cols - 1)) * (placement.width * 0.68);
      const wy = 2.0 + r * 2.15;
      if (wy > placement.height - 0.75) continue;
      const hash = (seed + r * 5 + c * 3) % 11;
      const winMat = hash === 0 ? warmDimWinMat : hash === 4 ? eerieWinMat : darkWinMat;
      const win = new THREE.Mesh(new THREE.PlaneGeometry(0.72, 1.04), winMat);
      win.position.set(wx, wy, placement.depth / 2 + 0.03);
      group.add(win);
    }
  }

  return group;
}

function buildWaterTowerMesh(
  mats: MaterialLibrary,
  x: number,
  z: number,
  scale = 1,
): THREE.Group {
  const g = new THREE.Group();
  g.name = 'static_landmark_water_tower';
  g.position.set(x, -0.05, z);
  g.scale.setScalar(scale);

  // 4 splayed steel trestle legs + cross-bracing
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.11, 6.2, 6), mats.rustedIron);
      leg.position.set(sx * 0.95, 3.1, sz * 0.95);
      leg.rotation.z = sx * 0.07;
      leg.rotation.x = -sz * 0.07;
      g.add(leg);
    }
  }
  for (const hy of [2.2, 4.4, 6.1]) {
    const ring = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.1, 2.1), mats.darkIron);
    ring.position.y = hy;
    g.add(ring);
  }
  const riser = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.22, 6.2, 8), mats.rustedIron);
  riser.position.y = 3.1;
  g.add(riser);

  // Wooden banded cylindrical tank + conical sheet-metal roof
  const tank = new THREE.Mesh(new THREE.CylinderGeometry(1.38, 1.38, 2.65, 14), mats.darkWood);
  tank.position.y = 7.45;
  g.add(tank);
  for (const by of [6.5, 7.2, 7.9, 8.5]) {
    const hoop = new THREE.Mesh(new THREE.TorusGeometry(1.4, 0.03, 6, 16), mats.darkIron);
    hoop.rotation.x = Math.PI / 2;
    hoop.position.y = by;
    g.add(hoop);
  }
  const roof = new THREE.Mesh(new THREE.ConeGeometry(1.62, 1.15, 14), mats.corrugatedIron);
  roof.position.y = 9.35;
  g.add(roof);
  return g;
}

/**
 * Creates iconic chapter-tailored exterior landmarks outside playable bounds.
 */
function createExteriorLandmarkMesh(
  lm: ExteriorLandmarkPlacement,
  mats: MaterialLibrary,
  extraMats: THREE.Material[],
): THREE.Group {
  if (lm.kind === 'water_tower') {
    return buildWaterTowerMesh(mats, lm.x, lm.z, lm.scale);
  }

  const g = new THREE.Group();
  g.name = `static_landmark_${lm.kind}`;
  g.position.set(lm.x, -0.05, lm.z);
  g.rotation.y = lm.rotY;
  g.scale.setScalar(lm.scale);

  if (lm.kind === 'rusted_car') {
    // Abandoned 1970s rusted sedan hulk (realistic ~4.3m x 1.75m x 1.4m)
    const lowerBody = new THREE.Mesh(createBeveledPanel(4.25, 0.62, 1.72, 0.08, 0.03), mats.containerRust);
    lowerBody.position.y = 0.56;
    g.add(lowerBody);
    const cabin = new THREE.Mesh(createBeveledPanel(2.05, 0.56, 1.5, 0.08, 0.03), mats.containerRust);
    cabin.position.set(-0.22, 1.08, 0);
    g.add(cabin);
    const glassMat = new THREE.MeshStandardMaterial({ color: 0x0d141c, roughness: 0.25, metalness: 0.4 });
    extraMats.push(glassMat);
    const windshields = new THREE.Mesh(new THREE.BoxGeometry(2.08, 0.42, 1.4), glassMat);
    windshields.position.set(-0.22, 1.06, 0);
    g.add(windshields);
    // Front & rear bumpers + 4 rubber wheels
    for (const bx of [-2.16, 2.16]) {
      const bumper = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.16, 1.76), mats.darkIron);
      bumper.position.set(bx, 0.38, 0);
      g.add(bumper);
    }
    for (const wx of [-1.32, 1.32]) {
      for (const wz of [-0.84, 0.84]) {
        const wheel = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.22, 12), mats.agedRubber);
        wheel.rotation.x = Math.PI / 2;
        wheel.position.set(wx, 0.32, wz);
        g.add(wheel);
      }
    }
    return g;
  }

  if (lm.kind === 'clock_steeple') {
    const tower = new THREE.Mesh(new THREE.BoxGeometry(3.2, 10.5, 3.2), mats.blockWall);
    tower.position.y = 5.25;
    g.add(tower);
    const belfry = new THREE.Mesh(new THREE.BoxGeometry(2.6, 2.2, 2.6), mats.concreteTrim);
    belfry.position.y = 11.4;
    g.add(belfry);
    const spire = new THREE.Mesh(new THREE.ConeGeometry(1.95, 5.2, 4), mats.corrugatedIron);
    spire.rotation.y = Math.PI / 4;
    spire.position.y = 15.1;
    g.add(spire);
    const dialMat = new THREE.MeshBasicMaterial({ color: 0x9aa6a8 });
    extraMats.push(dialMat);
    for (const dir of [
      [0, 0, 1.63, 0],
      [0, 0, -1.63, Math.PI],
      [1.63, 0, 0, Math.PI / 2],
      [-1.63, 0, 0, -Math.PI / 2],
    ] as [number, number, number, number][]) {
      const dial = new THREE.Mesh(new THREE.CircleGeometry(0.88, 16), dialMat);
      dial.position.set(dir[0], 9.0, dir[2]);
      dial.rotation.y = dir[3];
      g.add(dial);
    }
    return g;
  }

  if (lm.kind === 'radio_mast') {
    const h = 15.5;
    const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.38, h, 4), mats.rustedIron);
    mast.position.y = h / 2;
    g.add(mast);
    for (const dy of [8.5, 11.8]) {
      const dish = new THREE.Mesh(new THREE.CylinderGeometry(0.52, 0.14, 0.25, 12), mats.concreteTrim);
      dish.rotation.x = Math.PI / 2;
      dish.position.set(0.35, dy, 0.28);
      g.add(dish);
    }
    const beaconMat = new THREE.MeshBasicMaterial({ color: 0xf04838 });
    extraMats.push(beaconMat);
    const beacon = new THREE.Mesh(new THREE.SphereGeometry(0.18, 8, 6), beaconMat);
    beacon.position.y = h + 0.15;
    g.add(beacon);
    return g;
  }

  if (lm.kind === 'gantry_crane') {
    // Towering harbor container gantry crane with angled jib boom & red warning beacon
    for (const lx of [-2.4, 2.4]) {
      for (const lz of [-1.2, 1.2]) {
        const leg = new THREE.Mesh(new THREE.BoxGeometry(0.38, 12.2, 0.38), mats.containerRust);
        leg.position.set(lx, 6.1, lz);
        g.add(leg);
      }
    }
    const crossBeam = new THREE.Mesh(new THREE.BoxGeometry(5.6, 0.65, 2.8), mats.safetyYellow);
    crossBeam.position.y = 9.4;
    g.add(crossBeam);
    const boom = new THREE.Mesh(new THREE.BoxGeometry(13.5, 0.62, 1.15), mats.safetyYellow);
    boom.position.set(2.2, 11.8, 0);
    boom.rotation.z = 0.08;
    g.add(boom);
    const cab = new THREE.Mesh(new THREE.BoxGeometry(1.4, 1.35, 1.5), mats.darkIron);
    cab.position.set(1.2, 10.6, 0);
    g.add(cab);
    const beaconMat = new THREE.MeshBasicMaterial({ color: 0xf04838 });
    extraMats.push(beaconMat);
    const beacon = new THREE.Mesh(new THREE.SphereGeometry(0.2, 8, 6), beaconMat);
    beacon.position.set(8.6, 12.6, 0);
    g.add(beacon);
    return g;
  }

  if (lm.kind === 'cargo_ship') {
    // Moored ocean cargo freighter silhouette floating in dark harbor water
    const hull = new THREE.Mesh(new THREE.BoxGeometry(14.5, 3.2, 4.2), mats.darkIron);
    hull.position.y = 1.4;
    g.add(hull);
    const bridge = new THREE.Mesh(new THREE.BoxGeometry(3.4, 4.2, 3.4), mats.concreteTrim);
    bridge.position.set(-4.2, 4.8, 0);
    g.add(bridge);
    const funnel = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.72, 2.6, 10), mats.redIron);
    funnel.position.set(-4.6, 7.6, 0);
    g.add(funnel);
    // Stacked containers on freighter deck
    for (let i = 0; i < 3; i++) {
      const box = new THREE.Mesh(
        new THREE.BoxGeometry(2.6, 1.5, 2.8),
        i % 2 === 0 ? mats.containerBlue : mats.containerRust,
      );
      box.position.set(0.5 + i * 2.8, 3.65, 0);
      g.add(box);
    }
    const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.12, 4.2, 6), mats.rustedIron);
    mast.position.set(5.4, 4.8, 0);
    g.add(mast);
    const navMat = new THREE.MeshBasicMaterial({ color: 0xffe4a0 });
    extraMats.push(navMat);
    const navLight = new THREE.Mesh(new THREE.SphereGeometry(0.16, 8, 6), navMat);
    navLight.position.set(5.4, 6.9, 0);
    g.add(navLight);
    return g;
  }

  if (lm.kind === 'lighthouse') {
    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.85, 1.45, 11.5, 12), mats.concreteTrim);
    shaft.position.y = 5.75;
    g.add(shaft);
    const gallery = new THREE.Mesh(new THREE.CylinderGeometry(1.18, 1.05, 0.35, 12), mats.darkIron);
    gallery.position.y = 11.6;
    g.add(gallery);
    const lanternMat = new THREE.MeshBasicMaterial({ color: 0xfff0b8 });
    extraMats.push(lanternMat);
    const lantern = new THREE.Mesh(new THREE.CylinderGeometry(0.7, 0.7, 1.25, 12), lanternMat);
    lantern.position.y = 12.4;
    g.add(lantern);
    const cap = new THREE.Mesh(new THREE.ConeGeometry(0.95, 0.95, 12), mats.redIron);
    cap.position.y = 13.45;
    g.add(cap);
    return g;
  }

  // rail_signal_gantry
  for (const sx of [-2.2, 2.2]) {
    const col = new THREE.Mesh(new THREE.BoxGeometry(0.24, 5.8, 0.24), mats.rustedIron);
    col.position.set(sx, 2.9, 0);
    g.add(col);
  }
  const bridge = new THREE.Mesh(new THREE.BoxGeometry(5.0, 0.42, 0.48), mats.rustedIron);
  bridge.position.y = 5.65;
  g.add(bridge);
  const redMat = new THREE.MeshBasicMaterial({ color: 0xe84838 });
  const greenMat = new THREE.MeshBasicMaterial({ color: 0x52c878 });
  extraMats.push(redMat, greenMat);
  for (const [sx, mat] of [
    [-0.95, redMat],
    [0.95, greenMat],
  ] as [number, THREE.Material][]) {
    const hood = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.65, 0.26), mats.darkIron);
    hood.position.set(sx, 5.1, 0.24);
    g.add(hood);
    const lamp = new THREE.Mesh(new THREE.SphereGeometry(0.095, 8, 6), mat);
    lamp.position.set(sx, 5.18, 0.38);
    g.add(lamp);
  }
  return g;
}

/**
 * Cast-iron vintage fire hydrant (0.76m tall) for Ghost Town sidewalks.
 */
function createFireHydrant(mats: MaterialLibrary): THREE.Group {
  const g = new THREE.Group();
  g.name = 'static_fire_hydrant';
  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.14, 0.12, 10), mats.redIron);
  base.position.y = 0.06;
  g.add(base);
  const barrel = new THREE.Mesh(new THREE.CylinderGeometry(0.088, 0.096, 0.48, 10), mats.redIron);
  barrel.position.y = 0.36;
  g.add(barrel);
  const dome = new THREE.Mesh(new THREE.SphereGeometry(0.095, 10, 8), mats.redIron);
  dome.position.y = 0.62;
  g.add(dome);
  const nut = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 0.06, 6), mats.agedBrass);
  nut.position.y = 0.72;
  g.add(nut);
  for (const side of [-1, 1]) {
    const nozzle = new THREE.Mesh(new THREE.CylinderGeometry(0.038, 0.042, 0.09, 8), mats.agedBrass);
    nozzle.rotation.z = Math.PI / 2;
    nozzle.position.set(side * 0.11, 0.46, 0);
    g.add(nozzle);
  }
  return g;
}

/**
 * Vintage street metal mailbox / postbox (1.18m tall) for Ghost Town streets.
 */
function createStreetMailbox(mats: MaterialLibrary): THREE.Group {
  const g = new THREE.Group();
  g.name = 'static_street_mailbox';
  const post = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.052, 0.72, 8), mats.darkIron);
  post.position.y = 0.36;
  g.add(post);
  const box = new THREE.Mesh(createBeveledPanel(0.32, 0.48, 0.28, 0.03, 0.008), mats.containerBlue);
  box.position.y = 0.94;
  g.add(box);
  const hood = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.32, 10, 1, false, 0, Math.PI), mats.containerBlue);
  hood.rotation.z = Math.PI / 2;
  hood.position.y = 1.18;
  g.add(hood);
  const slot = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.035, 0.04), mats.darkIron);
  slot.position.set(0, 1.06, 0.145);
  g.add(slot);
  return g;
}

/**
 * Builds outdoor sky dome, horizon ridge, outer ground/harbor water apron, distant multi-layered
 * skyline silhouettes, and chapter-specific exterior landmarks.
 */
export function buildOutdoorEnvironmentDetails(
  spec: CampaignRoomSpec,
  perimeter: Record<WallSide, OutdoorSidePlan>,
  silhouettes: DistantSilhouettePlacement[],
  mats: MaterialLibrary,
  extraMats: THREE.Material[],
  _isSoftwareGl: boolean,
  seed: number,
): OutdoorEnvironmentRig {
  const [W, D] = spec.dimensions;
  const exteriorWorldGroup = new THREE.Group();
  exteriorWorldGroup.name = 'static_outdoor_exterior_world';
  const volCones: VolumetricConeRig[] = [];
  const shadowLights: THREE.Light[] = [];

  // 1. Night Sky Dome with Moon, Stars & Drifting Clouds (hidden when mounted as neighbor)
  const skyDome = createNightSkyDome(extraMats, spec.theme);
  exteriorWorldGroup.add(skyDome);

  // 2. Distant dark nocturnal mountain / treeline horizon ring (prevents flat horizon void!)
  const horizonRidge = createHorizonRidgeRing(
    extraMats,
    40,
    spec.theme === 'precinct' ? 8.5 : 6.4,
    seed,
  );
  exteriorWorldGroup.add(horizonRidge);

  // 3. Recessed outer ground / moonlit harbor sea apron
  let seaPlane: THREE.Mesh | null = null;
  if (spec.theme === 'dock') {
    const seaMat = new THREE.MeshStandardMaterial({
      color: 0x0a1724,
      roughness: 0.22,
      metalness: 0.52,
    });
    extraMats.push(seaMat);
    seaPlane = new THREE.Mesh(new THREE.PlaneGeometry(W + 58, D + 58), seaMat);
    seaPlane.rotation.x = -Math.PI / 2;
    seaPlane.position.y = -0.32;
    seaPlane.name = 'static_harbor_sea_plane';
    exteriorWorldGroup.add(seaPlane);

    // Concrete quay skirt immediately bordering pier/yard before dropping to dark harbor water
    const quaySkirt = new THREE.Mesh(new THREE.BoxGeometry(W + 3.6, 0.35, D + 3.6), mats.yardConcrete);
    quaySkirt.position.y = -0.22;
    exteriorWorldGroup.add(quaySkirt);
  } else {
    const outerApronMat = spec.theme === 'town' ? mats.asphalt : mats.yardConcrete;
    const outerApron = new THREE.Mesh(new THREE.PlaneGeometry(W + 54, D + 54), outerApronMat);
    outerApron.rotation.x = -Math.PI / 2;
    outerApron.position.y = -0.075;
    outerApron.name = 'static_outdoor_horizon_apron';
    exteriorWorldGroup.add(outerApron);
  }

  // 4. Multi-layered Distant Ghost-Town / City / Harbor / Railway Silhouettes
  silhouettes.forEach((s, idx) => {
    const bldg = createDistantTownBuilding(mats, extraMats, s, seed + idx * 17);
    exteriorWorldGroup.add(bldg);
  });

  // 5. Chapter-tailored iconic exterior landmarks (cars, water tower, cranes, freighter, lighthouse, radio masts)
  const landmarks = computeExteriorLandmarks(spec, perimeter);
  for (const lm of landmarks) {
    exteriorWorldGroup.add(createExteriorLandmarkMesh(lm, mats, extraMats));
  }

  // 6. Gnarled barren trees beyond perimeter fences in town & railway outdoor areas
  if (spec.theme === 'town' || spec.theme === 'train') {
    const treeSpots: Array<[number, number]> = [];
    if (!perimeter.east.hasDoorway) treeSpots.push([W / 2 + 2.8, -D * 0.26], [W / 2 + 3.5, D * 0.28]);
    if (!perimeter.west.hasDoorway) treeSpots.push([-W / 2 - 2.8, -D * 0.22], [-W / 2 - 3.6, D * 0.24]);
    if (!perimeter.north.hasDoorway) treeSpots.push([-W * 0.32, -D / 2 - 3.0], [W * 0.34, -D / 2 - 3.4]);
    if (!perimeter.south.hasDoorway) treeSpots.push([W * 0.28, D / 2 + 2.9]);
    if (treeSpots.length === 0) {
      treeSpots.push([W / 2 + 3.1, -D / 2 - 2.8], [-W / 2 - 3.1, -D / 2 - 2.8]);
    }
    treeSpots.forEach(([tx, tz], idx) => {
      const tree = createDeadTownTree(mats, seed + idx * 13);
      tree.position.set(tx, -0.05, tz);
      exteriorWorldGroup.add(tree);
    });
  }

  // 7. Continuous railway tracks + sleepers extending into the night fog for L5 outdoor train/bridge/platform scenes
  if (spec.theme === 'train') {
    for (const flank of [-1, 1]) {
      if ((flank < 0 && perimeter.west.hasDoorway) || (flank > 0 && perimeter.east.hasDoorway)) {
        continue;
      }
      const trackGroup = new THREE.Group();
      trackGroup.position.set(flank * (W / 2 + 2.4), -0.05, 0);
      for (const rx of [-0.72, 0.72]) {
        const rail = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.12, D + 26), mats.rustedIron);
        rail.position.set(rx, 0.06, 0);
        trackGroup.add(rail);
      }
      for (let sz = -D / 2 - 12; sz <= D / 2 + 12; sz += 0.85) {
        const sleeper = new THREE.Mesh(new THREE.BoxGeometry(2.15, 0.08, 0.18), mats.darkWood);
        sleeper.position.set(0, 0.02, sz);
        trackGroup.add(sleeper);
      }
      exteriorWorldGroup.add(trackGroup);
    }
  }

  // 8. Drifting low-altitude exterior nocturnal mist ribbons outside playable perimeter
  const atmoProfile = resolveAtmosphereProfile(spec.theme, true);
  const mistRingGroup = new THREE.Group();
  mistRingGroup.name = 'static_exterior_mist_ribbons';
  if (atmoProfile.exteriorMist) {
    const mistCanvas = document.createElement('canvas');
    mistCanvas.width = 256;
    mistCanvas.height = 128;
    const mctx = mistCanvas.getContext('2d');
    if (mctx) {
      const grad = mctx.createRadialGradient(128, 72, 8, 128, 72, 120);
      grad.addColorStop(0, 'rgba(170, 198, 224, 0.34)');
      grad.addColorStop(0.55, 'rgba(128, 158, 188, 0.14)');
      grad.addColorStop(1, 'rgba(24, 38, 56, 0)');
      mctx.fillStyle = grad;
      mctx.fillRect(0, 0, 256, 128);
    }
    const mistTex = new THREE.CanvasTexture(mistCanvas);
    mistTex.colorSpace = THREE.SRGBColorSpace;
    const mistMat = new THREE.MeshBasicMaterial({
      map: mistTex,
      transparent: true,
      opacity: spec.theme === 'dock' ? 0.44 : 0.36,
      depthWrite: false,
      side: THREE.DoubleSide,
      fog: true,
    });
    extraMats.push(mistMat);

    const mistRadius = Math.max(W, D) * 0.5 + 6.5;
    const ribbonCount = 8;
    for (let i = 0; i < ribbonCount; i++) {
      const ang = (i / ribbonCount) * Math.PI * 2 + (seed % 7) * 0.25;
      const ribbon = new THREE.Mesh(new THREE.PlaneGeometry(11.5, 2.8), mistMat);
      ribbon.position.set(
        Math.cos(ang) * mistRadius,
        1.15 + (i % 3) * 0.28,
        Math.sin(ang) * mistRadius,
      );
      ribbon.lookAt(0, 1.2, 0);
      mistRingGroup.add(ribbon);
    }
    exteriorWorldGroup.add(mistRingGroup);
  }

  // 9. Distant sweeping harbor lighthouse beam across the foggy night sky (L6 Docks)
  let lighthouseBeamPivot: THREE.Group | null = null;
  if (atmoProfile.lighthouseSweep) {
    lighthouseBeamPivot = new THREE.Group();
    lighthouseBeamPivot.name = 'static_harbor_lighthouse_beam';
    lighthouseBeamPivot.position.set(W * 0.5 + 17.5, 11.2, -D * 0.5 - 15.5);

    const beamMat = new THREE.MeshBasicMaterial({
      color: 0xffe4a8,
      transparent: true,
      opacity: 0.11,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide,
      fog: false,
    });
    extraMats.push(beamMat);

    const beamGeo = new THREE.ConeGeometry(4.2, 34, 16, 1, true);
    beamGeo.translate(0, -17, 0);
    beamGeo.rotateX(Math.PI / 2);
    const beamMesh = new THREE.Mesh(beamGeo, beamMat);
    beamMesh.rotation.x = 0.08;
    lighthouseBeamPivot.add(beamMesh);

    const beaconMat = new THREE.MeshBasicMaterial({ color: 0xfff3cf, fog: false });
    extraMats.push(beaconMat);
    const beaconBulb = new THREE.Mesh(new THREE.SphereGeometry(0.45, 10, 10), beaconMat);
    lighthouseBeamPivot.add(beaconBulb);

    exteriorWorldGroup.add(lighthouseBeamPivot);
  }

  const updateOutdoor = (dt: number, elapsed: number) => {
    if (!exteriorWorldGroup.visible) return;
    skyDome.rotation.y += dt * 0.0038;
    if (atmoProfile.exteriorMist) {
      mistRingGroup.rotation.y = Math.sin(elapsed * 0.09 + seed) * 0.18 + elapsed * 0.012;
    }
    if (seaPlane) {
      seaPlane.position.y = -0.32 + Math.sin(elapsed * 1.15) * 0.025;
    }
    if (lighthouseBeamPivot) {
      lighthouseBeamPivot.rotation.y = computeLighthouseSweepYaw(elapsed, false) + seed * 0.1;
    }
  };

  return { exteriorWorldGroup, volCones, shadowLights, updateOutdoor };
}

/**
 * Adds grounded playable-zone streetscape details (sidewalk curbs, road markings, streetlamps,
 * utility poles/wires, hydrants, mailboxes, rooftop HVAC units, bridge steel trusses, harbor bollards)
 * strictly clear of all doorway lanes.
 */
export function populateOutdoorStreetscape(
  spec: CampaignRoomSpec,
  group: THREE.Group,
  exteriorWorldGroup: THREE.Group,
  mats: MaterialLibrary,
  extraMats: THREE.Material[],
  volCones: VolumetricConeRig[],
  shadowLights: THREE.Light[],
  lampColor: number,
  volColor: number,
  isSoftwareGl: boolean,
): void {
  const [W, D] = spec.dimensions;

  // 1. Open-air moonlight HemisphereLight + cool silver DirectionalLight
  const hemi = new THREE.HemisphereLight(
    spec.theme === 'town' ? 0x567094 : 0x4b6685,
    0x1d1a16,
    0.74,
  );
  group.add(hemi);

  const moonLight = new THREE.DirectionalLight(0xaec8ec, 0.56);
  moonLight.position.set(-10, 18, -8);
  group.add(moonLight);

  // 2. Primary Cast-Iron Streetlamp Post (realistic 4.55m lantern height)
  const lampRig = createStreetLampPost(mats, extraMats, lampColor, volColor, isSoftwareGl);
  const lampX = -W / 2 + (W <= 3.6 ? 0.34 : 0.72);
  const lampZ = -D * 0.22;
  lampRig.group.position.set(lampX, 0, lampZ);
  group.add(lampRig.group);
  volCones.push(lampRig.volCone);
  shadowLights.push(lampRig.light);

  // Secondary ambient streetlamp glow on wider plazas/streets/piers
  if (W >= 6.0 && D >= 5.5) {
    const lamp2 = createStreetLampPost(mats, extraMats, lampColor, volColor, true);
    lamp2.group.position.set(W / 2 - 0.72, 0, D * 0.24);
    lamp2.group.rotation.y = Math.PI;
    lamp2.light.intensity = 17.0;
    group.add(lamp2.group);
    volCones.push(lamp2.volCone);
  }

  // 3. Full-scale 7.2m wooden utility poles & sagging overhead power lines crisscrossing open sky
  if (spec.theme === 'town' || spec.theme === 'train') {
    const poles = createUtilityPolesAndLines(mats, W, D);
    group.add(poles);
  }

  // 4. Theme-specific grounded outdoor streetscape details
  if (spec.theme === 'town') {
    if (spec.id === 'room_20_street') {
      // Faded dashed road centerline along N-S main street
      for (let z = -D / 2 + 1.0; z <= D / 2 - 1.0; z += 1.6) {
        const dash = new THREE.Mesh(new THREE.PlaneGeometry(0.14, 0.82), mats.safetyYellow);
        dash.rotation.x = -Math.PI / 2;
        dash.position.set(0, 0.008, z);
        group.add(dash);
      }
      // Low sidewalk curb edge strips along West storefront & East alley edge (split around doorways!)
      for (const side of [-1, 1]) {
        for (const [z0, z1] of [
          [-D / 2 + 0.2, -0.75],
          [0.75, D / 2 - 0.2],
        ]) {
          const curb = new THREE.Mesh(
            new THREE.BoxGeometry(0.24, 0.075, z1 - z0),
            mats.concreteTrim,
          );
          curb.position.set(side * (W / 2 - 0.92), 0.038, (z0 + z1) * 0.5);
          group.add(curb);
        }
      }
      // Roadside cast-iron fire hydrant, street mailbox & storm drain grate along West curb
      const hydrant = createFireHydrant(mats);
      hydrant.position.set(-W / 2 + 1.12, 0, D / 2 - 1.35);
      group.add(hydrant);

      const mailbox = createStreetMailbox(mats);
      mailbox.position.set(-W / 2 + 1.08, 0, -D / 2 + 1.45);
      mailbox.rotation.y = Math.PI / 2;
      group.add(mailbox);

      const drainGrate = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.014, 0.62), mats.darkIron);
      drainGrate.position.set(W / 2 - 1.24, 0.007, -D / 2 + 1.6);
      group.add(drainGrate);
    }

    if (spec.id === 'room_25_townhall') {
      // Open-air Town Hall Square weathered wooden-roofed municipal bulletin pavilion
      const kiosk = new THREE.Group();
      kiosk.position.set(-W / 2 + 1.35, 0, -D / 2 + 1.25);
      kiosk.name = 'static_townhall_bulletin_pavilion';
      for (const px of [-0.62, 0.62]) {
        const post = new THREE.Mesh(new THREE.BoxGeometry(0.1, 2.25, 0.1), mats.darkWood);
        post.position.set(px, 1.125, 0);
        kiosk.add(post);
      }
      const board = new THREE.Mesh(
        createBeveledPanel(1.22, 0.92, 0.08, 0.015, 0.008),
        mats.agedWood,
      );
      board.position.set(0, 1.48, 0);
      kiosk.add(board);
      const notice = new THREE.Mesh(new THREE.PlaneGeometry(0.92, 0.64), mats.oldPaper);
      notice.position.set(0, 1.48, 0.048);
      kiosk.add(notice);
      const roof = new THREE.Mesh(new THREE.BoxGeometry(1.62, 0.08, 0.72), mats.corrugatedIron);
      roof.position.set(0, 2.32, 0);
      roof.rotation.x = 0.22;
      kiosk.add(roof);
      group.add(kiosk);

      // Street mailbox beside square edge
      const sqMailbox = createStreetMailbox(mats);
      sqMailbox.position.set(W / 2 - 0.56, 0, D / 2 - 0.92);
      sqMailbox.rotation.y = -Math.PI / 2;
      group.add(sqMailbox);
    }

    if (spec.id === 'room_28_station') {
      // Partial cantilevered railway platform canopy along West edge (65%+ of sky remains wide open!)
      const canopy = new THREE.Group();
      canopy.name = 'static_station_platform_canopy';
      const canopyW = 2.05;
      const canopyD = D - 1.1;
      const roof = new THREE.Mesh(
        new THREE.BoxGeometry(canopyW, 0.09, canopyD),
        mats.corrugatedIron,
      );
      roof.position.set(-W / 2 + canopyW / 2 + 0.1, 3.05, 0);
      roof.rotation.z = -0.1;
      canopy.add(roof);

      for (const pz of [-canopyD * 0.42, canopyD * 0.42]) {
        const col = new THREE.Mesh(new THREE.BoxGeometry(0.12, 3.0, 0.12), mats.rustedIron);
        col.position.set(-W / 2 + canopyW - 0.12, 1.5, pz);
        canopy.add(col);
      }
      // Yellow railway platform edge safety stripe along East side
      const safetyLine = new THREE.Mesh(new THREE.PlaneGeometry(0.18, D - 0.8), mats.safetyYellow);
      safetyLine.rotation.x = -Math.PI / 2;
      safetyLine.position.set(W / 2 - 0.55, 0.008, 0);
      canopy.add(safetyLine);
      group.add(canopy);

      // Rusted steel train tracks & wooden sleepers stretching outside East fence under the moon!
      const trackGroup = new THREE.Group();
      trackGroup.position.set(W / 2 + 2.1, -0.04, 0);
      for (const rx of [-0.72, 0.72]) {
        const rail = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.12, D + 20), mats.rustedIron);
        rail.position.set(rx, 0.06, 0);
        trackGroup.add(rail);
      }
      for (let sz = -D / 2 - 9; sz <= D / 2 + 9; sz += 0.78) {
        const sleeper = new THREE.Mesh(new THREE.BoxGeometry(2.15, 0.08, 0.18), mats.darkWood);
        sleeper.position.set(0, 0.02, sz);
        trackGroup.add(sleeper);
      }
      exteriorWorldGroup.add(trackGroup);
    }

    // Overgrown weeds sprouting along cracked asphalt edges & corners
    const weedSpots: [number, number][] = [
      [-W / 2 + 0.35, -D / 2 + 0.38],
      [W / 2 - 0.38, -D / 2 + 0.42],
      [-W / 2 + 0.4, D / 2 - 0.38],
      [W / 2 - 0.4, D / 2 - 0.42],
      [-W / 2 + 0.42, 0.25],
      [W / 2 - 0.42, -0.35],
    ];
    group.add(createYardWeeds(mats, weedSpots));
  } else if (spec.theme === 'precinct') {
    // Rooftop HVAC chiller box, exhaust duct stacks & perimeter red warning mast
    const hvac = new THREE.Group();
    hvac.name = 'static_rooftop_hvac';
    hvac.position.set(-W / 2 + 1.05, 0, -D / 2 + 0.92);
    const unit = new THREE.Mesh(createBeveledPanel(1.38, 1.02, 0.92, 0.02, 0.008), mats.cabinetIron);
    unit.position.y = 0.51;
    unit.castShadow = true;
    hvac.add(unit);
    const fanRing = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.028, 8, 18), mats.darkIron);
    fanRing.rotation.x = Math.PI / 2;
    fanRing.position.y = 1.03;
    hvac.add(fanRing);
    const duct = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.36, 0.95), mats.corrugatedIron);
    duct.position.set(0.88, 0.36, -0.15);
    hvac.add(duct);
    group.add(hvac);
  } else if (spec.theme === 'train' && spec.id === 'room_46_tail') {
    // Riveted steel railway gantry / bridge overhead truss girders framing the open rail deck!
    for (const side of [-1, 1]) {
      const gx = side * (W / 2 - 0.14);
      const topChord = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.2, D), mats.rustedIron);
      topChord.position.set(gx, 3.65, 0);
      group.add(topChord);
      for (let z = -D / 2 + 0.4; z <= D / 2 - 0.4; z += 1.6) {
        const post = new THREE.Mesh(new THREE.BoxGeometry(0.16, 3.65, 0.16), mats.rustedIron);
        post.position.set(gx, 1.825, z);
        group.add(post);
      }
    }
    const crossStrut = new THREE.Mesh(new THREE.BoxGeometry(W - 0.2, 0.16, 0.18), mats.darkIron);
    crossStrut.position.set(0, 3.65, 0);
    group.add(crossStrut);
  } else if (spec.theme === 'dock') {
    // Harbor quay edge yellow safety stripe & cast-iron mooring bollards with coiled hemp hawsers
    const edgeStripe = new THREE.Mesh(new THREE.PlaneGeometry(0.2, D - 0.9), mats.safetyYellow);
    edgeStripe.rotation.x = -Math.PI / 2;
    edgeStripe.position.set(W / 2 - 0.42, 0.008, 0);
    group.add(edgeStripe);

    for (const bz of [-D * 0.32, D * 0.32]) {
      const bollard = new THREE.Group();
      bollard.position.set(W / 2 - 0.52, 0, bz);
      const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.17, 0.52, 10), mats.darkIron);
      stem.position.y = 0.26;
      bollard.add(stem);
      const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.14, 0.1, 10), mats.darkIron);
      cap.position.y = 0.54;
      bollard.add(cap);
      const rope = new THREE.Mesh(new THREE.TorusGeometry(0.21, 0.042, 8, 14), mats.strawMat);
      rope.rotation.x = Math.PI / 2;
      rope.position.y = 0.12;
      bollard.add(rope);
      group.add(bollard);
    }
  }
}
