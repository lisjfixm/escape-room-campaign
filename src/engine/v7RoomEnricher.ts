import * as THREE from 'three';
import { CAMPAIGN_ROOMS } from '../game/campaignData';
import { RoomBounds } from '../game/collision';
import { InspectSpec, Vec3Tuple } from '../game/inspectCamera';
import { GameState, RoomId } from '../game/types';
import { ROOM_DENSITY_BLUEPRINTS } from '../game/v7Reinforcement';
import { createNarrativeWallPlaque } from './campaignProps';
import { MaterialLibrary } from './materials';
import { createCornerDebris } from './propKit';
import {
  addContactShadow,
  registerInspectable,
  registerInteractable,
} from './roomHelpers';
import { InteractableTarget } from './rooms/types';
import {
  createAmbientPickupVariantRig,
  createHiddenNicheVariantRig,
  createRepeatedPropVariant,
  createThemeSignatureProp,
  IndependentStateVariantRig,
} from './stateVariants';
import {
  applyChapterStructuralTrimKit,
  applyRoomDecalPlanes,
  ensureLightmapUV2,
} from './modular3dKit';
import { applyV8ModelCraftToRoom } from './v8ModelCraft';
import { applyV9ModelCraftToRoom } from './v9ModelCraft';
import { applyV10ModelCraftToRoom, updateV10AnimatedProps } from './v10ModelCraft';
import { applyV11ModelCraftToRoom, updateV11AnimatedProps } from './v11ModelCraft';
import { applyV12ModelCraftToRoom, updateV12AnimatedProps } from './v12ModelCraft';

export interface V7EnrichRoomParams {
  roomId: RoomId;
  group: THREE.Group;
  bounds: RoomBounds;
  interactables: InteractableTarget[];
  extraMats: THREE.Material[];
  mats: MaterialLibrary;
  isSoftwareGl: boolean;
  /** True for bespoke handcrafted L1 rooms 01-05 so we enrich cleanly without obstructing handcrafted props */
  isBespokeRoom?: boolean;
}

export interface V7RoomEnrichmentHandle {
  applyState: (state: GameState) => void;
  update: (dt: number, elapsed: number, state: GameState, playerPos: THREE.Vector3) => void;
}

function clamp(v: number, lo: number, hi: number): number {
  return Math.max(lo, Math.min(hi, v));
}

