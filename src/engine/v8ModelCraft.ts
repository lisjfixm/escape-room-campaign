import * as THREE from 'three';
import { RoomBounds } from '../game/collision';
import { RoomId } from '../game/types';
import { MaterialLibrary } from './materials';
import { createBeveledPanel } from './propKit';
import { ensureLightmapUV2 } from './modular3dKit';

export interface FlashlightViewmodelRig {
  root: THREE.Group;
  lensMat: THREE.MeshStandardMaterial;
  haloMesh: THREE.Mesh;
  haloMat: THREE.MeshBasicMaterial;
  setBeamMode: (mode: 'warm' | 'uv') => void;
  dispose: () => void;
}

/**
 * First-person 3D vintage 1984 knurled-steel & brass handheld flashlight viewmodel
 * mounted to the lower-right camera frame.
 */
export function createHandheldFlashlightViewmodel(mats: MaterialLibrary): FlashlightViewmodelRig {
  const root = new THREE.Group();
  root.name = 'viewmodel_vintage_flashlight';
  const localGeos: THREE.BufferGeometry[] = [];
  const localMats: THREE.Material[] = [];

  const trackGeo = <T extends THREE.BufferGeometry>(g: T): T => {
    localGeos.push(g);
    return g;
  };

  // Knurled main cylindrical barrel
  const barrel = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.022, 0.021, 0.21, 36)),
    mats.darkIron,
  );
  barrel.rotation.x = Math.PI / 2;
  barrel.position.set(0, 0, -0.02);
  root.add(barrel);

  // Tactile machined grip rings along barrel
  for (let i = 0; i < 6; i++) {
    const ring = new THREE.Mesh(
      trackGeo(new THREE.TorusGeometry(0.0225, 0.0022, 20, 56)),
      mats.brushedSteel,
    );
    ring.position.set(0, 0, 0.04 - i * 0.018);
    root.add(ring);
  }

  // Brass tail cap + lanyard D-ring
  const tailCap = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.023, 0.022, 0.026, 36)),
    mats.agedBrass,
  );
  tailCap.rotation.x = Math.PI / 2;
  tailCap.position.set(0, 0, 0.095);
  root.add(tailCap);

  // Brass slide switch housing on top of barrel
  const switchPlate = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.012, 0.009, 0.036)),
    mats.agedBrass,
  );
  switchPlate.position.set(0, 0.023, -0.04);
  root.add(switchPlate);

  const switchThumb = new THREE.Mesh(
    trackGeo(new THREE.BoxGeometry(0.009, 0.008, 0.013)),
    mats.redIron,
  );
  switchThumb.position.set(0, 0.029, -0.045);
  root.add(switchThumb);

  // Flared brass reflector bezel head
  const headCone = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.036, 0.023, 0.052, 36)),
    mats.agedBrass,
  );
  headCone.rotation.x = Math.PI / 2;
  headCone.position.set(0, 0, -0.142);
  root.add(headCone);

  const bezelLip = new THREE.Mesh(
    trackGeo(new THREE.TorusGeometry(0.036, 0.0045, 20, 56)),
    mats.brushedSteel,
  );
  bezelLip.position.set(0, 0, -0.168);
  root.add(bezelLip);

  // Glowing optical bulb lens
  const lensMat = new THREE.MeshStandardMaterial({
    color: 0xffe9bc,
    emissive: new THREE.Color(0xffd27a),
    emissiveIntensity: 0,
    roughness: 0.14,
    metalness: 0.1,
  });
  localMats.push(lensMat);
  const lens = new THREE.Mesh(
    trackGeo(new THREE.CylinderGeometry(0.032, 0.032, 0.006, 36)),
    lensMat,
  );
  lens.rotation.x = Math.PI / 2;
  lens.position.set(0, 0, -0.165);
  root.add(lens);

  // Subtle additive lens halo when illuminated
  const haloMat = new THREE.MeshBasicMaterial({
    color: 0xffe4a6,
    transparent: true,
    opacity: 0,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  localMats.push(haloMat);
  const haloMesh = new THREE.Mesh(trackGeo(new THREE.CircleGeometry(0.052, 16)), haloMat);
  haloMesh.position.set(0, 0, -0.172);
  root.add(haloMesh);

  ensureLightmapUV2(root);

  const setBeamMode = (mode: 'warm' | 'uv') => {
    if (mode === 'uv') {
      lensMat.color.setHex(0xd7c2ff);
      lensMat.emissive.setHex(0x8e5cff);
      haloMat.color.setHex(0x9a6dff);
      switchThumb.position.z = -0.056;
    } else {
      lensMat.color.setHex(0xffe9bc);
      lensMat.emissive.setHex(0xffd27a);
      haloMat.color.setHex(0xffe4a6);
      switchThumb.position.z = -0.045;
    }
  };

  return {
    root,
    lensMat,
    haloMesh,
    haloMat,
    setBeamMode,
    dispose: () => {
      localGeos.forEach((g) => g.dispose());
      localMats.forEach((m) => m.dispose());
    },
  };
}

/**
 * L1 Prison signature 3D model: 8-fin cast-iron steam radiator with tie rods & brass inlet valve.
 */
export function createCastIronRadiator(mats: MaterialLibrary): THREE.Group {
  const g = new THREE.Group();
  g.name = 'v8_cast_iron_radiator';

  const finCount = 8;
  const span = 0.72;
  const step = span / (finCount - 1);

  for (let i = 0; i < finCount; i++) {
    const x = -span * 0.5 + i * step;
    const fin = new THREE.Mesh(createBeveledPanel(0.044, 0.56, 0.14, 0.008, 0.004), mats.rustedIron);
    fin.position.set(x, 0.36, 0);
    fin.castShadow = true;
    fin.receiveShadow = true;
    g.add(fin);

    // Inner recessed rib channel
    const rib = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.44, 36), mats.darkIron);
    rib.position.set(x, 0.36, 0.068);
    g.add(rib);

    if (i === 0 || i === finCount - 1) {
      const foot = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.09, 0.16), mats.darkIron);
      foot.position.set(x, 0.045, 0);
      g.add(foot);
    }
  }

  // Horizontal upper & lower manifold tie rods
  for (const ry of [0.16, 0.56]) {
    const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, span + 0.08, 36), mats.darkIron);
    rod.rotation.z = Math.PI / 2;
    rod.position.set(0, ry, 0);
    g.add(rod);
  }

  // Brass inlet steam valve on right side
  const pipe = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.24, 36), mats.agedCopper);
  pipe.position.set(span * 0.5 + 0.08, 0.12, 0);
  g.add(pipe);

  const valveBody = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.024, 0.05, 36), mats.agedBrass);
  valveBody.position.set(span * 0.5 + 0.08, 0.24, 0);
  g.add(valveBody);

  const wheel = new THREE.Mesh(new THREE.TorusGeometry(0.038, 0.007, 20, 56), mats.redIron);
  wheel.rotation.x = Math.PI / 2;
  wheel.position.set(span * 0.5 + 0.08, 0.28, 0);
  g.add(wheel);

  ensureLightmapUV2(g);
  return g;
}

