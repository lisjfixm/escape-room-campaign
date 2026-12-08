import * as THREE from 'three';
import { RoomBounds } from '../game/collision';
import { MaterialLibrary } from './materials';

/**
 * Modular 3D Environment & Prop Craft Kit:
 * - World scale: 1 unit = 1 meter, 0.5m grid alignment, door clearance 2.05m, +Z forward, +Y up, base-center pivot
 * - Automatic UV2 lightmap channel generation for all BufferGeometries
 * - THREE.LOD (LOD0 / LOD1 / LOD2) builder for hero clues & modular props
 * - Separate-plane weathered decals (polygonOffset, zero Z-fighting, zero baked mesh text)
 * - 24 door hardware variant assemblies & 6 high-detail brass/metal hero clue relics
 */

export const MODULAR_DOOR_CLEARANCE_M = 2.05;
export const MODULAR_GRID_STEP_M = 0.5;

function hashStr(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function seededRand(seed: number) {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Ensures every BufferGeometry in an Object3D hierarchy has a valid `uv2` attribute
 * for lightmap baking and AO map compatibility.
 */
export function ensureLightmapUV2(root: THREE.Object3D): number {
  let populated = 0;
  root.traverse((obj) => {
    const mesh = obj as THREE.Mesh;
    if (!mesh.isMesh || !mesh.geometry) return;
    const geo = mesh.geometry as THREE.BufferGeometry;
    const uv = geo.getAttribute('uv');
    if (uv && !geo.getAttribute('uv2')) {
      geo.setAttribute('uv2', uv);
      populated += 1;
    }
  });
  return populated;
}

/**
 * Wraps LOD0 / LOD1 / LOD2 object trees into a Three.js LOD node with base-center pivot.
 */
export function createLodAsset(
  name: string,
  lod0: THREE.Object3D,
  lod1: THREE.Object3D,
  lod2?: THREE.Object3D,
  d1 = 7.0,
  d2 = 15.0,
): THREE.LOD {
  const lod = new THREE.LOD();
  lod.name = name;
  lod.addLevel(lod0, 0);
  lod.addLevel(lod1, d1);
  if (lod2) {
    lod.addLevel(lod2, d2);
  }
  ensureLightmapUV2(lod);
  return lod;
}

export type WeatheredDecalKind =
  | 'water_stain'
  | 'wall_crack'
  | 'peeling_paint'
  | 'damp_moss'
  | 'rust_streak'
  | 'floor_grime';

function createWeatheredDecalMaterial(
  kind: WeatheredDecalKind,
  seed: number,
  extraMats: THREE.Material[],
): THREE.MeshStandardMaterial {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d')!;
  const rand = seededRand(seed);

  ctx.clearRect(0, 0, 256, 256);

  if (kind === 'water_stain') {
    for (let i = 0; i < 6; i++) {
      const cx = 48 + rand() * 160;
      const cy = 24 + rand() * 80;
      const len = 90 + rand() * 130;
      const w = 14 + rand() * 34;
      const grad = ctx.createLinearGradient(cx, cy, cx, Math.min(250, cy + len));
      grad.addColorStop(0, 'rgba(34, 38, 32, 0.52)');
      grad.addColorStop(0.65, 'rgba(48, 45, 36, 0.28)');
      grad.addColorStop(1, 'rgba(48, 45, 36, 0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.ellipse(cx, cy + len * 0.45, w * 0.5, len * 0.5, (rand() - 0.5) * 0.14, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (kind === 'wall_crack') {
    ctx.strokeStyle = 'rgba(22, 20, 18, 0.72)';
    ctx.lineCap = 'round';
    let x = 35 + rand() * 186;
    let y = 18;
    for (let seg = 0; seg < 14; seg++) {
      const nx = Math.max(16, Math.min(240, x + (rand() - 0.5) * 42));
      const ny = Math.min(240, y + 12 + rand() * 18);
      ctx.lineWidth = Math.max(1.0, 3.2 - seg * 0.16);
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.lineTo(nx, ny);
      ctx.stroke();
      if (rand() > 0.55) {
        ctx.lineWidth = 1.1;
        ctx.beginPath();
        ctx.moveTo(nx, ny);
        ctx.lineTo(nx + (rand() - 0.5) * 34, ny + 12 + rand() * 20);
        ctx.stroke();
      }
      x = nx;
      y = ny;
    }
  } else if (kind === 'peeling_paint') {
    for (let i = 0; i < 8; i++) {
      const cx = 45 + rand() * 166;
      const cy = 45 + rand() * 166;
      const rx = 18 + rand() * 44;
      const ry = 14 + rand() * 38;
      ctx.fillStyle = `rgba(${72 + Math.floor(rand() * 22)}, ${66 + Math.floor(rand() * 18)}, ${56 + Math.floor(rand() * 14)}, 0.58)`;
      ctx.beginPath();
      ctx.ellipse(cx, cy, rx, ry, rand() * Math.PI, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = 'rgba(155, 148, 134, 0.45)';
      ctx.lineWidth = 2;
      ctx.stroke();
    }
  } else if (kind === 'damp_moss') {
    for (let i = 0; i < 16; i++) {
      const cx = 30 + rand() * 196;
      const cy = 50 + rand() * 180;
      const r = 14 + rand() * 42;
      const grad = ctx.createRadialGradient(cx, cy, 2, cx, cy, r);
      grad.addColorStop(0, 'rgba(38, 52, 34, 0.56)');
      grad.addColorStop(0.6, 'rgba(32, 42, 28, 0.25)');
      grad.addColorStop(1, 'rgba(32, 42, 28, 0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (kind === 'rust_streak') {
    for (let i = 0; i < 7; i++) {
      const rx = 32 + rand() * 192;
      const ry = 12 + rand() * 48;
      const h = 80 + rand() * 145;
      const w = 6 + rand() * 16;
      const grad = ctx.createLinearGradient(rx, ry, rx, ry + h);
      grad.addColorStop(0, 'rgba(116, 58, 30, 0.62)');
      grad.addColorStop(0.55, 'rgba(92, 48, 26, 0.34)');
      grad.addColorStop(1, 'rgba(92, 48, 26, 0)');
      ctx.fillStyle = grad;
      ctx.fillRect(rx - w / 2, ry, w, h);
    }
  } else {
    // floor_grime
    for (let i = 0; i < 14; i++) {
      const cx = 36 + rand() * 184;
      const cy = 36 + rand() * 184;
      const r = 18 + rand() * 52;
      const grad = ctx.createRadialGradient(cx, cy, 3, cx, cy, r);
      grad.addColorStop(0, 'rgba(26, 24, 21, 0.54)');
      grad.addColorStop(0.7, 'rgba(38, 35, 30, 0.2)');
      grad.addColorStop(1, 'rgba(38, 35, 30, 0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.needsUpdate = true;

  const mat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: tex,
    transparent: true,
    opacity: 0.78,
    roughness: kind === 'water_stain' ? 0.58 : 0.92,
    metalness: 0.0,
    depthWrite: false,
    polygonOffset: true,
    polygonOffsetFactor: -1,
    polygonOffsetUnits: -1,
  });
  extraMats.push(mat);
  return mat;
}

/**
 * Places separate-plane weathered decals across room walls and floor using polygonOffset
 * (zero baked text, zero Z-fighting, consistent weathering per chapter).
 */
export function applyRoomDecalPlanes(
  group: THREE.Group,
  bounds: RoomBounds,
  roomId: string,
  theme: 'prison' | 'sewer' | 'town' | 'precinct' | 'train' | 'dock' | 'archive',
  extraMats: THREE.Material[],
): number {
  const seed = hashStr(`decal_planes_${roomId}`);
  const rand = seededRand(seed);

  const wallPalette: WeatheredDecalKind[] =
    theme === 'sewer'
      ? ['damp_moss', 'water_stain', 'rust_streak']
      : theme === 'prison'
        ? ['water_stain', 'wall_crack', 'peeling_paint', 'rust_streak']
        : theme === 'town'
          ? ['peeling_paint', 'wall_crack', 'water_stain']
          : theme === 'precinct'
            ? ['water_stain', 'peeling_paint', 'wall_crack']
            : theme === 'train'
              ? ['rust_streak', 'floor_grime', 'peeling_paint']
              : theme === 'dock'
                ? ['rust_streak', 'water_stain', 'damp_moss']
                : ['wall_crack', 'water_stain', 'peeling_paint'];

  const width = bounds.maxX - bounds.minX;
  const depth = bounds.maxZ - bounds.minZ;
  const wallSides: Array<'north' | 'south' | 'west' | 'east'> = ['north', 'south', 'west', 'east'];

  let placed = 0;
  // 4 wall decals (one per cardinal wall, offset cleanly off wall face)
  for (let i = 0; i < wallSides.length; i++) {
    const side = wallSides[i];
    const kind = wallPalette[(seed + i) % wallPalette.length];
    const mat = createWeatheredDecalMaterial(kind, seed + i * 31, extraMats);
    const dw = 0.85 + rand() * 0.75;
    const dh = 0.9 + rand() * 0.85;
    const plane = new THREE.Mesh(new THREE.PlaneGeometry(dw, dh), mat);
    plane.name = `static_decal_wall_${roomId}_${i + 1}`;

    const shift = (rand() - 0.5) * Math.max(0.6, (side === 'north' || side === 'south' ? width : depth) * 0.52);
    const y = 0.65 + rand() * 1.15;

    if (side === 'north') {
      plane.position.set((bounds.minX + bounds.maxX) * 0.5 + shift, y, bounds.minZ + 0.018);
      plane.rotation.y = 0;
    } else if (side === 'south') {
      plane.position.set((bounds.minX + bounds.maxX) * 0.5 + shift, y, bounds.maxZ - 0.018);
      plane.rotation.y = Math.PI;
    } else if (side === 'west') {
      plane.position.set(bounds.minX + 0.018, y, (bounds.minZ + bounds.maxZ) * 0.5 + shift);
      plane.rotation.y = Math.PI / 2;
    } else {
      plane.position.set(bounds.maxX - 0.018, y, (bounds.minZ + bounds.maxZ) * 0.5 + shift);
      plane.rotation.y = -Math.PI / 2;
    }
    group.add(plane);
    placed += 1;
  }

  // 2 floor grime / damp stain decals offset by +0.022m above floor to prevent Z-fighting
  const floorMat = createWeatheredDecalMaterial(
    theme === 'sewer' || theme === 'dock' ? 'water_stain' : 'floor_grime',
    seed + 901,
    extraMats,
  );
  for (let f = 0; f < 2; f++) {
    const size = 1.05 + rand() * 0.9;
    const disc = new THREE.Mesh(new THREE.PlaneGeometry(size, size), floorMat);
    disc.name = `static_decal_floor_${roomId}_${f + 1}`;
    disc.rotation.x = -Math.PI / 2;
    disc.rotation.z = rand() * Math.PI * 2;
    disc.position.set(
      bounds.minX + 0.7 + rand() * Math.max(0.5, width - 1.4),
      0.022,
      bounds.minZ + 0.7 + rand() * Math.max(0.5, depth - 1.4),
    );
    group.add(disc);
    placed += 1;
  }

  return placed;
}

/**
 * Builds distinct modular door hardware clusters (mapping the 24 hardware variants:
 * padlocks, deadbolts, chains, hinges, lever handles, pull rods, slide latches).
 * Pivot at base-center, +Z forward, +Y up.
 */
export function createDoorHardwareAssembly(
  variantIndex: number,
  mats: MaterialLibrary,
): THREE.Group {
  const g = new THREE.Group();
  const v = ((variantIndex % 24) + 24) % 24;
  g.name = `static_door_hardware_${String(v + 1).padStart(2, '0')}`;

  // Backplate
  const plate = new THREE.Mesh(new THREE.BoxGeometry(0.065, 0.22, 0.012), mats.darkIron);
  g.add(plate);

  // Heavy hinges (upper & lower visual anchors relative to handle)
  for (const hy of [-0.62, 0.58]) {
    const hinge = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.11, 8), mats.rustedIron);
    hinge.position.set(-0.76, hy, 0.012);
    g.add(hinge);
  }

  const mode = v % 6;
  if (mode === 0) {
    // Brass lever handle + deadbolt cylinder
    const lever = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.022, 0.024), mats.agedBrass);
    lever.position.set(-0.04, 0.01, 0.036);
    g.add(lever);
    const deadbolt = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.022, 12), mats.agedBrass);
    deadbolt.rotation.x = Math.PI / 2;
    deadbolt.position.set(0, 0.075, 0.018);
    g.add(deadbolt);
  } else if (mode === 1) {
    // Heavy padlock + iron hasp + short hanging chain
    const hasp = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.032, 0.014), mats.rustedIron);
    hasp.position.set(0.02, 0.02, 0.015);
    g.add(hasp);
    const lockBody = new THREE.Mesh(new THREE.BoxGeometry(0.056, 0.066, 0.024), mats.agedBrass);
    lockBody.position.set(0.045, -0.04, 0.026);
    g.add(lockBody);
    const shackle = new THREE.Mesh(new THREE.TorusGeometry(0.018, 0.0045, 6, 12, Math.PI), mats.darkIron);
    shackle.position.set(0.045, -0.005, 0.026);
    g.add(shackle);
  } else if (mode === 2) {
    // Industrial pull rod + bolt latch
    const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.011, 0.34, 8), mats.rustedIron);
    rod.position.set(0, 0, 0.042);
    g.add(rod);
    for (const sy of [-0.15, 0.15]) {
      const mount = new THREE.Mesh(new THREE.BoxGeometry(0.026, 0.024, 0.045), mats.darkIron);
      mount.position.set(0, sy, 0.022);
      g.add(mount);
    }
  } else if (mode === 3) {
    // Sliding iron barrel bolt
    const track = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.038, 0.016), mats.darkIron);
    track.position.set(0.02, 0.04, 0.015);
    g.add(track);
    const bolt = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.01, 0.18, 8), mats.rustedIron);
    bolt.rotation.z = Math.PI / 2;
    bolt.position.set(0.03, 0.04, 0.028);
    g.add(bolt);
  } else if (mode === 4) {
    // Round knurled brass doorknob + keyhole escutcheon
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.016, 0.042, 8), mats.agedBrass);
    stem.rotation.x = Math.PI / 2;
    stem.position.set(0, 0.02, 0.025);
    g.add(stem);
    const knob = new THREE.Mesh(new THREE.SphereGeometry(0.032, 12, 10), mats.agedBrass);
    knob.scale.set(1, 1, 0.65);
    knob.position.set(0, 0.02, 0.052);
    g.add(knob);
  } else {
    // Chain guard + heavy wheel latch
    for (let c = 0; c < 4; c++) {
      const link = new THREE.Mesh(new THREE.TorusGeometry(0.014, 0.0038, 6, 10), mats.rustedIron);
      link.position.set(0.015 + c * 0.022, -0.02 - Math.sin((c / 3) * Math.PI) * 0.022, 0.025);
      link.rotation.y = (c % 2) * (Math.PI / 2);
      g.add(link);
    }
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.042, 0.007, 6, 14), mats.agedBrass);
    ring.position.set(0, 0.055, 0.025);
    g.add(ring);
  }

  return g;
}