function hashRoom(str: string): number {
  let h = 2166136261 >>> 0;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

/**
 * Computes a guaranteed non-clipping close-up camera pose inside the room bounds
 * at least `minDist` meters from the target center (v7 Section 2.4).
 */
function computeSafeInspectCamera(
  target: Vec3Tuple,
  inwardNormal: Vec3Tuple,
  bounds: RoomBounds,
  minDist = 0.62,
): Vec3Tuple {
  const margin = 0.34;
  const cx = (bounds.minX + bounds.maxX) * 0.5;
  const cz = (bounds.minZ + bounds.maxZ) * 0.5;

  let nx = inwardNormal[0];
  let ny = inwardNormal[1];
  let nz = inwardNormal[2];
  const nLen = Math.hypot(nx, ny, nz);
  if (nLen < 0.001) {
    nx = cx - target[0];
    ny = 0.28;
    nz = cz - target[2];
  }
  const norm = Math.hypot(nx, ny, nz) || 1;
  nx /= norm;
  ny /= norm;
  nz /= norm;

  const dist = Math.max(minDist, 0.72);
  let camX = clamp(target[0] + nx * dist, bounds.minX + margin, bounds.maxX - margin);
  let camY = clamp(target[1] + ny * dist, 0.42, 2.35);
  let camZ = clamp(target[2] + nz * dist, bounds.minZ + margin, bounds.maxZ - margin);

  // If wall clamping pushed camera too close to target, pull toward room center
  const actualDist = Math.hypot(camX - target[0], camY - target[1], camZ - target[2]);
  if (actualDist < minDist * 0.85) {
    const dx = cx - target[0];
    const dz = cz - target[2];
    const dl = Math.hypot(dx, dz) || 1;
    camX = clamp(target[0] + (dx / dl) * dist, bounds.minX + margin, bounds.maxX - margin);
    camZ = clamp(target[2] + (dz / dl) * dist, bounds.minZ + margin, bounds.maxZ - margin);
    camY = clamp(Math.max(target[1] + 0.34, 0.78), 0.48, 2.25);
  }

  return [camX, camY, camZ];
}

/**
 * Enriches any room (all 47 rooms across L1-L6 + Hidden Archive) with v7 density,
 * independent geometric state variants (hidden niches + ambient pickups), 4-layer clues,
 * 3-variant repeated props, chapter theme props, corner debris, safe close-up inspect points,
 * and subtle proximity feedback glints.
 */
export function enrichRoomWithV7Density(params: V7EnrichRoomParams): V7RoomEnrichmentHandle {
  const { roomId, group, bounds, interactables, extraMats, mats, isBespokeRoom } = params;
  const spec = CAMPAIGN_ROOMS[roomId];
  const bp = ROOM_DENSITY_BLUEPRINTS[roomId];
  if (!spec || !bp) {
    return { applyState: () => {}, update: () => {} };
  }

  const seed = hashRoom(roomId);
  const W = bounds.maxX - bounds.minX;
  const D = bounds.maxZ - bounds.minZ;
  const cx = (bounds.minX + bounds.maxX) * 0.5;
  const cz = (bounds.minZ + bounds.maxZ) * 0.5;

  // Identify walls occupied by portals so we place niches & plaques away from doorways
  const portalSides = new Set(spec.connections.map((c) => c.side));
  const halfW = W * 0.5;
  const halfD = D * 0.5;

  const nicheRigs: Array<{ id: string; rig: IndependentStateVariantRig; glint?: THREE.Mesh }> = [];
  const pickupRigs: Array<{ id: string; rig: IndependentStateVariantRig; glint?: THREE.Mesh }> = [];

  // Shared subtle warm glint material (opacity animated strictly by player proximity)
  const glintMat = new THREE.MeshBasicMaterial({
    color: 0xe6c88a,
    transparent: true,
    opacity: 0,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  extraMats.push(glintMat);

  // ---------------------------------------------------------------------------
  // 1. Hidden Niches (2-3 per room, independent geometric `closed` / `open` variants)
  // ---------------------------------------------------------------------------
  bp.hiddenNiches.forEach((niche, idx) => {
    const rig = createHiddenNicheVariantRig(mats, extraMats, niche);

    // Offset away from doorway center if that wall has a portal
    const alongSign = idx % 2 === 0 ? 1 : -1;
    let x = cx;
    let y = niche.nicheKind === 'floor_grate' ? 0.008 : clamp(niche.heightY, 0.58, 1.55);
    let z = cz;
    let rotY = 0;
    let normal: Vec3Tuple = [0, 0.25, 1];

    if (niche.nicheKind === 'floor_grate') {
      const fx = clamp(cx + alongSign * Math.min(halfW * 0.48, 1.45), bounds.minX + 0.65, bounds.maxX - 0.65);
      const fz = clamp(cz + (idx === 0 ? -0.65 : 0.65), bounds.minZ + 0.65, bounds.maxZ - 0.65);
      x = fx;
      z = fz;
      y = 0.008;
      normal = [0, 0.92, alongSign * 0.35];
    } else {
      const wall = niche.wallSide;
      const safeSpanW = Math.max(0.55, halfW - 0.72);
      const safeSpanD = Math.max(0.55, halfD - 0.72);
      const offsetBias = portalSides.has(wall) ? alongSign * Math.max(1.05, safeSpanW * 0.58) : niche.offsetAlongWall * 0.65;

      if (wall === 'north') {
        x = clamp(cx + offsetBias, bounds.minX + 0.58, bounds.maxX - 0.58);
        z = bounds.minZ + 0.06;
        rotY = 0;
        normal = [0, 0.14, 1];
      } else if (wall === 'south') {
        x = clamp(cx + offsetBias, bounds.minX + 0.58, bounds.maxX - 0.58);
        z = bounds.maxZ - 0.06;
        rotY = Math.PI;
        normal = [0, 0.14, -1];
      } else if (wall === 'west') {
        x = bounds.minX + 0.06;
        z = clamp(cz + (portalSides.has(wall) ? alongSign * Math.max(1.0, safeSpanD * 0.55) : niche.offsetAlongWall * 0.55), bounds.minZ + 0.58, bounds.maxZ - 0.58);
        rotY = Math.PI / 2;
        normal = [1, 0.14, 0];
      } else {
        x = bounds.maxX - 0.06;
        z = clamp(cz + (portalSides.has(wall) ? alongSign * Math.max(1.0, safeSpanD * 0.55) : niche.offsetAlongWall * 0.55), bounds.minZ + 0.58, bounds.maxZ - 0.58);
        rotY = -Math.PI / 2;
        normal = [-1, 0.14, 0];
      }
    }

    rig.root.position.set(x, y, z);
    rig.root.rotation.y = rotY;
    group.add(rig.root);

    // Subtle proximity glint ring
    const glint = new THREE.Mesh(new THREE.RingGeometry(0.06, 0.085, 16), glintMat);
    if (niche.nicheKind === 'floor_grate') {
      glint.rotation.x = -Math.PI / 2;
      glint.position.set(0, 0.045, 0);
    } else {
      glint.position.set(0, 0, 0.07);
    }
    rig.root.add(glint);

    const targetPos: Vec3Tuple = [x, Math.max(0.18, y), z];
    const inspectSpec: InspectSpec = {
      id: `inspect_${niche.id}`,
      label: `檢視：${niche.label}`,
      caption: `${niche.label}——縫隙邊緣有反覆撬動留下的磨損痕跡。`,
      cameraPos: computeSafeInspectCamera(targetPos, normal, bounds, 0.65),
      target: targetPos,
      fov: 46,
    };

    registerInteractable(interactables, rig.hitBox, niche.id, `翻查：${niche.label}`, inspectSpec);
    nicheRigs.push({ id: niche.id, rig, glint });
  });

  // ---------------------------------------------------------------------------
  // 2. Ambient Pickups (3-4 per room, independent geometric `inplace` / `taken` variants)
  // ---------------------------------------------------------------------------
  const cornerAnchors: Array<[number, number]> = [
    [bounds.minX + 0.62, bounds.minZ + 0.68],
    [bounds.maxX - 0.62, bounds.minZ + 0.68],
    [bounds.minX + 0.62, bounds.maxZ - 0.68],
    [bounds.maxX - 0.62, bounds.maxZ - 0.68],
  ];

  bp.ambientPickups.forEach((item, idx) => {
    const rig = createAmbientPickupVariantRig(mats, extraMats, item);
    const [baseX, baseZ] = cornerAnchors[idx % cornerAnchors.length];
    const jitterX = (((seed >> (idx * 3)) & 7) - 3.5) * 0.06;
    const jitterZ = (((seed >> (idx * 3 + 2)) & 7) - 3.5) * 0.06;
    const px = clamp(baseX + jitterX, bounds.minX + 0.45, bounds.maxX - 0.45);
    const pz = clamp(baseZ + jitterZ, bounds.minZ + 0.45, bounds.maxZ - 0.45);
    const py = 0.015;

    rig.root.position.set(px, py, pz);
    rig.root.rotation.y = ((seed + idx * 97) % 360) * (Math.PI / 180);
    group.add(rig.root);

    const glint = new THREE.Mesh(new THREE.RingGeometry(0.055, 0.078, 16), glintMat);
    glint.rotation.x = -Math.PI / 2;
    glint.position.set(0, 0.025, 0);
    rig.root.add(glint);

    const targetPos: Vec3Tuple = [px, 0.08, pz];
    const inspectSpec: InspectSpec = {
      id: `inspect_${item.id}`,
      label: `檢視：${item.name}`,
      caption: `${item.name}——${item.description}`,
      cameraPos: computeSafeInspectCamera(targetPos, [cx - px, 0.85, cz - pz], bounds, 0.56),
      target: targetPos,
      fov: 42,
    };

    registerInteractable(interactables, rig.hitBox, item.id, `拾取：${item.shortName}`, inspectSpec);
    pickupRigs.push({ id: item.id, rig, glint });
  });

  // ---------------------------------------------------------------------------
  // 3. Extra V7 Clues mounted physically in room (non-hidden clues get plaques)
  // ---------------------------------------------------------------------------
  const hiddenClueIds = new Set(bp.hiddenNiches.map((n) => n.clueId).filter(Boolean));
  const physicalClues = bp.extraClues.filter((c) => !hiddenClueIds.has(c.id));
  const candidateWalls: Array<'north' | 'south' | 'east' | 'west'> = ['west', 'east', 'north', 'south'];

  physicalClues.forEach((clue, idx) => {
    const wall = candidateWalls[(seed + idx) % candidateWalls.length];
    let px = cx;
    let py = 1.38 + (idx % 2) * 0.12;
    let pz = cz;
    let rotY = 0;
    let normal: Vec3Tuple = [0, 0.04, 1];
    const sideShift = (idx % 2 === 0 ? -1 : 1) * Math.min(1.15, Math.max(0.55, Math.min(halfW, halfD) * 0.45));

    if (wall === 'north') {
      px = clamp(cx + sideShift, bounds.minX + 0.55, bounds.maxX - 0.55);
      pz = bounds.minZ + 0.04;
      rotY = 0;
      normal = [0, 0.04, 1];
    } else if (wall === 'south') {
      px = clamp(cx + sideShift, bounds.minX + 0.55, bounds.maxX - 0.55);
      pz = bounds.maxZ - 0.04;
      rotY = Math.PI;
      normal = [0, 0.04, -1];
    } else if (wall === 'west') {
      px = bounds.minX + 0.04;
      pz = clamp(cz + sideShift, bounds.minZ + 0.55, bounds.maxZ - 0.55);
      rotY = Math.PI / 2;
      normal = [1, 0.04, 0];
    } else {
      px = bounds.maxX - 0.04;
      pz = clamp(cz + sideShift, bounds.minZ + 0.55, bounds.maxZ - 0.55);
      rotY = -Math.PI / 2;
      normal = [-1, 0.04, 0];
    }

    const plaque = createNarrativeWallPlaque(
      extraMats,
      `[${clue.layer}] ${clue.title}`,
      clue.body.slice(0, 44),
      0.56,
      0.34,
      clue.layer === '環境' ? '#8ab89d' : clue.layer === '敘事' ? '#c8a974' : '#d6b472',
    );
    plaque.position.set(px, py, pz);
    plaque.rotation.y = rotY;
    plaque.name = `interactable_clue_${clue.id}`;
    group.add(plaque);

    const targetPos: Vec3Tuple = [px, py, pz];
    const inspectSpec: InspectSpec = {
      id: `inspect_clue_${clue.id}`,
      label: `細看：${clue.title}`,
      caption: `${clue.source}：${clue.body}`,
      cameraPos: computeSafeInspectCamera(targetPos, normal, bounds, 0.64),
      target: targetPos,
      fov: 44,
    };

    registerInteractable(
      interactables,
      plaque,
      `${roomId}__clue__${clue.id}`,
      `閱讀：${clue.title}`,
      inspectSpec,
    );
  });

  // ---------------------------------------------------------------------------
  // 4. Static Environmental Storytelling Density + Close-Up Inspect Points (10-18/room)
  //    - 3 distinct repeated prop variants (crate / drum / box)
  //    - 3-4 chapter theme signature props
  //    - Asymmetric corner debris piles
  // ---------------------------------------------------------------------------
  if (!isBespokeRoom) {
    // 4a. 3 repeated prop variants placed asymmetrically near perimeter corners
    const repKind: 'crate' | 'drum' | 'box' =
      spec.theme === 'sewer' || spec.theme === 'dock'
        ? 'drum'
        : spec.theme === 'precinct' || spec.theme === 'town'
          ? 'box'
          : 'crate';

    const repSlots: Array<[number, number, number]> = [
      [bounds.minX + 0.52, bounds.minZ + 0.55, 0.18],
      [bounds.maxX - 0.52, bounds.minZ + 0.62, -0.34],
      [bounds.maxX - 0.56, bounds.maxZ - 0.58, 0.42],
    ];
    repSlots.forEach(([rx, rz, rot], vIdx) => {
      const prop = createRepeatedPropVariant(repKind, vIdx, mats);
      prop.position.set(rx, 0, rz);
      prop.rotation.y = rot;
      group.add(prop);
      addContactShadow(group, mats, rx, rz, 0.34, 0.34);

      const targetPos: Vec3Tuple = [rx, 0.34, rz];
      registerInspectable(interactables, prop, {
        id: `inspect_${roomId}_rep_${vIdx}`,
        label: `觀察：舊${repKind === 'drum' ? '鐵桶' : repKind === 'box' ? '封存紙箱' : '木板箱'} #${vIdx + 1}`,
        caption: '表面覆滿浮灰、水漬與長期搬運留下的磕碰刮痕，已廢棄多時。',
        cameraPos: computeSafeInspectCamera(targetPos, [cx - rx, 0.6, cz - rz], bounds, 0.72),
        target: targetPos,
        fov: 46,
      });
    });

    // 4b. 3-4 chapter theme signature props along clear wall margins
    const themeSlots: Array<[number, number, number]> = [
      [bounds.minX + 0.48, cz - Math.min(0.85, halfD * 0.38), Math.PI * 0.45],
      [bounds.maxX - 0.48, cz + Math.min(0.85, halfD * 0.38), -Math.PI * 0.42],
      [cx - Math.min(0.95, halfW * 0.42), bounds.maxZ - 0.46, Math.PI * 0.92],
      [cx + Math.min(0.95, halfW * 0.42), bounds.minZ + 0.46, 0.14],
    ];
    const themePropCount = Math.min(bp.themeProps.length, 4);
    for (let i = 0; i < themePropCount; i++) {
      const [tx, tz, trot] = themeSlots[i];
      const themeProp = createThemeSignatureProp(spec.theme, i, mats);
      themeProp.position.set(tx, 0, tz);
      themeProp.rotation.y = trot;
      group.add(themeProp);
      addContactShadow(group, mats, tx, tz, 0.3, 0.3);

      const labelText = bp.themeProps[i] || `${spec.name}遺留物件`;
      const targetPos: Vec3Tuple = [tx, 0.45, tz];
      registerInspectable(interactables, themeProp, {
        id: `inspect_${roomId}_theme_${i}`,
        label: `檢視：${labelText}`,
        caption: `${labelText}——當年倉促撤離後被原樣棄置在${spec.name}牆邊。`,
        cameraPos: computeSafeInspectCamera(targetPos, [cx - tx, 0.5, cz - tz], bounds, 0.74),
        target: targetPos,
        fov: 46,
      });
    }
  }

  // 4c. Corner debris & detail inspect points (all 47 rooms, non-obstructive)
  const debrisCorners: Array<[number, number, string]> = [
    [bounds.minX + 0.34, bounds.minZ + 0.34, '西北牆角碎屑與乾涸水漬'],
    [bounds.maxX - 0.34, bounds.maxZ - 0.34, '東南牆角散落紙頁與灰堆'],
  ];
  debrisCorners.forEach(([dx, dz, desc], idx) => {
    const debris = createCornerDebris(mats, seed + idx * 41);
    debris.position.set(dx, 0, dz);
    debris.name = `static_corner_debris_${idx}`;
    group.add(debris);

    const targetPos: Vec3Tuple = [dx, 0.12, dz];
    registerInspectable(interactables, debris, {
      id: `inspect_${roomId}_debris_${idx}`,
      label: `檢視：${desc}`,
      caption: `${desc}，牆腳泛起潮氣霉斑與長期無人清掃的碎磚塵垢。`,
      cameraPos: computeSafeInspectCamera(targetPos, [cx - dx, 0.78, cz - dz], bounds, 0.62),
      target: targetPos,
      fov: 45,
    });
  });

  // ---------------------------------------------------------------------------
  // 5. State synchronization & subtle proximity glint feedback
  // ---------------------------------------------------------------------------
  // 8. Separate-Plane Weathered Decals (polygonOffset) + UV2 Lightmap Channel
  // ---------------------------------------------------------------------------
  if (!isBespokeRoom && !spec.isOutdoor) {
    applyChapterStructuralTrimKit(group, bounds, roomId, spec.theme, mats);
  }
  applyRoomDecalPlanes(group, bounds, roomId, spec.theme, extraMats);
  const v8Craft = applyV8ModelCraftToRoom({
    roomId,
    theme: spec.theme,
    isOutdoor: Boolean(spec.isOutdoor),
    isBespokeRoom: Boolean(isBespokeRoom),
    bounds,
    portalSides,
    group,
    mats,
    extraMats,
  });
  const v9Craft = applyV9ModelCraftToRoom({
    roomId,
    theme: spec.theme,
    isOutdoor: Boolean(spec.isOutdoor),
    isBespokeRoom: Boolean(isBespokeRoom),
    bounds,
    portalSides,
    group,
    mats,
  });
  const roomW = Math.max(3.6, bounds.maxX - bounds.minX);
  const roomD = Math.max(3.6, bounds.maxZ - bounds.minZ);
  const roomH = 3.1;
  const v10Animators = !spec.isOutdoor
    ? applyV10ModelCraftToRoom(group, spec.theme, roomW, roomH, roomD, mats)
    : [];
  const v11Animators = applyV11ModelCraftToRoom(group, spec.theme, roomW, roomH, roomD, mats);
  const v12Animators = applyV12ModelCraftToRoom(group, spec.theme, roomW, roomH, roomD, mats);
  ensureLightmapUV2(group);

  // ---------------------------------------------------------------------------
  let cachedState: GameState | null = null;
  const _tmpWorld = new THREE.Vector3();

  const applyState = (state: GameState) => {
    cachedState = state;
    const openedSet = new Set(state.openedNiches || []);
    const takenSet = new Set(state.ambientItems || []);

    for (const entry of nicheRigs) {
      const isOpen = openedSet.has(entry.id);
      entry.rig.setState(isOpen ? 'open' : 'closed');
      if (entry.glint) {
        entry.glint.visible = !isOpen;
      }
    }

    for (const entry of pickupRigs) {
      const isTaken = takenSet.has(entry.id);
      entry.rig.setState(isTaken ? 'taken' : 'inplace');
      if (entry.glint) {
        entry.glint.visible = !isTaken;
      }
    }
  };

  const update = (dt: number, elapsed: number, state: GameState, playerPos: THREE.Vector3) => {
    if (!cachedState) applyState(state);
    v8Craft.update(dt, elapsed);
    v9Craft.update(dt, elapsed);
    if (v10Animators.length > 0) {
      updateV10AnimatedProps(v10Animators, elapsed, false);
    }
    if (v11Animators.length > 0) {
      updateV11AnimatedProps(v11Animators, elapsed, false);
    }
    if (v12Animators.length > 0) {
      updateV12AnimatedProps(v12Animators, elapsed, false);
    }
    // Gentle proximity shimmer only when player approaches within 2.5m of an unopened niche / pickup
    let closest = 99;
    for (const entry of nicheRigs) {
      if (!entry.glint?.visible) continue;
      entry.rig.root.getWorldPosition(_tmpWorld);
      const d = _tmpWorld.distanceTo(playerPos);
      if (d < closest) closest = d;
    }
    for (const entry of pickupRigs) {
      if (!entry.glint?.visible) continue;
      entry.rig.root.getWorldPosition(_tmpWorld);
      const d = _tmpWorld.distanceTo(playerPos);
      if (d < closest) closest = d;
    }
    if (closest < 2.6) {
      const prox = 1 - closest / 2.6;
      const pulse = 0.55 + 0.45 * Math.sin(elapsed * 2.8);
      glintMat.opacity = clamp(prox * 0.28 * pulse, 0, 0.28);
    } else {
      glintMat.opacity = 0;
    }
  };

  return { applyState, update };
}