/**
 * L1 Prison signature 3D model: riveted wall intercom speaker box with armored conduit.
 */
export function createWallIntercomBox(mats: MaterialLibrary): THREE.Group {
  const g = new THREE.Group();
  g.name = 'v8_wall_intercom';

  const housing = new THREE.Mesh(createBeveledPanel(0.22, 0.3, 0.085, 0.01, 0.004), mats.cabinetIron);
  housing.position.z = 0.042;
  g.add(housing);

  // Speaker grille slats
  for (let i = 0; i < 5; i++) {
    const slat = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.01, 0.012), mats.darkIron);
    slat.position.set(0, 0.09 - i * 0.024, 0.086);
    g.add(slat);
  }

  // Brass call button & bezel
  const btnBezel = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.024, 0.014, 36), mats.agedBrass);
  btnBezel.rotation.x = Math.PI / 2;
  btnBezel.position.set(-0.045, -0.075, 0.086);
  g.add(btnBezel);

  const btn = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.02, 36), mats.redIron);
  btn.rotation.x = Math.PI / 2;
  btn.position.set(-0.045, -0.075, 0.09);
  g.add(btn);

  // Brass nameplate
  const plate = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.024, 0.008), mats.agedBrass);
  plate.position.set(0.035, -0.075, 0.086);
  g.add(plate);

  // Vertical steel conduit up wall
  const conduit = new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.011, 0.72, 36), mats.darkIron);
  conduit.position.set(0, 0.5, 0.024);
  g.add(conduit);

  ensureLightmapUV2(g);
  return g;
}