/**
 * High-detail multi-part hero clue relics (all 6 brass/metal evidence pieces)
 * wrapped in THREE.LOD (LOD0 / LOD1 / LOD2) with UV2 lightmap coordinates.
 * Base-center pivot, +Z forward, +Y up.
 */
export function createHighDetailHeroRelic(
  relicShape: 'watch' | 'plaque' | 'seal' | 'badge' | 'tag' | 'compass',
  mats: MaterialLibrary,
): THREE.LOD {
  const lod0 = new THREE.Group();
  const lod1 = new THREE.Group();
  const lod2 = new THREE.Group();

  const brassMat = mats.archiveGold;
  const agedBrass = mats.agedBrass;
  const darkMetal = mats.darkIron;

  if (relicShape === 'watch') {
    // Pocket watch: bezel, casing, inner dial, hands, winding crown, bow ring, chain links
    const caseBody = new THREE.Mesh(new THREE.CylinderGeometry(0.088, 0.088, 0.028, 24), brassMat);
    caseBody.position.y = 0.016;
    lod0.add(caseBody);
    const bezel = new THREE.Mesh(new THREE.TorusGeometry(0.088, 0.008, 10, 24), agedBrass);
    bezel.rotation.x = Math.PI / 2;
    bezel.position.y = 0.031;
    lod0.add(bezel);
    const dial = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.075, 0.004, 20), mats.oldPaper);
    dial.position.y = 0.031;
    lod0.add(dial);
    const hourHand = new THREE.Mesh(new THREE.BoxGeometry(0.006, 0.004, 0.042), darkMetal);
    hourHand.position.set(0.014, 0.035, -0.004);
    hourHand.rotation.y = 0.85;
    lod0.add(hourHand);
    const minHand = new THREE.Mesh(new THREE.BoxGeometry(0.004, 0.004, 0.058), darkMetal);
    minHand.position.set(-0.01, 0.036, 0.012);
    minHand.rotation.y = -0.52;
    lod0.add(minHand);
    const crown = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.022, 10), brassMat);
    crown.rotation.x = Math.PI / 2;
    crown.position.set(0, 0.018, -0.098);
    lod0.add(crown);
    const bow = new THREE.Mesh(new THREE.TorusGeometry(0.022, 0.004, 8, 16), agedBrass);
    bow.rotation.x = Math.PI / 2;
    bow.position.set(0, 0.018, -0.118);
    lod0.add(bow);

    const mid = new THREE.Mesh(new THREE.CylinderGeometry(0.088, 0.088, 0.032, 12), brassMat);
    mid.position.y = 0.016;
    lod1.add(mid);
    const low = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.085, 0.03, 8), agedBrass);
    low.position.y = 0.015;
    lod2.add(low);
  } else if (relicShape === 'plaque') {
    // Brass mesh tag: stamped plate, raised rivets, mesh ribs, hanging grommet
    const base = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.014, 0.11), brassMat);
    base.position.y = 0.008;
    lod0.add(base);
    const frame = new THREE.Mesh(new THREE.BoxGeometry(0.192, 0.018, 0.122), agedBrass);
    frame.position.y = 0.006;
    lod0.add(frame);
    for (let i = -3; i <= 3; i++) {
      const rib = new THREE.Mesh(new THREE.BoxGeometry(0.006, 0.006, 0.092), darkMetal);
      rib.position.set(i * 0.022, 0.017, 0);
      lod0.add(rib);
    }
    const grommet = new THREE.Mesh(new THREE.TorusGeometry(0.018, 0.0045, 8, 14), brassMat);
    grommet.rotation.x = Math.PI / 2;
    grommet.position.set(0, 0.014, -0.072);
    lod0.add(grommet);

    const mid = new THREE.Mesh(new THREE.BoxGeometry(0.19, 0.018, 0.12), brassMat);
    mid.position.y = 0.009;
    lod1.add(mid);
    const low = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.016, 0.11), agedBrass);
    low.position.y = 0.008;
    lod2.add(low);
  } else if (relicShape === 'seal') {
    // Post-office wax seal: lathe-like stacked brass die, flared ferrule, turned hardwood handle
    const die = new THREE.Mesh(new THREE.CylinderGeometry(0.056, 0.062, 0.022, 20), brassMat);
    die.position.y = 0.011;
    lod0.add(die);
    const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.044, 0.038, 16), agedBrass);
    neck.position.y = 0.04;
    lod0.add(neck);
    const ferrule = new THREE.Mesh(new THREE.TorusGeometry(0.026, 0.005, 8, 16), brassMat);
    ferrule.rotation.x = Math.PI / 2;
    ferrule.position.y = 0.06;
    lod0.add(ferrule);
    const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.018, 0.095, 14), mats.darkWood);
    handle.position.y = 0.106;
    lod0.add(handle);
    const finial = new THREE.Mesh(new THREE.SphereGeometry(0.028, 14, 12), mats.darkWood);
    finial.position.y = 0.158;
    lod0.add(finial);

    const mid = new THREE.Mesh(new THREE.CylinderGeometry(0.026, 0.06, 0.16, 10), brassMat);
    mid.position.y = 0.08;
    lod1.add(mid);
    const low = new THREE.Mesh(new THREE.CylinderGeometry(0.028, 0.056, 0.15, 6), agedBrass);
    low.position.y = 0.075;
    lod2.add(low);
  } else if (relicShape === 'badge') {
    // Police chief 6-point star badge: hexagonal shield + dual rotated triangles + raised center seal
    const shield = new THREE.Mesh(new THREE.CylinderGeometry(0.082, 0.086, 0.012, 6), agedBrass);
    shield.position.y = 0.008;
    lod0.add(shield);
    for (let r = 0; r < 2; r++) {
      const star = new THREE.Mesh(new THREE.CylinderGeometry(0.092, 0.092, 0.014, 3), brassMat);
      star.rotation.y = r * (Math.PI / 3);
      star.position.y = 0.014;
      lod0.add(star);
    }
    const centerDisc = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.038, 0.018, 18), darkMetal);
    centerDisc.position.y = 0.018;
    lod0.add(centerDisc);
    const centerRing = new THREE.Mesh(new THREE.TorusGeometry(0.038, 0.005, 8, 18), brassMat);
    centerRing.rotation.x = Math.PI / 2;
    centerRing.position.y = 0.026;
    lod0.add(centerRing);

    const mid = new THREE.Mesh(new THREE.CylinderGeometry(0.086, 0.086, 0.02, 6), brassMat);
    mid.position.y = 0.01;
    lod1.add(mid);
    const low = new THREE.Mesh(new THREE.CylinderGeometry(0.082, 0.082, 0.018, 6), agedBrass);
    low.position.y = 0.009;
    lod2.add(low);
  } else if (relicShape === 'tag') {
    // Freight lead seal: crimped octagonal lead slug + twisted iron wire loop + brass stamp ring
    const slug = new THREE.Mesh(new THREE.CylinderGeometry(0.058, 0.06, 0.022, 8), darkMetal);
    slug.position.y = 0.012;
    lod0.add(slug);
    const stampRing = new THREE.Mesh(new THREE.TorusGeometry(0.042, 0.006, 8, 16), brassMat);
    stampRing.rotation.x = Math.PI / 2;
    stampRing.position.y = 0.024;
    lod0.add(stampRing);
    const wireLoop = new THREE.Mesh(new THREE.TorusGeometry(0.064, 0.0045, 8, 20), mats.rustedIron);
    wireLoop.rotation.x = Math.PI / 2;
    wireLoop.position.set(0, 0.012, -0.075);
    lod0.add(wireLoop);
    const crimp = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.026, 0.018), agedBrass);
    crimp.position.set(0, 0.014, -0.02);
    lod0.add(crimp);

    const mid = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.024, 8), darkMetal);
    mid.position.y = 0.012;
    lod1.add(mid);
    const low = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.022, 0.14), mats.rustedIron);
    low.position.y = 0.011;
    lod2.add(low);
  } else {
    // Brass marine compass: circular brass housing, hinged open lid, compass rose dial, crimson/dark needle
    const housing = new THREE.Mesh(new THREE.CylinderGeometry(0.082, 0.086, 0.032, 24), brassMat);
    housing.position.y = 0.016;
    lod0.add(housing);
    const rose = new THREE.Mesh(new THREE.CylinderGeometry(0.068, 0.068, 0.004, 20), mats.oldPaper);
    rose.position.y = 0.033;
    lod0.add(rose);
    const needleN = new THREE.Mesh(new THREE.ConeGeometry(0.01, 0.056, 4), mats.redIron);
    needleN.rotation.x = -Math.PI / 2;
    needleN.position.set(0, 0.039, -0.022);
    lod0.add(needleN);
    const needleS = new THREE.Mesh(new THREE.ConeGeometry(0.01, 0.056, 4), darkMetal);
    needleS.rotation.x = Math.PI / 2;
    needleS.position.set(0, 0.039, 0.022);
    lod0.add(needleS);
    const lid = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.01, 20), agedBrass);
    lid.position.set(0, 0.088, -0.072);
    lid.rotation.x = 0.52;
    lod0.add(lid);

    const mid = new THREE.Mesh(new THREE.CylinderGeometry(0.084, 0.084, 0.034, 12), brassMat);
    mid.position.y = 0.017;
    lod1.add(mid);
    const low = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.032, 8), agedBrass);
    low.position.y = 0.016;
    lod2.add(low);
  }

  return createLodAsset(`hero_clue_${relicShape}`, lod0, lod1, lod2, 5.5, 13.0);
}

