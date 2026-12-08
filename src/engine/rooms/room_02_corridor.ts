import * as THREE from 'three';
import { MaterialLibrary } from '../materials';
import {
  addContactShadow,
  applyWorldWallUVs,
  createBarredDoor,
  createKeyModel,
  createWallWithDoorway,
  disposeRoomGeometries,
  registerInspectable,
  registerInteractable,
} from '../roomHelpers';
import {
  addArchitecturalTrim,
  addFloorPuddle,
  createBeveledPanel,
  createCagedWallSconce,
  createCardboardBox,
  createCornerDebris,
  createEnamelPlaque,
  createFireExtinguisher,
  createIndustrialHangingLamp,
  createIndustrialPipeRun,
  createMopBucketSet,
  createRustedDrum,
  createSlattedCrate,
  createWallVentGrille,
} from '../propKit';
import { createVolumetricCone, createWaterDripSystem } from '../fxKit';
import { BuiltRoom, InteractableTarget } from './types';
import { cardinalOutwardNormal } from '../../game/roomConnection';
import { GameState } from '../../game/types';
import { isPointInLightZone } from '../../game/collision';

const _patrolDir = new THREE.Vector3();
const _downAxis = new THREE.Vector3(0, -1, 0);

/**
 * Room 2: room_02_corridor — 走廊・梯間 (3.0m E-W × 12.0m N-S × 3.0m H)
 */