/**
 * L2 Sewer signature 3D model: twin flanged cast-iron pipe manifold with brass pressure gauge.
 */
export function createSewerPipeManifold(mats: MaterialLibrary): {
  group: THREE.Group;
  needle: THREE.Mesh;
} {
  const g = new THREE.Group();
  g.name = 'v8_sewer_pipe_manifold';

  for (const px of [-0.14, 0.14]) {
    const pipe = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.068, 2.2, 36), mats.rustedIron);
    pipe.position.set(px, 1.1, 0.09);
    g.add(pipe);

    for (const fy of [0.45, 1.25, 1.95]) {
      const flange = new THREE.Mesh(new THREE.CylinderGeometry(0.105, 0.105, 0.036, 36), mats.darkIron);
      flange.position.set(px, fy, 0.09);
      g.add(flange);

      for (let b = 0; b < 6; b++) {
        const ang = (b * Math.PI * 2) / 6;
        const bolt = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.05, 6), mats.agedBrass);
        bolt.position.set(px + Math.cos(ang) * 0.088, fy, 0.09 + Math.sin(ang) * 0.088);
        g.add(bolt);
      }
    }
  }

  // Cross-bridge manifold connector
  const bridge = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.042, 0.32, 36), mats.agedCopper);
  bridge.rotation.z = Math.PI / 2;
  bridge.position.set(0, 1.38, 0.09);
  g.add(bridge);

  // Brass pressure gauge housing
  const gaugeCase = new THREE.Mesh(new THREE.CylinderGeometry(0.072, 0.072, 0.044, 36), mats.agedBrass);
  gaugeCase.rotation.x = Math.PI / 2;
  gaugeCase.position.set(0, 1.54, 0.11);
  g.add(gaugeCase);

  const dial = new THREE.Mesh(new THREE.CircleGeometry(0.06, 16), mats.enamelCream);
  dial.position.set(0, 1.54, 0.134);
  g.add(dial);

  const needle = new THREE.Mesh(new THREE.BoxGeometry(0.006, 0.046, 0.004), mats.redIron);
  needle.position.set(0, 1.54, 0.138);
  g.add(needle);

  const glass = new THREE.Mesh(new THREE.CircleGeometry(0.064, 16), mats.frostedGlass);
  glass.position.set(0, 1.54, 0.142);
  g.add(glass);

  ensureLightmapUV2(g);
  return { group: g, needle };
}

/**
 * L3 Town signature 3D model: scrolled wrought-iron streetlamp wall bracket & hexagonal lantern.
 */
export function createVintageStreetlampBracket(mats: MaterialLibrary): THREE.Group {
  const g = new THREE.Group();
  g.name = 'v8_vintage_streetlamp_bracket';

  const wallPlate = new THREE.Mesh(createBeveledPanel(0.12, 0.44, 0.026, 0.008, 0.004), mats.darkIron);
  wallPlate.position.set(0, 0, 0.013);
  g.add(wallPlate);

  const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.015, 0.42, 36), mats.darkIron);
  arm.rotation.x = Math.PI / 2;
  arm.position.set(0, 0.12, 0.21);
  g.add(arm);

  const strut = new THREE.Mesh(new THREE.CylinderGeometry(0.009, 0.009, 0.36, 36), mats.darkIron);
  strut.rotation.x = Math.PI / 4;
  strut.position.set(0, -0.02, 0.14);
  g.add(strut);

  // Hexagonal lantern cage
  const cap = new THREE.Mesh(new THREE.ConeGeometry(0.115, 0.09, 6), mats.agedCopper);
  cap.position.set(0, 0.06, 0.39);
  g.add(cap);

  const lanternGlass = new THREE.Mesh(new THREE.CylinderGeometry(0.088, 0.068, 0.18, 6), mats.frostedGlass);
  lanternGlass.position.set(0, -0.07, 0.39);
  g.add(lanternGlass);

  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.072, 0.04, 0.05, 6), mats.darkIron);
  base.position.set(0, -0.18, 0.39);
  g.add(base);

  ensureLightmapUV2(g);
  return g;
}