/**
 * Counts actual rendered triangles in an Object3D subtree (respecting indexed/non-indexed BufferGeometries).
 */
export function measureObject3DTriangles(root: THREE.Object3D): number {
  let triangles = 0;
  root.traverse((obj) => {
    const mesh = obj as THREE.Mesh;
    if (!mesh.isMesh || !mesh.geometry) return;
    const geo = mesh.geometry as THREE.BufferGeometry;
    if (geo.index) {
      triangles += Math.floor(geo.index.count / 3);
    } else {
      const pos = geo.getAttribute('position');
      if (pos) triangles += Math.floor(pos.count / 3);
    }
  });
  return triangles;
}

/**
 * Checks UV2 lightmap coverage across all meshes inside an Object3D subtree.
 */
export function measureUv2Coverage(root: THREE.Object3D): { totalMeshes: number; uv2Meshes: number } {
  let totalMeshes = 0;
  let uv2Meshes = 0;
  root.traverse((obj) => {
    const mesh = obj as THREE.Mesh;
    if (!mesh.isMesh || !mesh.geometry) return;
    totalMeshes += 1;
    if ((mesh.geometry as THREE.BufferGeometry).getAttribute('uv2')) {
      uv2Meshes += 1;
    }
  });
  return { totalMeshes, uv2Meshes };
}