export function buildRoom02Corridor(
  mats: MaterialLibrary,
  isSoftwareGl: boolean,
): BuiltRoom {
  const group = new THREE.Group();
  group.name = 'room_02_corridor';
  const interactables: InteractableTarget[] = [];
  const extraMats: THREE.Material[] = [];

  const W = 3.0; // X: -1.5 .. +1.5
  const D = 12.0; // Z: -6.0 .. +6.0
  const H = 3.0;
  const wallT = 0.2;

  // --- Floor (M6 linoleum) & Ceiling with Exposed Beams & Pipes ---
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(W, D), mats.linoleum);
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  floor.name = 'static_corridor_floor';
  group.add(floor);

  const ceiling = new THREE.Mesh(new THREE.PlaneGeometry(W, D), mats.corridorPlaster);
  ceiling.rotation.x = Math.PI / 2;
  ceiling.position.y = H;
  ceiling.name = 'static_corridor_ceiling';
  group.add(ceiling);

  // Architectural floor baseboards, corner guards & ceiling beams (leave East storage doorway clear)
  addArchitecturalTrim(group, mats, W, D, H, { north: true, south: true, east: true });

  // Structural cross-beams every 2.4m along ceiling + iron wall knee-braces & pipe hangers
  for (let bz = -4.8; bz <= 4.8; bz += 2.4) {
    const beam = new THREE.Mesh(new THREE.BoxGeometry(W, 0.18, 0.22), mats.concreteTrim);
    beam.position.set(0, H - 0.09, bz);
    beam.name = 'static_ceiling_beam';
    group.add(beam);

    // Paired forged-iron diagonal knee-braces anchoring beam ends into East & West upper walls
    for (const side of [-1, 1]) {
      const brace = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.36, 0.075), mats.darkIron);
      brace.position.set(side * (W / 2 - 0.14), H - 0.27, bz);
      brace.rotation.z = side * 0.72;
      group.add(brace);

      // Vertical threaded hanger rod + saddle collar supporting overhead gas & copper pipes
      const hangerRod = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.22, 6), mats.darkIron);
      hangerRod.position.set(side * 1.22, H - 0.16, bz);
      group.add(hangerRod);
      const hangerCollar = new THREE.Mesh(
        new THREE.TorusGeometry(side > 0 ? 0.044 : 0.03, 0.007, 6, 10),
        mats.rustedIron,
      );
      hangerCollar.position.set(side * 1.22, side > 0 ? H - 0.26 : H - 0.24, bz);
      group.add(hangerCollar);
    }
  }
  const gasPipe = createIndustrialPipeRun(mats, D - 0.2, 0.036, true, false);
  gasPipe.rotation.set(Math.PI / 2, 0, Math.PI);
  gasPipe.position.set(1.22, H - 0.26, 0);
  group.add(gasPipe);

  const copperPipe = createIndustrialPipeRun(mats, D - 0.2, 0.022, false, true);
  copperPipe.rotation.x = Math.PI / 2;
  copperPipe.position.set(-1.22, H - 0.24, 0);
  group.add(copperPipe);

  // Sagging overhead black power conduit cable along corridor ceiling
  const cablePts: THREE.Vector3[] = [];
  for (let i = 0; i <= 10; i++) {
    const z = -5.4 + i * 1.08;
    const sag = i % 2 === 0 ? 0 : 0.11;
    cablePts.push(new THREE.Vector3(-0.98, H - 0.28 - sag, z));
  }
  const overheadCable = new THREE.Mesh(
    new THREE.TubeGeometry(new THREE.CatmullRomCurve3(cablePts), 36, 0.011, 6, false),
    mats.agedRubber,
  );
  group.add(overheadCable);

  // Close-up inspect hitbox on overhead ceiling beams, gas pipe & conduit cables (inspect_pipe)
  const pipeInspectHit = new THREE.Mesh(
    new THREE.BoxGeometry(0.55, 0.45, 2.2),
    new THREE.MeshBasicMaterial({ visible: false }),
  );
  pipeInspectHit.position.set(1.12, H - 0.24, -0.5);
  group.add(pipeInspectHit);
  registerInspectable(interactables, pipeInspectHit, {
    id: 'inspect_pipe',
    label: '天花板走線與煤氣管',
    target: [1.18, H - 0.24, -0.5],
    cameraPos: [0.12, 1.98, 0.15],
    fov: 48,
    caption: '橫跨長廊頂部的生鏽煤氣管與下垂老舊電線，管壁佈滿水漬與灰垢。',
  });

  // --- Split-height East & West Walls (1.2m dark green glazed tiles + wood/concrete wainscot rail + 1.8m grey-blue plaster) ---
  // West wall is continuous; East wall has a real 0.9m x 2.1m doorway cutout at z = -2.35 leading to room_06_storage!
  const storageDoorZ = -2.35;
  const storageDoorW = 0.9;
  const storageDoorH = 2.1;
  for (const side of [-1, 1]) {
    const xPos = side * (W / 2 + wallT / 2);
    if (side < 0) {
      const lowerWall = new THREE.Mesh(new THREE.BoxGeometry(wallT, 1.2, D + wallT), mats.corridorTile);
      lowerWall.position.set(xPos, 0.6, 0);
      lowerWall.receiveShadow = true;
      lowerWall.name = 'static_wall_west_tile';
      group.add(lowerWall);

      const wainscot = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.055, D), mats.concreteTrim);
      wainscot.position.set(side * (W / 2 - 0.018), 1.2, 0);
      group.add(wainscot);

      const upperWall = new THREE.Mesh(
        applyWorldWallUVs(new THREE.BoxGeometry(wallT, H - 1.2, D + wallT), 0, 1.2 + (H - 1.2) / 2),
        mats.corridorPlaster,
      );
      upperWall.position.set(xPos, 1.2 + (H - 1.2) / 2, 0);
      upperWall.receiveShadow = true;
      upperWall.name = 'static_wall_west_plaster';
      group.add(upperWall);
    } else {
      // Split East wall cleanly around storageDoorZ (-2.80 .. -1.90)
      const zMin = -D / 2 - wallT / 2;
      const zMax = D / 2 + wallT / 2;
      const doorStart = storageDoorZ - storageDoorW / 2;
      const doorEnd = storageDoorZ + storageDoorW / 2;
      const segs: [number, number][] = [
        [zMin, doorStart],
        [doorEnd, zMax],
      ];
      segs.forEach(([s0, s1], idx) => {
        const len = s1 - s0;
        const cz = (s0 + s1) / 2;
        const lowerSeg = new THREE.Mesh(new THREE.BoxGeometry(wallT, 1.2, len), mats.corridorTile);
        lowerSeg.position.set(xPos, 0.6, cz);
        lowerSeg.receiveShadow = true;
        lowerSeg.name = `static_wall_east_tile_${idx}`;
        group.add(lowerSeg);

        const trimStart = Math.max(-D / 2, s0);
        const trimEnd = Math.min(D / 2, s1);
        if (trimEnd - trimStart > 0.05) {
          const wainscotSeg = new THREE.Mesh(
            new THREE.BoxGeometry(0.045, 0.055, trimEnd - trimStart),
            mats.concreteTrim,
          );
          wainscotSeg.position.set(W / 2 - 0.018, 1.2, (trimStart + trimEnd) / 2);
          group.add(wainscotSeg);
        }

        const upperSeg = new THREE.Mesh(
          applyWorldWallUVs(new THREE.BoxGeometry(wallT, H - 1.2, len), cz, 1.2 + (H - 1.2) / 2),
          mats.corridorPlaster,
        );
        upperSeg.position.set(xPos, 1.2 + (H - 1.2) / 2, cz);
        upperSeg.receiveShadow = true;
        upperSeg.name = `static_wall_east_plaster_${idx}`;
        group.add(upperSeg);
      });

      // Lintel above East storage doorway (y = 2.1 .. H)
      const lintelH = H - storageDoorH;
      const eastLintel = new THREE.Mesh(
        applyWorldWallUVs(
          new THREE.BoxGeometry(wallT, lintelH, storageDoorW + 0.02),
          storageDoorZ,
          storageDoorH + lintelH / 2,
        ),
        mats.corridorPlaster,
      );
      eastLintel.position.set(xPos, storageDoorH + lintelH / 2, storageDoorZ);
      eastLintel.receiveShadow = true;
      eastLintel.name = 'static_wall_east_lintel';
      group.add(eastLintel);
    }
  }

  // --- North End Wall with End Gate Portal to room_03_guard ---
  const northWall = createWallWithDoorway(
    W + wallT,
    H,
    wallT,
    0,
    0.9,
    2.1,
    mats.corridorPlaster,
    'static_wall_north',
  );
  northWall.position.set(0, 0, -D / 2 - wallT / 2);
  group.add(northWall);

  const endGateRig = createBarredDoor(mats, 'portal_end_gate', true);
  endGateRig.root.position.set(0, 0, -D / 2 - 0.02);
  group.add(endGateRig.root);
  registerInteractable(interactables, endGateRig.hitBox, 'end_gate', '盡頭生鐵門（往警衛值班室）');

  // --- South End Wall with Entry Cell Door synced with room_01_cell ---
  const southWall = createWallWithDoorway(
    W + wallT,
    H,
    wallT,
    0,
    0.9,
    2.1,
    mats.blockWall,
    'static_wall_south',
  );
  southWall.position.set(0, 0, D / 2 + wallT / 2);
  group.add(southWall);

  const cellEntryRig = createBarredDoor(mats, 'portal_cell_entry', false);
  cellEntryRig.root.position.set(0, 0, D / 2 + 0.02);
  cellEntryRig.root.rotation.y = Math.PI;
  cellEntryRig.doorPivot.rotation.y = Math.PI * 0.5; // synced open
  group.add(cellEntryRig.root);
  registerInteractable(interactables, cellEntryRig.hitBox, 'door_cell_entry', '返回單人牢房');

  // Bolted steel threshold plates at North, South, and East branch doorways
  for (const tz of [-D / 2 + 0.05, D / 2 - 0.05]) {
    const sillPlate = new THREE.Mesh(createBeveledPanel(0.96, 0.014, 0.13, 0.006, 0.003), mats.darkIron);
    sillPlate.position.set(0, 0.007, tz);
    group.add(sillPlate);
  }
  const storageSill = new THREE.Mesh(createBeveledPanel(0.13, 0.014, 0.96, 0.006, 0.003), mats.darkIron);
  storageSill.position.set(W / 2 - 0.05, 0.007, storageDoorZ);
  group.add(storageSill);

  // --- Decorative Barred Cell Doors + Enamel Cell Number Plaques along both sides ---
  const decorZ = [3.2, 0.8];
  decorZ.forEach((dz, idx) => {
    const dEast = createBarredDoor(mats, `static_decor_cell_east_${idx}`, false);
    dEast.root.position.set(W / 2 - 0.02, 0, dz);
    dEast.root.rotation.y = -Math.PI / 2;
    group.add(dEast.root);

    const plaqueE = createEnamelPlaque(mats, extraMats, `B-0${idx + 1}`, '禁閉室', 0.28, 0.12, 'cell');
    plaqueE.rotation.y = -Math.PI / 2;
    plaqueE.position.set(W / 2 - 0.02, 2.24, dz);
    group.add(plaqueE);
    if (idx === 0) {
      registerInspectable(interactables, plaqueE, {
        id: 'inspect_door_row',
        label: '兩排牢門與 B-01 編號牌',
        target: [W / 2 - 0.02, 1.75, dz],
        cameraPos: [0.22, 1.65, dz - 0.65],
        fov: 50,
        caption: '走廊兩側成排的鏽鐵欄杆門與搪瓷編號牌，門框滿佈歷年抓痕。',
      });
    }
  });
  const dWest = createBarredDoor(mats, 'static_decor_cell_west_0', false);
  dWest.root.position.set(-W / 2 + 0.02, 0, 3.2);
  dWest.root.rotation.y = Math.PI / 2;
  group.add(dWest.root);

  const plaqueW = createEnamelPlaque(mats, extraMats, 'B-05', '隔離牢房', 0.28, 0.12, 'cell');
  plaqueW.rotation.y = Math.PI / 2;
  plaqueW.position.set(-W / 2 + 0.02, 2.24, 3.2);
  group.add(plaqueW);

  // Warning Plaque above North End Gate + Institutional Poster on West Wall
  const gatePlaque = createEnamelPlaque(mats, extraMats, '值班室', '未經許可禁止通行', 0.44, 0.16, 'warning');
  gatePlaque.position.set(0, 2.34, -D / 2 + 0.02);
  group.add(gatePlaque);

  const corridorPoster = new THREE.Mesh(new THREE.PlaneGeometry(0.45, 0.65), mats.prisonRulesPoster);
  corridorPoster.rotation.y = Math.PI / 2;
  corridorPoster.position.set(-W / 2 + 0.015, 1.62, 1.68);
  group.add(corridorPoster);

  // Alternating Unpowered/Dead Caged Bulkhead Wall Sconces (dark glass) + Ventilation Grille
  for (const [sx, sz] of [
    [-1, 1.9],
    [1, -0.4],
    [-1, -3.1],
    [1, -4.8],
  ]) {
    const sconce = createCagedWallSconce(mats, extraMats, 0x000000, 0);
    sconce.position.set(sx * (W / 2 - 0.03), 2.32, sz);
    sconce.rotation.y = sx < 0 ? Math.PI / 2 : -Math.PI / 2;
    group.add(sconce);
  }
  const corrVent = createWallVentGrille(mats, 0.52, 0.28);
  corrVent.rotation.y = -Math.PI / 2;
  corrVent.position.set(W / 2 - 0.02, 2.48, 2.0);
  group.add(corrVent);

  // Red Fire Extinguisher mounted beside hydrant box (West wall, z = -2.65)
  const extinguisher = createFireExtinguisher(mats);
  extinguisher.position.set(-W / 2 + 0.14, 0.88, -2.68);
  extinguisher.rotation.y = Math.PI / 2;
  group.add(extinguisher);

  // Janitor Mop Bucket + Leaning Mop beside the hiding closet (West wall, z = 1.25)
  createMopBucketSet(mats, group, -1.16, 1.32);

  // Stacked Supply Crates + Rusted Drum + Cardboard Box tucked in corridor corners (off main path)
  const crateN = createSlattedCrate(mats, 0.52, 0.46, 0.46);
  crateN.position.set(-1.12, 0, -5.35);
  crateN.rotation.y = 0.14;
  addContactShadow(group, mats, -1.12, -5.35, 0.34, 0.34);
  group.add(crateN);
  const cardTop = createCardboardBox(mats, 0.36, 0.28, 0.34);
  cardTop.position.set(-1.1, 0.46, -5.32);
  cardTop.rotation.y = -0.22;
  group.add(cardTop);

  const drumNE = createRustedDrum(mats, false);
  drumNE.position.set(1.12, 0, -5.35);
  addContactShadow(group, mats, 1.12, -5.35, 0.32, 0.32);
  group.add(drumNE);

  // Reflective damp puddles, leaking overhead pipe water drips & scattered floor rubble along walls
  addFloorPuddle(group, mats, -0.58, 2.45, 0.52, 0.72, 0.2);
  addFloorPuddle(group, mats, 0.45, -2.4, 0.58, 0.85, -0.15);
  const corrDrip1 = createWaterDripSystem(extraMats, 0.45, H - 0.28, -2.4, 0.01, 3.1, 0.6);
  group.add(corrDrip1.group);
  const corrDrip2 = createWaterDripSystem(extraMats, -0.58, H - 0.26, 2.45, 0.01, 3.9, 2.2);
  group.add(corrDrip2.group);
  const corrDebris1 = createCornerDebris(mats, 31);
  corrDebris1.position.set(1.15, 0, 4.4);
  group.add(corrDebris1);
  // Scattered crumpled newspaper & cigarette butts on corridor floor (inspect_debris)
  const floorPaper = new THREE.Mesh(new THREE.PlaneGeometry(0.28, 0.22), mats.oldPaper);
  floorPaper.rotation.x = -Math.PI / 2;
  floorPaper.rotation.z = 0.42;
  floorPaper.position.set(0.95, 0.012, 4.22);
  group.add(floorPaper);
  for (let cb = 0; cb < 4; cb++) {
    const butt = new THREE.Mesh(new THREE.CylinderGeometry(0.005, 0.005, 0.032, 6), mats.oldPaper);
    butt.rotation.z = Math.PI / 2;
    butt.rotation.y = cb * 1.1;
    butt.position.set(0.88 + cb * 0.07, 0.008, 4.35 + (cb % 2) * 0.08);
    group.add(butt);
  }
  registerInspectable(interactables, floorPaper, {
    id: 'inspect_debris',
    label: '地面碎屑與菸蒂',
    target: [1.05, 0.04, 4.32],
    cameraPos: [0.46, 0.62, 3.92],
    fov: 44,
    caption: '翹起的油地氈邊堆積著碎磚、菸蒂與泛黃舊報紙殘片。',
  });
  const corrDebris2 = createCornerDebris(mats, 47);
  corrDebris2.position.set(-1.12, 0, -3.35);
  group.add(corrDebris2);

  // --- Cork Bulletin Board + Patrol Route Map + Duty Roster (East Wall, z = -1.6) ---
  const boardGroup = new THREE.Group();
  boardGroup.name = 'clue_duty_roster_board';
  boardGroup.position.set(W / 2 - 0.04, 1.52, -1.6);
  boardGroup.rotation.y = -Math.PI / 2;
  const corkFrame = new THREE.Mesh(createBeveledPanel(1.12, 0.8, 0.048, 0.015, 0.008), mats.agedWood);
  boardGroup.add(corkFrame);
  const corkInner = new THREE.Mesh(new THREE.BoxGeometry(1.02, 0.7, 0.014), mats.cardboard);
  corkInner.position.z = 0.022;
  boardGroup.add(corkInner);
  const rosterPaper = new THREE.Mesh(new THREE.PlaneGeometry(0.46, 0.58), mats.dutyRoster);
  rosterPaper.position.set(-0.22, 0, 0.032);
  boardGroup.add(rosterPaper);
  const patrolPaper = new THREE.Mesh(new THREE.PlaneGeometry(0.42, 0.5), mats.oldPaper);
  patrolPaper.position.set(0.25, -0.02, 0.032);
  patrolPaper.rotation.z = -0.06;
  boardGroup.add(patrolPaper);
  for (const [px, py] of [[-0.22, 0.25], [0.25, 0.2], [-0.42, -0.24]]) {
    const pin = new THREE.Mesh(new THREE.SphereGeometry(0.011, 8, 6), mats.redIron);
    pin.position.set(px, py, 0.036);
    boardGroup.add(pin);
  }
  group.add(boardGroup);
  registerInteractable(interactables, corkFrame, 'clue_duty_roster', '檢視告示板值班表與巡邏圖', {
    id: 'inspect_duty_roster_close',
    label: '軟木告示板值班表',
    target: [W / 2 - 0.04, 1.52, -1.6],
    cameraPos: [W / 2 - 0.78, 1.52, -1.55],
    fov: 46,
    caption: '巡邏間隔 10 秒，可躲西側木壁櫥；斷鑰後半截掉入地溝，消防栓內備有麻繩。',
    recordClueId: 'clue_duty_roster',
  });

  // --- Key Rack Board + Chained Padlock + Guard Key (East Wall, z = -3.7) ---
  const keyBoardGroup = new THREE.Group();
  keyBoardGroup.name = 'interactable_key_board';
  keyBoardGroup.position.set(W / 2 - 0.04, 1.46, -3.7);
  keyBoardGroup.rotation.y = -Math.PI / 2;
  const rackWood = new THREE.Mesh(createBeveledPanel(0.7, 0.54, 0.04, 0.016, 0.008), mats.agedWood);
  keyBoardGroup.add(rackWood);

  // Curved brass J-hooks row
  for (let i = -2; i <= 2; i++) {
    const hookCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(i * 0.12, 0.08, 0.018),
      new THREE.Vector3(i * 0.12, 0.075, 0.052),
      new THREE.Vector3(i * 0.12, 0.095, 0.058),
    ]);
    const hPin = new THREE.Mesh(new THREE.TubeGeometry(hookCurve, 8, 0.0055, 6, false), mats.rustedIron);
    keyBoardGroup.add(hPin);
  }

  // Guard key hanging on middle hook
  const guardKeyMesh = createKeyModel(mats, mats.agedBrass, 'full');
  guardKeyMesh.name = 'interactable_guard_key_inplace';
  guardKeyMesh.rotation.z = -Math.PI / 2;
  guardKeyMesh.position.set(0, 0.02, 0.05);
  keyBoardGroup.add(guardKeyMesh);
  registerInteractable(interactables, guardKeyMesh, 'guard_key', '值班室鑰匙');

  // Chain & Padlock bar locking the key rack
  const chainBar = new THREE.Mesh(createBeveledPanel(0.58, 0.03, 0.024, 0.006, 0.003), mats.rustedIron);
  chainBar.position.set(0, -0.03, 0.065);
  keyBoardGroup.add(chainBar);

  const padlockGroup = new THREE.Group();
  padlockGroup.name = 'interactable_board_padlock';
  padlockGroup.position.set(0.18, -0.055, 0.078);
  const padBody = new THREE.Mesh(createBeveledPanel(0.056, 0.068, 0.024, 0.01, 0.005), mats.agedBrass);
  padlockGroup.add(padBody);
  const padCore = new THREE.Mesh(new THREE.CylinderGeometry(0.009, 0.009, 0.026, 10), mats.darkIron);
  padCore.rotation.x = Math.PI / 2;
  padCore.position.y = -0.008;
  padlockGroup.add(padCore);
  const padShackle = new THREE.Mesh(new THREE.TorusGeometry(0.02, 0.0055, 8, 14, Math.PI), mats.rustedIron);
  padShackle.position.y = 0.034;
  padlockGroup.add(padShackle);
  keyBoardGroup.add(padlockGroup);

  const padlockHit = new THREE.Mesh(
    new THREE.BoxGeometry(0.72, 0.56, 0.18),
    new THREE.MeshBasicMaterial({ visible: false }),
  );
  keyBoardGroup.add(padlockHit);
  registerInteractable(interactables, padlockHit, 'board_padlock', '鑰匙板掛鎖與值班室鑰匙', {
    id: 'inspect_hook_wall',
    label: '鑰匙掛板與牆上鐵鉤',
    target: [W / 2 - 0.04, 1.46, -3.7],
    cameraPos: [W / 2 - 0.72, 1.48, -3.52],
    fov: 44,
    caption: '舊松木掛板釘有一排彎曲鐵鉤，值班室鑰匙被生鏽鐵鏈與黃銅掛鎖鎖住。',
  });
  group.add(keyBoardGroup);

  // --- Paneled Wooden Hiding Closet with Cornice Crown & Brass Hinges (West Wall, z = 0.4) ---
  const closetGroup = new THREE.Group();
  closetGroup.name = 'interactable_closet';
  closetGroup.position.set(-W / 2 + 0.34, 0, 0.4);
  addContactShadow(group, mats, -W / 2 + 0.34, 0.4, 0.38, 0.46);

  const cBack = new THREE.Mesh(new THREE.BoxGeometry(0.05, 2.05, 0.84), mats.darkWood);
  cBack.position.set(-0.3, 1.025, 0);
  closetGroup.add(cBack);
  for (const sz of [-0.4, 0.4]) {
    const cSide = new THREE.Mesh(createBeveledPanel(0.64, 2.05, 0.05, 0.008, 0.005), mats.agedWood);
    cSide.position.set(0, 1.025, sz);
    closetGroup.add(cSide);
  }
  const cTop = new THREE.Mesh(createBeveledPanel(0.72, 0.068, 0.92, 0.014, 0.01), mats.agedWood);
  cTop.position.set(0.02, 2.06, 0);
  closetGroup.add(cTop);
  const cPlinth = new THREE.Mesh(createBeveledPanel(0.66, 0.09, 0.86, 0.008, 0.005), mats.darkWood);
  cPlinth.position.set(0, 0.045, 0);
  closetGroup.add(cPlinth);

  const closetDoorPivot = new THREE.Group();
  closetDoorPivot.position.set(0.32, 0, -0.38);
  const closetDoor = new THREE.Mesh(createBeveledPanel(0.042, 1.96, 0.76, 0.01, 0.005), mats.agedWood);
  closetDoor.position.set(0, 1.02, 0.38);
  closetDoor.castShadow = true;
  closetDoorPivot.add(closetDoor);
  // Two recessed decorative panel moldings + louvered ventilation slats on closet door
  for (const py of [0.56, 1.48]) {
    const inset = new THREE.Mesh(createBeveledPanel(0.018, 0.72, 0.56, 0.014, 0.005), mats.darkWood);
    inset.position.set(0.02, py, 0.38);
    closetDoorPivot.add(inset);
  }
  const knobPlate = new THREE.Mesh(createBeveledPanel(0.01, 0.14, 0.044, 0.008, 0.003), mats.agedBrass);
  knobPlate.position.set(0.024, 1.0, 0.68);
  closetDoorPivot.add(knobPlate);
  const closetKnob = new THREE.Mesh(new THREE.SphereGeometry(0.025, 12, 10), mats.agedBrass);
  closetKnob.position.set(0.052, 1.0, 0.68);
  closetDoorPivot.add(closetKnob);
  closetGroup.add(closetDoorPivot);
  registerInteractable(interactables, closetDoor, 'closet', '舊木壁櫥（可開啟／躲藏）');
  group.add(closetGroup);

  // --- Red Stamped Hydrant Cabinet with Recessed Glass & Hidden Coiled Rope (West Wall, z = -1.9) ---
  const hydrantGroup = new THREE.Group();
  hydrantGroup.name = 'interactable_hydrant';
  hydrantGroup.position.set(-W / 2 + 0.14, 1.28, -1.9);
  const hydBody = new THREE.Mesh(createBeveledPanel(0.24, 0.68, 0.52, 0.018, 0.008), mats.redIron);
  hydrantGroup.add(hydBody);

  // Rope coiled inside hydrant
  const ropeMesh = new THREE.Group();
  ropeMesh.name = 'interactable_rope_inplace';
  for (let r = 0; r < 4; r++) {
    const coil = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.017, 8, 18), mats.strawMat);
    coil.rotation.y = Math.PI / 2;
    coil.position.set(0.05 + r * 0.012, -0.07 + r * 0.018, 0);
    ropeMesh.add(coil);
  }
  const ropeHit = new THREE.Mesh(
    new THREE.BoxGeometry(0.16, 0.28, 0.28),
    new THREE.MeshBasicMaterial({ visible: false }),
  );
  ropeHit.position.set(0.08, -0.06, 0);
  ropeMesh.add(ropeHit);
  hydrantGroup.add(ropeMesh);
  registerInteractable(interactables, ropeHit, 'rope', '舊麻繩');

  const hydDoorPivot = new THREE.Group();
  hydDoorPivot.position.set(0.13, 0, -0.25);
  const hydDoor = new THREE.Mesh(createBeveledPanel(0.032, 0.64, 0.5, 0.014, 0.006), mats.redIron);
  hydDoor.position.set(0, 0, 0.25);
  hydDoorPivot.add(hydDoor);
  const hydWindow = new THREE.Mesh(new THREE.PlaneGeometry(0.32, 0.36), mats.oldGlass);
  hydWindow.rotation.y = Math.PI / 2;
  hydWindow.position.set(0.018, 0.06, 0.25);
  hydDoorPivot.add(hydWindow);
  const hydHandle = new THREE.Mesh(new THREE.TorusGeometry(0.025, 0.006, 6, 12, Math.PI), mats.agedBrass);
  hydHandle.position.set(0.022, 0, 0.44);
  hydHandle.rotation.z = -Math.PI / 2;
  hydDoorPivot.add(hydHandle);
  hydrantGroup.add(hydDoorPivot);
  registerInteractable(interactables, hydDoor, 'hydrant', '消防栓箱');
  group.add(hydrantGroup);

  // --- Cast-Iron Stair Door with Peephole Clue (West Wall, z = -4.2) ---
  const stairRig = createBarredDoor(mats, 'interactable_stair_door', true);
  stairRig.root.position.set(-W / 2 + 0.02, 0, -4.2);
  stairRig.root.rotation.y = Math.PI / 2;
  group.add(stairRig.root);
  registerInteractable(interactables, stairRig.hitBox, 'stair_door', '樓梯鐵門與觀察孔');

  // --- Optional L1 Branch Door: East Wall Storage Room Portal (z = -2.35, ajar into room_06_storage) ---
  const storageDoorRig = createBarredDoor(mats, 'portal_to_storage', true);
  storageDoorRig.root.position.set(W / 2 - 0.02, 0, -2.35);
  storageDoorRig.root.rotation.y = -Math.PI / 2;
  storageDoorRig.doorPivot.rotation.y = Math.PI * 0.52;
  group.add(storageDoorRig.root);
  registerInteractable(interactables, storageDoorRig.hitBox, 'door_to_storage', '備品儲藏室（分支房）');

  const storagePlaque = createEnamelPlaque(mats, extraMats, '備品儲藏室', '分支探索・06 號房', 0.34, 0.15, 'dark');
  storagePlaque.rotation.y = -Math.PI / 2;
  storagePlaque.position.set(W / 2 - 0.04, 2.24, -2.35);
  group.add(storagePlaque);

  // --- Electrical Wall Box with Warning Plaque (East Wall, z = -4.9, inspect_electrical) ---
  const elecGroup = new THREE.Group();
  elecGroup.position.set(W / 2 - 0.08, 1.5, -4.9);
  const elecBox = new THREE.Mesh(createBeveledPanel(0.16, 0.48, 0.38, 0.012, 0.005), mats.darkIron);
  elecBox.name = 'inspect_electrical';
  elecGroup.add(elecBox);
  const elecSign = createEnamelPlaque(mats, extraMats, '高壓電箱', '220V 勿觸', 0.24, 0.12, 'warning');
  elecSign.rotation.y = -Math.PI / 2;
  elecSign.position.set(-0.086, 0.08, 0);
  elecGroup.add(elecSign);
  group.add(elecGroup);
  registerInspectable(interactables, elecBox, {
    id: 'inspect_electrical',
    label: '走廊電箱與標籤',
    target: [W / 2 - 0.12, 1.5, -4.9],
    cameraPos: [W / 2 - 0.72, 1.5, -4.74],
    fov: 44,
    caption: '老舊生鏽的走廊配電箱，箱蓋貼著褪色的高壓警告標籤。',
  });

  // --- Floor Trench & Liftable Iron Floor Grate + Half Key 2 (Center-East floor, z = 1.9) ---
  const grateGroup = new THREE.Group();
  grateGroup.name = 'interactable_floor_grate';
  grateGroup.position.set(0.65, 0.01, 1.9);

  const trenchWell = new THREE.Mesh(
    new THREE.BoxGeometry(0.56, 0.08, 0.78),
    new THREE.MeshStandardMaterial({ color: 0x161918, roughness: 0.95 }),
  );
  trenchWell.position.y = -0.025;
  extraMats.push(trenchWell.material as THREE.Material);
  grateGroup.add(trenchWell);

  const halfKey2Mesh = createKeyModel(mats, mats.agedBrass, 'back');
  halfKey2Mesh.name = 'interactable_half_key_2_inplace';
  halfKey2Mesh.position.set(0, 0.022, 0.05);
  halfKey2Mesh.rotation.y = -0.5;
  grateGroup.add(halfKey2Mesh);
  registerInteractable(interactables, halfKey2Mesh, 'half_key_2', '半截鑰匙（後段）');

  const gratePivot = new THREE.Group();
  gratePivot.position.set(0.28, 0.02, 0);
  const grateFrame = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.025, 0.78), mats.rustedIron);
  grateFrame.position.set(-0.28, 0, 0);
  gratePivot.add(grateFrame);
  for (let i = -3; i <= 3; i++) {
    const slat = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.03, 0.025), mats.darkIron);
    slat.position.set(-0.28, 0.005, i * 0.1);
    gratePivot.add(slat);
  }
  grateGroup.add(gratePivot);
  registerInteractable(interactables, grateFrame, 'floor_grate', '地面生鐵格板');
  group.add(grateGroup);

  // --- Dark Corridor: Only ONE Flickering Center Lamp + Sweeping Patrol SpotLight ---
  const ambientFloor = new THREE.AmbientLight(0x111719, 0.08);
  group.add(ambientFloor);

  const lampZ = [3.6, 0.0, -3.6];
  let centerLampLight!: THREE.SpotLight;
  let centerBulbMat!: THREE.MeshStandardMaterial;
  let centerLampGroup!: THREE.Group;
  let centerLampTarget!: THREE.Object3D;
  let centerVolCone!: { mesh: THREE.Mesh; material: THREE.ShaderMaterial };
  lampZ.forEach((lz, i) => {
    const isWorking = i === 1;
    const { group: lampGrp, bulbMat } = createIndustrialHangingLamp(
      mats,
      extraMats,
      0.44,
      isWorking,
      0xdce8e0,
      0xbcd6ce,
      1.65,
    );
    lampGrp.position.set(0, H, lz);
    group.add(lampGrp);

    if (isWorking) {
      centerLampGroup = lampGrp;
      centerBulbMat = bulbMat;
      centerVolCone = createVolumetricCone({
        topRadius: 0.14,
        bottomRadius: 1.52,
        height: 2.38,
        color: 0xcfe4de,
        opacity: 0.14,
        power: 2.1,
      });
      centerVolCone.mesh.position.set(0, -0.52, 0);
      extraMats.push(centerVolCone.material);
      lampGrp.add(centerVolCone.mesh);

      centerLampLight = new THREE.SpotLight(0xc2d8d4, 14.0, 9.5, Math.PI * 0.46, 0.74, 2.0);
      centerLampLight.position.set(0, H - 0.56, lz);
      centerLampTarget = new THREE.Object3D();
      centerLampTarget.position.set(0, 0, lz);
      group.add(centerLampTarget);
      centerLampLight.target = centerLampTarget;
      if (!isSoftwareGl) {
        centerLampLight.castShadow = true;
        centerLampLight.shadow.mapSize.set(1024, 1024);
        centerLampLight.shadow.bias = -0.0008;
      }
      group.add(centerLampLight);
    }
  });

  // Patrol sweeping flashlight SpotLight beam + 3D volumetric shaft (10s cycle matching duty roster!)
  const patrolSpot = new THREE.SpotLight(0xe6ca8c, 12.0, 6.5, Math.PI * 0.24, 0.58, 1.8);
  patrolSpot.position.set(0, 2.4, 0);
  const patrolTarget = new THREE.Object3D();
  patrolTarget.position.set(0, 0, 0);
  group.add(patrolTarget);
  patrolSpot.target = patrolTarget;
  group.add(patrolSpot);

  const patrolVolCone = createVolumetricCone({
    topRadius: 0.08,
    bottomRadius: 1.12,
    height: 2.55,
    color: 0xf0d28c,
    opacity: 0.17,
    power: 1.95,
  });
  extraMats.push(patrolVolCone.material);
  group.add(patrolVolCone.mesh);

  const patrolDiscMat = new THREE.MeshBasicMaterial({
    color: 0xd9b86c,
    transparent: true,
    opacity: 0.24,
    depthWrite: false,
  });
  extraMats.push(patrolDiscMat);
  const patrolDisc = new THREE.Mesh(new THREE.CircleGeometry(1.15, 24), patrolDiscMat);
  patrolDisc.rotation.x = -Math.PI / 2;
  patrolDisc.position.set(0, 0.012, 0);
  patrolDisc.name = 'static_patrol_light_cone';
  group.add(patrolDisc);

  // Animation states
  let closetAngle = 0;
  let targetClosetAngle = 0;
  let hydrantAngle = 0;
  let targetHydrantAngle = 0;
  let grateAngle = 0;
  let targetGrateAngle = 0;
  let endGateAngle = 0;
  let targetEndGateAngle = 0;
  let chainAngle = 0;
  let targetChainAngle = 0;
  let initializedState = false;

  const applyState = (state: GameState) => {
    const o = state.objects;
    targetClosetAngle = o.closet === 'open' ? -Math.PI * 0.52 : 0;
    targetHydrantAngle = o.hydrant === 'open' ? -Math.PI * 0.58 : 0;
    ropeMesh.visible = o.hydrant === 'open' && o.rope === 'inplace';

    targetGrateAngle = o.floor_grate === 'lifted' ? -Math.PI * 0.6 : 0;
    halfKey2Mesh.visible = o.floor_grate === 'lifted' && o.half_key_2 === 'inplace';

    padlockGroup.visible = o.board_padlock === 'locked';
    targetChainAngle = o.board_padlock === 'unlocked' ? -0.42 : 0;
    guardKeyMesh.visible = o.guard_key === 'inplace';

    targetEndGateAngle = o.end_gate === 'open' ? Math.PI * 0.52 : 0;
    endGateRig.latchMesh.position.x = o.end_gate === 'open' ? 0.78 : 0.87;

    if (!initializedState || state.phase === 'title') {
      if (state.phase !== 'title') initializedState = true;
      endGateAngle = targetEndGateAngle;
      endGateRig.doorPivot.rotation.y = endGateAngle;
      closetAngle = targetClosetAngle;
      closetDoorPivot.rotation.y = closetAngle;
      hydrantAngle = targetHydrantAngle;
      hydDoorPivot.rotation.y = hydrantAngle;
      grateAngle = targetGrateAngle;
      gratePivot.rotation.z = grateAngle;
      chainAngle = targetChainAngle;
      chainBar.rotation.z = chainAngle;
    }
  };

  const update = (dt: number, elapsed: number, state: GameState, playerPos: THREE.Vector3) => {
    const k = 1 - Math.exp(-8 * dt);
    closetAngle += (targetClosetAngle - closetAngle) * k;
    closetDoorPivot.rotation.y = closetAngle;

    hydrantAngle += (targetHydrantAngle - hydrantAngle) * k;
    hydDoorPivot.rotation.y = hydrantAngle;

    grateAngle += (targetGrateAngle - grateAngle) * k;
    gratePivot.rotation.z = grateAngle;

    endGateAngle += (targetEndGateAngle - endGateAngle) * k;
    endGateRig.doorPivot.rotation.y = endGateAngle;

    chainAngle += (targetChainAngle - chainAngle) * k;
    chainBar.rotation.z = chainAngle;

    // Flickering faulty center lamp + gentle corridor draft sway + volumetric beam sync
    const flick = Math.sin(elapsed * 19.3) * Math.sin(elapsed * 7.1) > 0.72 ? 0.25 : 1.0;
    const swayZ = Math.sin(elapsed * 0.75) * 0.03;
    centerLampGroup.rotation.z = swayZ;
    centerLampTarget.position.x = Math.sin(swayZ) * 1.6;
    centerLampLight.intensity = 14.0 * flick;
    centerBulbMat.emissiveIntensity = 1.65 * flick;
    centerVolCone.material.uniforms.uOpacity.value = 0.14 * flick;
    centerVolCone.material.uniforms.uTime.value = elapsed;

    // Patrol beam sweeps slowly up & down the central corridor (10s full period) with volumetric cone tracking
    const sweepZ = Math.sin((elapsed / 10) * Math.PI * 2) * 3.4 - 0.8;
    patrolSpot.position.set(0, 2.45, sweepZ - 0.55);
    patrolTarget.position.set(0, 0, sweepZ);
    patrolDisc.position.set(0, 0.012, sweepZ);

    patrolVolCone.mesh.position.copy(patrolSpot.position);
    _patrolDir.subVectors(patrolTarget.position, patrolSpot.position).normalize();
    patrolVolCone.mesh.quaternion.setFromUnitVectors(_downAxis, _patrolDir);
    patrolVolCone.material.uniforms.uTime.value = elapsed;

    // Leaking corridor pipe drips
    corrDrip1.update(elapsed);
    corrDrip2.update(elapsed);

    // Check if player is caught in patrol sweep while NOT hiding in closet
    const exposed =
      !state.isHidingInCloset &&
      isPointInLightZone(playerPos.x, playerPos.z, 0, sweepZ, 1.05);

    return {
      inDanger: exposed,
      dangerLabel: exposed ? '巡邏光束掃過！請避開光圈或躲入西側木壁櫥' : '',
      resetPos: [0, 4.7] as [number, number],
    };
  };

  return {
    roomId: 'room_02_corridor',
    group,
    bounds: { minX: -W / 2, maxX: W / 2, minZ: -D / 2, maxZ: D / 2 },
    colliders: [
      { minX: -1.5, maxX: -0.82, minZ: -0.04, maxZ: 0.84, id: 'closet' },
    ],
    interactables,
    portals: [
      {
        doorId: 'door_cell_entry',
        side: 'entry',
        targetRoom: 'room_01_cell',
        targetSpawnPortalId: 'door_cell_exit',
        stateKey: 'cell_door',
        openValue: 'open',
        axis: [0.43, 0, D / 2],
        triggerCenter: [0, 0, D / 2 - 0.35],
        triggerRadius: 0.6,
        label: '返回單人牢房',
      },
      {
        doorId: 'door_to_guard',
        side: 'exit',
        targetRoom: 'room_03_guard',
        targetSpawnPortalId: 'door_guard_entry',
        stateKey: 'end_gate',
        openValue: 'open',
        axis: [-0.43, 0, -D / 2],
        triggerCenter: [0, 0, -D / 2 + 0.35],
        triggerRadius: 0.6,
        label: '進入警衛值班室',
      },
      {
        doorId: 'door_to_storage',
        side: 'exit',
        targetRoom: 'room_06_storage',
        targetSpawnPortalId: 'portal__room_06_storage__room_02_corridor',
        stateKey: 'cell_door',
        openValue: 'open',
        axis: [W / 2, 0, storageDoorZ],
        triggerCenter: [W / 2 - 0.35, 0, storageDoorZ],
        triggerRadius: 0.6,
        label: '進入備品儲藏室',
      },
    ],
    openings: [
      {
        portalId: 'door_cell_entry',
        targetRoom: 'room_01_cell',
        targetPortalId: 'door_cell_exit',
        side: 'south',
        anchorX: 0,
        anchorZ: D / 2,
        ...cardinalOutwardNormal('south'),
        width: 0.9,
        height: 2.1,
        wallThickness: wallT,
        isOpen: (s) => s.objects.cell_door === 'open',
      },
      {
        portalId: 'door_to_guard',
        targetRoom: 'room_03_guard',
        targetPortalId: 'door_guard_entry',
        side: 'north',
        anchorX: 0,
        anchorZ: -D / 2,
        ...cardinalOutwardNormal('north'),
        width: 0.9,
        height: 2.1,
        wallThickness: wallT,
        isOpen: (s) => s.objects.end_gate === 'open',
      },
      {
        portalId: 'door_to_storage',
        targetRoom: 'room_06_storage',
        targetPortalId: 'portal__room_06_storage__room_02_corridor',
        side: 'east',
        anchorX: W / 2,
        anchorZ: storageDoorZ,
        ...cardinalOutwardNormal('east'),
        width: storageDoorW,
        height: storageDoorH,
        wallThickness: wallT,
        isOpen: () => true,
      },
    ],
    setNeighborMode: (isNeighbor, sharedPortalId) => {
      cellEntryRig.root.visible = !(isNeighbor && sharedPortalId === 'door_cell_entry');
      endGateRig.root.visible = !(isNeighbor && sharedPortalId === 'door_to_guard');
      storageDoorRig.root.visible = !(isNeighbor && sharedPortalId === 'door_to_storage');
      if (!isSoftwareGl) {
        centerLampLight.castShadow = !isNeighbor;
      }
    },
    backgroundColor: 0x080b0c,
    fogColor: 0x0b0f11,
    fogDensity: 0.075,
    defaultSpawn: { x: 0, z: 4.8, yaw: 0 },
    portalSpawns: {
      door_cell_entry: { x: 0, z: 4.8, yaw: 0 },
      door_to_guard: { x: 0, z: -4.8, yaw: Math.PI },
      door_storage_return: { x: 0.45, z: -2.35, yaw: Math.PI / 2 },
      door_to_storage: { x: 0.45, z: -2.35, yaw: Math.PI / 2 },
    },
    applyState,
    update,
    dispose: () => disposeRoomGeometries(group, extraMats),
  };
}