/**
 * L4 Police Precinct signature 3D model: wooden cork evidence pinboard with pinned dossiers & red strings.
 */
export function createEvidencePinboard(
  mats: MaterialLibrary,
  extraMats: THREE.Material[],
): THREE.Group {
  const g = new THREE.Group();
  g.name = 'v8_evidence_pinboard';

  // Beveled hardwood perimeter frame
  const backing = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.78, 0.028), mats.agedWood);
  backing.position.z = 0.016;
  g.add(backing);

  const corkMat = new THREE.MeshStandardMaterial({ color: 0x7c5a3c, roughness: 0.92, metalness: 0.02 });
  const stringMat = new THREE.MeshStandardMaterial({ color: 0xa82820, roughness: 0.65, metalness: 0.05 });
  extraMats.push(corkMat, stringMat);

  const cork = new THREE.Mesh(new THREE.BoxGeometry(1.08, 0.68, 0.014), corkMat);
  cork.position.z = 0.028;
  g.add(cork);

  // Pinned archival index cards & photographs
  const cards: Array<[number, number, number, number, number]> = [
    [-0.34, 0.16, 0.19, 0.14, 0.06],
    [-0.04, 0.12, 0.22, 0.16, -0.04],
    [0.31, 0.17, 0.18, 0.14, 0.08],
    [-0.24, -0.14, 0.2, 0.15, -0.07],
    [0.18, -0.12, 0.24, 0.16, 0.04],
  ];

  cards.forEach(([cx, cy, cw, ch, rot]) => {
    const card = new THREE.Mesh(new THREE.BoxGeometry(cw, ch, 0.004), mats.oldPaper);
    card.position.set(cx, cy, 0.038);
    card.rotation.z = rot;
    g.add(card);

    const pin = new THREE.Mesh(new THREE.SphereGeometry(0.01, 32, 24), mats.agedBrass);
    pin.position.set(cx, cy + ch * 0.36, 0.044);
    g.add(pin);
  });

  // Red investigation strings connecting pinned leads
  const links: Array<[number, number]> = [
    [0, 1],
    [1, 2],
    [1, 3],
    [1, 4],
    [3, 4],
  ];
  for (const [aIdx, bIdx] of links) {
    const a = cards[aIdx];
    const b = cards[bIdx];
    const ax = a[0];
    const ay = a[1] + a[3] * 0.36;
    const bx = b[0];
    const by = b[1] + b[3] * 0.36;
    const len = Math.hypot(bx - ax, by - ay);
    const seg = new THREE.Mesh(new THREE.CylinderGeometry(0.0025, 0.0025, len, 6), stringMat);
    seg.position.set((ax + bx) * 0.5, (ay + by) * 0.5, 0.042);
    seg.rotation.z = Math.atan2(by - ay, bx - ax) - Math.PI / 2;
    g.add(seg);
  }

  ensureLightmapUV2(g);
  return g;
}

/**
 * L5 Freight Train signature 3D model: overhead brass luggage rack with red emergency brake pull.
 */