/**
 * Applies a 0.5m-grid modular structural trim kit (pilasters, ceiling beams, weathered skirting/plinths)
 * tailored to each of the 7 chapters while preserving walkable clearance and 2.05m door openings.
 */
export function applyChapterStructuralTrimKit(
  group: THREE.Group,
  bounds: RoomBounds,
  roomId: string,
  theme: 'prison' | 'sewer' | 'town' | 'precinct' | 'train' | 'dock' | 'archive',
  mats: MaterialLibrary,
): number {
  const width = bounds.maxX - bounds.minX;
  const depth = bounds.maxZ - bounds.minZ;
  const trimHeight = 2.82;
  let added = 0;

  const pillarMat =
    theme === 'sewer'
      ? mats.sewerStone
      : theme === 'prison'
        ? mats.concreteTrim
        : theme === 'town'
          ? mats.agedWood
          : theme === 'precinct'
            ? mats.concreteTrim
            : theme === 'train'
              ? mats.railcarSteel
              : theme === 'dock'
                ? mats.rustedIron
                : mats.darkWood;

  const beamMat =
    theme === 'prison' || theme === 'train' || theme === 'dock'
      ? mats.darkIron
      : theme === 'archive' || theme === 'town'
        ? mats.darkWood
        : mats.concreteTrim;

  // 4 corner structural pilasters snapped cleanly inside walls (zero obstruction to walkable room center)
  const cornerPts: Array<[number, number]> = [
    [bounds.minX + 0.08, bounds.minZ + 0.08],
    [bounds.maxX - 0.08, bounds.minZ + 0.08],
    [bounds.minX + 0.08, bounds.maxZ - 0.08],
    [bounds.maxX - 0.08, bounds.maxZ - 0.08],
  ];
  cornerPts.forEach(([px, pz], idx) => {
    const pilaster = new THREE.Mesh(new THREE.BoxGeometry(0.16, trimHeight, 0.16), pillarMat);
    pilaster.position.set(px, trimHeight * 0.5, pz);
    pilaster.name = `static_struct_pilaster_${roomId}_${idx + 1}`;
    group.add(pilaster);
    added += 1;
  });

  // Overhead structural transverse girders on a 0.5m-snapped spacing (above 2.05m door clearance)
  const beamCount = Math.max(1, Math.min(3, Math.floor(depth / 2.5)));
  for (let b = 0; b < beamCount; b++) {
    const t = (b + 1) / (beamCount + 1);
    const bz = Math.round((bounds.minZ + depth * t) * 2) / 2;
    const girder = new THREE.Mesh(new THREE.BoxGeometry(Math.max(1.2, width - 0.16), 0.14, 0.16), beamMat);
    girder.position.set((bounds.minX + bounds.maxX) * 0.5, trimHeight - 0.08, bz);
    girder.name = `static_struct_beam_${roomId}_${b + 1}`;
    group.add(girder);
    added += 1;
  }

  return added;
}