export function createRailcarLuggageRack(mats: MaterialLibrary): THREE.Group {
  const g = new THREE.Group();
  g.name = 'v8_railcar_luggage_rack';

  // Brass side brackets
  for (const sx of [-0.55, 0.55]) {
    const bracket = new THREE.Mesh(new THREE.BoxGeometry(0.026, 0.16, 0.32), mats.agedBrass);
    bracket.position.set(sx, 0, 0.16);
    g.add(bracket);
  }
  // Slatted brass rails
  for (let r = 0; r < 4; r++) {
    const rail = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 1.18, 36), mats.brushedSteel);
    rail.rotation.z = Math.PI / 2;
    rail.position.set(0, 0.05, 0.07 + r * 0.075);
    g.add(rail);
  }
  // Red emergency brake chain + T-handle hanging at right end
  const chain = new THREE.Mesh(new THREE.CylinderGeometry(0.005, 0.005, 0.24, 6), mats.agedBrass);
  chain.position.set(0.55, -0.18, 0.26);
  g.add(chain);
  const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.13, 36), mats.redIron);
  handle.rotation.z = Math.PI / 2;
  handle.position.set(0.55, -0.31, 0.26);
  g.add(handle);

  ensureLightmapUV2(g);
  return g;
}

/**
 * L6 Harbor signature 3D model: cast-iron mooring bollard with stacked hemp rope coils & telegraph dial.
 */
export function createHarborBollardRopeCoil(mats: MaterialLibrary): THREE.Group {
  const g = new THREE.Group();
  g.name = 'v8_harbor_bollard_coil';

  const base = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.27, 0.06, 36), mats.darkIron);
  base.position.y = 0.03;
  g.add(base);

  const post = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.13, 0.42, 36), mats.rustedIron);
  post.position.y = 0.26;
  g.add(post);

  const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.145, 0.115, 0.07, 36), mats.darkIron);
  cap.position.y = 0.49;
  g.add(cap);

  // Stacked coiled hemp mooring rope rings
  for (let i = 0; i < 4; i++) {
    const coil = new THREE.Mesh(
      new THREE.TorusGeometry(0.155 + (i % 2) * 0.01, 0.022, 20, 56),
      mats.strawMat,
    );
    coil.rotation.x = Math.PI / 2;
    coil.position.y = 0.095 + i * 0.044;
    g.add(coil);
  }

  ensureLightmapUV2(g);
  return g;
}

/**
 * HIDDEN Archive signature 3D model: gilded rotating astronomical orrery chandelier.
 */
export function createArchiveOrreryChandelier(mats: MaterialLibrary): {
  group: THREE.Group;
  outerRing: THREE.Mesh;
  innerRing: THREE.Mesh;
} {
  const g = new THREE.Group();
  g.name = 'v8_archive_orrery';

  const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.55, 36), mats.archiveGold);
  rod.position.y = 0.28;
  g.add(rod);

  const core = new THREE.Mesh(new THREE.OctahedronGeometry(0.095, 1), mats.archiveGold);
  g.add(core);

  const outerRing = new THREE.Mesh(new THREE.TorusGeometry(0.46, 0.014, 20, 72), mats.archiveGold);
  outerRing.rotation.x = Math.PI * 0.36;
  g.add(outerRing);

  const innerRing = new THREE.Mesh(new THREE.TorusGeometry(0.31, 0.012, 20, 56), mats.agedCopper);
  innerRing.rotation.y = Math.PI * 0.25;
  g.add(innerRing);

  // Orbiting brass planets attached to rings
  const planet1 = new THREE.Mesh(new THREE.SphereGeometry(0.036, 32, 24), mats.brushedSteel);
  planet1.position.set(0.46, 0, 0);
  outerRing.add(planet1);

  const planet2 = new THREE.Mesh(new THREE.SphereGeometry(0.028, 32, 24), mats.archiveVelvet);
  planet2.position.set(0, 0.31, 0);
  innerRing.add(planet2);

  ensureLightmapUV2(g);
  return { group: g, outerRing, innerRing };
}

export interface V8CraftHandle {
  update: (dt: number, elapsed: number) => void;
}

/**
 * Injects chapter-specific high-craft v1.1.0 3D models cleanly into any room
 * while strictly avoiding doorways and keeping walkable center areas clear.
 */
export function applyV8ModelCraftToRoom(params: {
  roomId: RoomId;
  theme: string;
  isOutdoor: boolean;
  isBespokeRoom: boolean;
  bounds: RoomBounds;
  portalSides: Set<string>;
  group: THREE.Group;
  mats: MaterialLibrary;
  extraMats: THREE.Material[];
}): V8CraftHandle {
  const { theme, isOutdoor, isBespokeRoom, bounds, portalSides, group, mats, extraMats } = params;
  const cx = (bounds.minX + bounds.maxX) * 0.5;
  const cz = (bounds.minZ + bounds.maxZ) * 0.5;
  const W = bounds.maxX - bounds.minX;
  const D = bounds.maxZ - bounds.minZ;

  // Choose a guaranteed portal-free wall for wall-mounted setpieces
  const wallOrder: Array<'west' | 'east' | 'north' | 'south'> = ['west', 'east', 'north', 'south'];
  const freeWall = wallOrder.find((w) => !portalSides.has(w)) ?? 'west';

  const animatedNeedles: THREE.Mesh[] = [];
  const animatedOrreries: Array<{ outerRing: THREE.Mesh; innerRing: THREE.Mesh }> = [];

  const placeOnWall = (obj: THREE.Object3D, y: number, offsetAlong = 0) => {
    const pad = 0.04;
    if (freeWall === 'west') {
      obj.position.set(bounds.minX + pad, y, cz + offsetAlong);
      obj.rotation.y = Math.PI / 2;
    } else if (freeWall === 'east') {
      obj.position.set(bounds.maxX - pad, y, cz + offsetAlong);
      obj.rotation.y = -Math.PI / 2;
    } else if (freeWall === 'north') {
      obj.position.set(cx + offsetAlong, y, bounds.minZ + pad);
      obj.rotation.y = 0;
    } else {
      obj.position.set(cx + offsetAlong, y, bounds.maxZ - pad);
      obj.rotation.y = Math.PI;
    }
    group.add(obj);
  };

  if (theme === 'prison' && !isOutdoor) {
    if (!isBespokeRoom) {
      const radiator = createCastIronRadiator(mats);
      placeOnWall(radiator, 0, Math.min(0.8, Math.max(-0.8, D * 0.16)));
    }
    const intercom = createWallIntercomBox(mats);
    placeOnWall(intercom, 1.42, isBespokeRoom ? -0.65 : -Math.min(0.9, W * 0.18));
  } else if (theme === 'sewer') {
    const manifold = createSewerPipeManifold(mats);
    placeOnWall(manifold.group, 0, 0);
    animatedNeedles.push(manifold.needle);
  } else if (theme === 'town') {
    const lamp = createVintageStreetlampBracket(mats);
    placeOnWall(lamp, 2.25, 0);
  } else if (theme === 'police' && !isOutdoor) {
    const board = createEvidencePinboard(mats, extraMats);
    placeOnWall(board, 1.56, 0);
  } else if (theme === 'train' && !isOutdoor) {
    const rack = createRailcarLuggageRack(mats);
    placeOnWall(rack, 2.15, 0);
  } else if (theme === 'harbor') {
    const bollard = createHarborBollardRopeCoil(mats);
    bollard.position.set(bounds.minX + 0.52, 0, bounds.maxZ - 0.52);
    group.add(bollard);
  } else if (theme === 'archive') {
    const orrery = createArchiveOrreryChandelier(mats);
    orrery.group.position.set(cx, 2.55, cz);
    group.add(orrery.group);
    animatedOrreries.push({ outerRing: orrery.outerRing, innerRing: orrery.innerRing });
  }

  return {
    update: (dt: number, elapsed: number) => {
      for (let i = 0; i < animatedNeedles.length; i++) {
        animatedNeedles[i].rotation.z = -0.5 + Math.sin(elapsed * 2.1 + i) * 0.18;
      }
      for (let i = 0; i < animatedOrreries.length; i++) {
        animatedOrreries[i].outerRing.rotation.z += dt * 0.28;
        animatedOrreries[i].innerRing.rotation.x += dt * 0.42;
      }
    },
  };
}