export interface ModularAssetBuildInput {
  assetName: string;
  chapter: 'prison' | 'sewer' | 'town' | 'police' | 'train' | 'harbor' | 'archive';
  category: 'room_shell' | 'structure_kit' | 'prop' | 'hero_clue' | 'hardware' | 'material' | 'decal';
  subCategory: string;
}

function getChapterSurfaceMat(chapter: ModularAssetBuildInput['chapter'], mats: MaterialLibrary): THREE.Material {
  switch (chapter) {
    case 'prison':
      return mats.blockWall;
    case 'sewer':
      return mats.sewerBrick;
    case 'town':
      return mats.townStucco;
    case 'police':
      return mats.guardPlaster;
    case 'train':
      return mats.railcarSteel;
    case 'harbor':
      return mats.corrugatedIron;
    case 'archive':
      return mats.archiveSlate;
  }
}

/**
 * Builds an inspectable, GLTF-exportable THREE.LOD (LOD0 / LOD1 / LOD2) modular 3D asset
 * for any entry in PRODUCTION_ASSET_MANIFEST with base-center pivot, +Z forward, +Y up, and UV2.
 */
export function buildModularAssetByManifestEntry(
  spec: ModularAssetBuildInput,
  mats: MaterialLibrary,
): THREE.LOD {
  const name = spec.assetName;
  const primaryMat = getChapterSurfaceMat(spec.chapter, mats);

  // 1. Hero Clues (6 signature relics + 2 quest tools)
  if (spec.category === 'hero_clue') {
    if (name.includes('pocket_watch')) return createHighDetailHeroRelic('watch', mats);
    if (name.includes('brass_mesh_tag')) return createHighDetailHeroRelic('plaque', mats);
    if (name.includes('post_seal')) return createHighDetailHeroRelic('seal', mats);
    if (name.includes('police_badge')) return createHighDetailHeroRelic('badge', mats);
    if (name.includes('lead_seal')) return createHighDetailHeroRelic('tag', mats);
    if (name.includes('brass_compass')) return createHighDetailHeroRelic('compass', mats);

    // Quest tool (master key or wire cutters)
    const lod0 = new THREE.Group();
    const lod1 = new THREE.Group();
    const lod2 = new THREE.Group();
    if (name.includes('cutter')) {
      for (const s of [-1, 1]) {
        const grip = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.016, 0.24, 12), mats.agedRubber);
        grip.rotation.z = s * 0.22;
        grip.position.set(s * 0.036, 0.12, 0);
        lod0.add(grip);
        const jaw = new THREE.Mesh(new THREE.BoxGeometry(0.022, 0.09, 0.014), mats.darkIron);
        jaw.rotation.z = -s * 0.28;
        jaw.position.set(s * 0.014, 0.26, 0);
        lod0.add(jaw);
      }
      const pivotBolt = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.026, 12), mats.agedBrass);
      pivotBolt.rotation.x = Math.PI / 2;
      pivotBolt.position.set(0, 0.22, 0);
      lod0.add(pivotBolt);
    } else {
      const bow = new THREE.Mesh(new THREE.TorusGeometry(0.038, 0.008, 10, 20), mats.agedBrass);
      bow.position.set(0, 0.045, 0);
      lod0.add(bow);
      const blade = new THREE.Mesh(new THREE.CylinderGeometry(0.007, 0.007, 0.16, 12), mats.agedBrass);
      blade.position.set(0, 0.16, 0);
      lod0.add(blade);
      for (let t = 0; t < 3; t++) {
        const tooth = new THREE.Mesh(new THREE.BoxGeometry(0.028, 0.012, 0.008), mats.agedBrass);
        tooth.position.set(0.016, 0.18 + t * 0.022, 0);
        lod0.add(tooth);
      }
    }
    const m1 = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.28, 0.03), mats.agedBrass);
    m1.position.y = 0.14;
    lod1.add(m1);
    const m2 = new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.26, 0.025), mats.darkIron);
    m2.position.y = 0.13;
    lod2.add(m2);
    return createLodAsset(name, lod0, lod1, lod2, 5.5, 13.0);
  }

  // 2. 24 Door Hardware Variants
  if (spec.category === 'hardware') {
    const idxMatch = name.match(/(\d+)$/);
    const variantIdx = idxMatch ? Math.max(0, parseInt(idxMatch[1], 10) - 1) : 0;
    const lod0 = new THREE.Group();
    const mountBoard = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.68, 0.04), mats.agedWood);
    mountBoard.position.set(0, 0.34, -0.02);
    lod0.add(mountBoard);
    const hw = createDoorHardwareAssembly(variantIdx, mats);
    hw.position.set(0.06, 0.34, 0.01);
    lod0.add(hw);

    const lod1 = new THREE.Group();
    const b1 = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.68, 0.06), mats.agedWood);
    b1.position.y = 0.34;
    lod1.add(b1);
    const h1 = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.22, 0.06), mats.agedBrass);
    h1.position.set(0.06, 0.34, 0.03);
    lod1.add(h1);

    const lod2 = new THREE.Group();
    const b2 = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.68, 0.05), mats.darkWood);
    b2.position.y = 0.34;
    lod2.add(b2);
    return createLodAsset(name, lod0, lod1, lod2, 6.0, 14.0);
  }

  // 3. Room Shells (2.0m / 0.5m grid modules, 2.05m doorway clearance)
  if (spec.category === 'room_shell') {
    const lod0 = new THREE.Group();
    const lod1 = new THREE.Group();
    const lod2 = new THREE.Group();

    if (name.includes('doorway')) {
      // Standard 2.05m clear doorway frame (2.0m wide x 3.0m tall)
      const leftJamb = new THREE.Mesh(new THREE.BoxGeometry(0.45, 3.0, 0.24), primaryMat);
      leftJamb.position.set(-0.775, 1.5, 0);
      const rightJamb = new THREE.Mesh(new THREE.BoxGeometry(0.45, 3.0, 0.24), primaryMat);
      rightJamb.position.set(0.775, 1.5, 0);
      const headerH = 3.0 - MODULAR_DOOR_CLEARANCE_M;
      const header = new THREE.Mesh(new THREE.BoxGeometry(1.1, headerH, 0.24), primaryMat);
      header.position.set(0, MODULAR_DOOR_CLEARANCE_M + headerH * 0.5, 0);
      const lintel = new THREE.Mesh(new THREE.BoxGeometry(1.22, 0.08, 0.28), mats.darkIron);
      lintel.position.set(0, MODULAR_DOOR_CLEARANCE_M + 0.04, 0);
      lod0.add(leftJamb, rightJamb, header, lintel);

      const s1 = leftJamb.clone();
      const s2 = rightJamb.clone();
      const s3 = header.clone();
      lod1.add(s1, s2, s3);
      const proxy = new THREE.Mesh(new THREE.BoxGeometry(2.0, 3.0, 0.24), primaryMat);
      proxy.position.y = 1.5;
      lod2.add(proxy);
    } else if (name.includes('floor') || name.includes('ceiling')) {
      const slab = new THREE.Mesh(new THREE.BoxGeometry(2.0, 0.16, 2.0), primaryMat);
      slab.position.y = 0.08;
      const trim = new THREE.Mesh(new THREE.BoxGeometry(2.0, 0.04, 0.14), mats.concreteTrim);
      trim.position.set(0, 0.18, -0.93);
      lod0.add(slab, trim);
      lod1.add(slab.clone());
      const l2 = new THREE.Mesh(new THREE.BoxGeometry(2.0, 0.14, 2.0), mats.wornConcreteFloor);
      l2.position.y = 0.07;
      lod2.add(l2);
    } else if (name.includes('stair')) {
      for (let st = 0; st < 8; st++) {
        const tread = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.18, 0.32), mats.wornConcreteFloor);
        tread.position.set(0, 0.09 + st * 0.22, -1.0 + st * 0.28);
        lod0.add(tread);
      }
      for (const sx of [-0.72, 0.72]) {
        const rail = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 2.6, 8), mats.rustedIron);
        rail.rotation.x = 0.92;
        rail.position.set(sx, 1.35, 0);
        lod0.add(rail);
      }
      const ramp1 = new THREE.Mesh(new THREE.BoxGeometry(1.5, 1.6, 2.2), primaryMat);
      ramp1.position.y = 0.8;
      lod1.add(ramp1);
      lod2.add(ramp1.clone());
    } else if (name.includes('corner')) {
      const wA = new THREE.Mesh(new THREE.BoxGeometry(1.5, 3.0, 0.24), primaryMat);
      wA.position.set(0, 1.5, -0.63);
      const wB = new THREE.Mesh(new THREE.BoxGeometry(0.24, 3.0, 1.5), primaryMat);
      wB.position.set(-0.63, 1.5, 0);
      const col = new THREE.Mesh(new THREE.BoxGeometry(0.32, 3.0, 0.32), mats.concreteTrim);
      col.position.set(-0.63, 1.5, -0.63);
      lod0.add(wA, wB, col);
      lod1.add(wA.clone(), wB.clone());
      const box = new THREE.Mesh(new THREE.BoxGeometry(1.5, 3.0, 1.5), primaryMat);
      box.position.y = 1.5;
      lod2.add(box);
    } else {
      // Straight wall / corridor segment
      const wall = new THREE.Mesh(new THREE.BoxGeometry(2.0, 3.0, 0.24), primaryMat);
      wall.position.y = 1.5;
      const plinth = new THREE.Mesh(new THREE.BoxGeometry(2.02, 0.22, 0.28), mats.concreteTrim);
      plinth.position.y = 0.11;
      const crown = new THREE.Mesh(new THREE.BoxGeometry(2.02, 0.14, 0.28), mats.darkIron);
      crown.position.y = 2.93;
      lod0.add(wall, plinth, crown);
      lod1.add(wall.clone());
      lod2.add(wall.clone());
    }
    return createLodAsset(name, lod0, lod1, lod2, 9.0, 20.0);
  }

  // 4. Structure Kits & Modular Props
  const lod0 = new THREE.Group();
  const lod1 = new THREE.Group();
  const lod2 = new THREE.Group();

  if (name.includes('bunk_bed')) {
    for (const sx of [-0.45, 0.45]) {
      for (const sz of [-0.95, 0.95]) {
        const post = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.025, 1.65, 10), mats.darkIron);
        post.position.set(sx, 0.825, sz);
        lod0.add(post);
      }
    }
    for (const by of [0.42, 1.24]) {
      const frame = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.06, 1.92), mats.rustedIron);
      frame.position.y = by;
      const mattress = new THREE.Mesh(new THREE.BoxGeometry(0.86, 0.12, 1.84), mats.agedFabric);
      mattress.position.y = by + 0.09;
      lod0.add(frame, mattress);
    }
    const m1 = new THREE.Mesh(new THREE.BoxGeometry(0.95, 1.65, 1.95), mats.rustedIron);
    m1.position.y = 0.825;
    lod1.add(m1);
    lod2.add(m1.clone());
  } else if (name.includes('valve')) {
    const rim = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.026, 12, 24), mats.redIron);
    rim.position.y = 0.3;
    lod0.add(rim);
    for (let sp = 0; sp < 4; sp++) {
      const spoke = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.46, 8), mats.rustedIron);
      spoke.rotation.z = (sp * Math.PI) / 4;
      spoke.position.y = 0.3;
      lod0.add(spoke);
    }
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.05, 0.18, 12), mats.darkIron);
    stem.rotation.x = Math.PI / 2;
    stem.position.set(0, 0.3, -0.09);
    lod0.add(stem);
    const m1 = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.08, 12), mats.redIron);
    m1.rotation.x = Math.PI / 2;
    m1.position.y = 0.3;
    lod1.add(m1);
    lod2.add(m1.clone());
  } else if (name.includes('cabinet') || name.includes('shelf') || name.includes('locker')) {
    const body = new THREE.Mesh(new THREE.BoxGeometry(0.9, 1.75, 0.48), mats.cabinetIron);
    body.position.y = 0.875;
    lod0.add(body);
    for (let d = 0; d < 4; d++) {
      const face = new THREE.Mesh(new THREE.BoxGeometry(0.82, 0.36, 0.03), mats.rustedIron);
      face.position.set(0, 0.24 + d * 0.41, 0.245);
      const handle = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.025, 0.03), mats.agedBrass);
      handle.position.set(0, 0.24 + d * 0.41, 0.275);
      lod0.add(face, handle);
    }
    lod1.add(body.clone());
    lod2.add(body.clone());
  } else if (name.includes('gate') || name.includes('grate') || name.includes('shutter') || name.includes('door')) {
    const frame = new THREE.Mesh(new THREE.BoxGeometry(1.2, MODULAR_DOOR_CLEARANCE_M, 0.08), mats.darkIron);
    frame.position.y = MODULAR_DOOR_CLEARANCE_M * 0.5;
    lod0.add(frame);
    for (let b = -4; b <= 4; b++) {
      const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, MODULAR_DOOR_CLEARANCE_M - 0.12, 8), mats.rustedIron);
      bar.position.set(b * 0.12, MODULAR_DOOR_CLEARANCE_M * 0.5, 0.05);
      lod0.add(bar);
    }
    lod1.add(frame.clone());
    lod2.add(frame.clone());
  } else if (name.includes('barrel')) {
    const cyl = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.92, 20), mats.containerRust);
    cyl.position.y = 0.46;
    lod0.add(cyl);
    for (const ry of [0.16, 0.46, 0.76]) {
      const hoop = new THREE.Mesh(new THREE.TorusGeometry(0.325, 0.014, 8, 20), mats.darkIron);
      hoop.rotation.x = Math.PI / 2;
      hoop.position.y = ry;
      lod0.add(hoop);
    }
    const m1 = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.92, 10), mats.containerRust);
    m1.position.y = 0.46;
    lod1.add(m1);
    const m2 = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.92, 6), mats.rustedIron);
    m2.position.y = 0.46;
    lod2.add(m2);
  } else if (name.includes('debris')) {
    for (let i = 0; i < 6; i++) {
      const chunk = new THREE.Mesh(
        new THREE.DodecahedronGeometry(0.06 + (i % 3) * 0.025, 0),
        i % 2 === 0 ? mats.wornConcreteFloor : mats.oldPaper,
      );
      chunk.position.set((i - 2.5) * 0.09, 0.05, ((i * 7) % 5 - 2) * 0.06);
      chunk.rotation.set(i * 0.7, i * 1.1, i * 0.4);
      lod0.add(chunk);
    }
    const m1 = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.1, 0.34), mats.wornConcreteFloor);
    m1.position.y = 0.05;
    lod1.add(m1);
    lod2.add(m1.clone());
  } else {
    // Crate / Desk / Container / Modular industrial prop
    const isContainer = name.includes('container');
    const w = isContainer ? 2.0 : 1.0;
    const h = isContainer ? 1.8 : 0.85;
    const d = isContainer ? 1.4 : 0.75;
    const box = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), isContainer ? mats.containerBlue : mats.agedWood);
    box.position.y = h * 0.5;
    lod0.add(box);
    const band = new THREE.Mesh(new THREE.BoxGeometry(w + 0.04, 0.08, d + 0.04), mats.rustedIron);
    band.position.y = h * 0.78;
    const baseRim = new THREE.Mesh(new THREE.BoxGeometry(w + 0.04, 0.08, d + 0.04), mats.darkIron);
    baseRim.position.y = 0.04;
    lod0.add(band, baseRim);
    lod1.add(box.clone());
    lod2.add(box.clone());
  }

  return createLodAsset(name, lod0, lod1, lod2, 7.0, 15.0);
}

