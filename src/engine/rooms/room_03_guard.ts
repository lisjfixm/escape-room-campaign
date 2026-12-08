import * as THREE from 'three';
import { MaterialLibrary } from '../materials';
import {
  addContactShadow,
  applyWorldWallUVs,
  createBarredDoor,
  createFluorescentFixture,
  createKeyModel,
  createWallWithDoorway,
  disposeRoomGeometries,
  registerInspectable,
  registerInteractable,
} from '../roomHelpers';
import {
  addArchitecturalTrim,
  createBeveledPanel,
  createCagedWallSconce,
  createCardboardBox,
  createCornerDebris,
  createDrapedClothGeo,
  createEnamelPlaque,
  createFireExtinguisher,
  createIndustrialPipeRun,
  createLoadedWallShelf,
  createRetroCRT,
  createRotaryPhone,
  createSlattedCrate,
  createSwivelGuardChair,
  createVintageDeskFan,
  createWallClock,
  createWallSwitchConduit,
  createWallVentGrille,
  getRetroCrtBaseOffset,
} from '../propKit';
import { createVolumetricCone } from '../fxKit';
import { BuiltRoom, InteractableTarget } from './types';
import { cardinalOutwardNormal } from '../../game/roomConnection';
import { GameState } from '../../game/types';

/**
 * Room 3: room_03_guard — 警衛值班室 (5.0m E-W × 4.0m N-S × 3.0m H)
 * Mixed warm 2700K desk lamp + cool 5500K overhead fluorescent panel.
 */
export function buildRoom03Guard(
  mats: MaterialLibrary,
  isSoftwareGl: boolean,
): BuiltRoom {
  const group = new THREE.Group();
  group.name = 'room_03_guard';
  const interactables: InteractableTarget[] = [];
  const extraMats: THREE.Material[] = [];

  const W = 5.0; // X: -2.5 .. +2.5
  const D = 4.0; // Z: -2.0 .. +2.0
  const H = 3.0;
  const wallT = 0.2;

  // --- Floor (M4 worn aged wood planks) & Ceiling ---
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(W, D), mats.agedWood);
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  floor.name = 'static_wood_floor';
  group.add(floor);

  const ceiling = new THREE.Mesh(new THREE.PlaneGeometry(W, D), mats.guardPlaster);
  ceiling.rotation.x = Math.PI / 2;
  ceiling.position.y = H;
  ceiling.name = 'static_ceiling';
  group.add(ceiling);

  // Architectural baseboards, corner guards & ceiling beams
  addArchitecturalTrim(group, mats, W, D, H, { north: true, south: true });

  for (const bx of [-1.25, 1.25]) {
    const beam = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.14, D), mats.concreteTrim);
    beam.position.set(bx, H - 0.07, 0);
    group.add(beam);
  }
  const ceilPipe = createIndustrialPipeRun(mats, W - 0.2, 0.03, false, false);
  ceilPipe.rotation.z = Math.PI / 2;
  ceilPipe.position.set(0, H - 0.18, -1.62);
  group.add(ceilPipe);
  for (const hx of [-1.25, 1.25]) {
    const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.007, 0.007, 0.18, 6), mats.darkIron);
    rod.position.set(hx, H - 0.1, -1.62);
    group.add(rod);
    const clamp = new THREE.Mesh(new THREE.TorusGeometry(0.036, 0.006, 6, 10), mats.rustedIron);
    clamp.rotation.y = Math.PI / 2;
    clamp.position.set(hx, H - 0.18, -1.62);
    group.add(clamp);
  }

  // Unpowered overhead fluorescent housing (dark tube)
  const fixture = createFluorescentFixture(mats, 1.35, 0x000000, 0.0);
  fixture.group.position.set(0, H, 0);
  group.add(fixture.group);
  extraMats.push(fixture.tubeMat);

  // Wall clock above monitor rack, enamel plaque above back door, rules poster, vent & switch conduit
  const wallClock = createWallClock(mats);
  wallClock.position.set(-0.75, 2.38, -D / 2 + 0.04);
  group.add(wallClock);

  const guardPlaque = createEnamelPlaque(mats, extraMats, '值班監控室', '24H 巡邏管制', 0.44, 0.15, 'dark');
  guardPlaque.position.set(1.45, 2.34, -D / 2 + 0.02);
  group.add(guardPlaque);

  const guardVent = createWallVentGrille(mats, 0.52, 0.28);
  guardVent.rotation.y = Math.PI / 2;
  guardVent.position.set(-W / 2 + 0.02, 2.48, 0.9);
  group.add(guardVent);

  const guardSwitch = createWallSwitchConduit(mats, 1.26, H);
  guardSwitch.rotation.y = Math.PI;
  guardSwitch.position.set(-0.42, 0, D / 2 - 0.01);
  group.add(guardSwitch);

  const guardSconce = createCagedWallSconce(mats, extraMats, 0x000000, 0);
  guardSconce.rotation.y = -Math.PI / 2;
  guardSconce.position.set(W / 2 - 0.03, 2.28, -0.35);
  group.add(guardSconce);

  const guardPoster = new THREE.Mesh(new THREE.PlaneGeometry(0.45, 0.65), mats.prisonRulesPoster);
  guardPoster.rotation.y = -Math.PI / 2;
  guardPoster.position.set(W / 2 - 0.015, 1.62, 0.65);
  group.add(guardPoster);

  // Framed 1984 Brass-Trimmed Shift Schedule & Patrol Memo Board on clear South-East wall
  const shiftBoard = new THREE.Group();
  shiftBoard.name = 'static_guard_shift_board';
  shiftBoard.position.set(0.72, 1.54, D / 2 - 0.025);
  shiftBoard.rotation.y = Math.PI;
  shiftBoard.add(new THREE.Mesh(createBeveledPanel(0.92, 0.64, 0.036, 0.012, 0.005), mats.darkWood));
  const shiftCork = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.56, 0.014), mats.cardboard);
  shiftCork.position.z = 0.016;
  shiftBoard.add(shiftCork);
  for (const [cx, cy] of [[-0.43, 0.29], [0.43, 0.29], [-0.43, -0.29], [0.43, -0.29]]) {
    const cornerBrass = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.055, 0.042), mats.agedBrass);
    cornerBrass.position.set(cx, cy, 0.002);
    shiftBoard.add(cornerBrass);
  }
  const memoA = new THREE.Mesh(new THREE.PlaneGeometry(0.32, 0.4), mats.dutyRoster);
  memoA.position.set(-0.2, 0.01, 0.026);
  memoA.rotation.z = 0.03;
  shiftBoard.add(memoA);
  const memoB = new THREE.Mesh(new THREE.PlaneGeometry(0.26, 0.2), mats.oldPaper);
  memoB.position.set(0.2, 0.1, 0.026);
  memoB.rotation.z = -0.05;
  shiftBoard.add(memoB);
  const memoC = new THREE.Mesh(new THREE.PlaneGeometry(0.24, 0.18), mats.deskPapers);
  memoC.position.set(0.18, -0.13, 0.026);
  memoC.rotation.z = 0.04;
  shiftBoard.add(memoC);
  for (const [tx, ty] of [[-0.2, 0.18], [0.2, 0.18], [0.18, -0.06]]) {
    const tack = new THREE.Mesh(new THREE.SphereGeometry(0.01, 8, 6), mats.redIron);
    tack.position.set(tx, ty, 0.03);
    shiftBoard.add(tack);
  }
  group.add(shiftBoard);

  // Hand-drawn prison escape map fragment pinned to North wall (right of monitor rack)
  const wallMapGroup = new THREE.Group();
  wallMapGroup.name = 'inspect_wall_map';
  wallMapGroup.position.set(0.52, 1.52, -D / 2 + 0.018);
  const wallMapMesh = new THREE.Mesh(new THREE.PlaneGeometry(0.54, 0.4), mats.wallMapFragment);
  wallMapGroup.add(wallMapMesh);
  for (const [px, py] of [[-0.24, 0.17], [0.24, 0.17], [-0.23, -0.17], [0.23, -0.17]]) {
    const pin = new THREE.Mesh(new THREE.SphereGeometry(0.008, 6, 6), mats.redIron);
    pin.position.set(px, py, 0.006);
    wallMapGroup.add(pin);
  }
  group.add(wallMapGroup);
  registerInspectable(interactables, wallMapMesh, {
    id: 'inspect_wall_map',
    label: '牆上手繪監區略圖',
    target: [0.52, 1.52, -D / 2 + 0.018],
    cameraPos: [0.52, 1.52, -D / 2 + 0.56],
    fov: 46,
    caption: '牆上釘著殘缺手繪監區略圖，紅筆標出放風場與北側鐵絲網缺口。',
  });

  // --- Walls ---
  // North wall with back_door exit to room_04_yard (offset East x = +1.45)
  const backDoorX = 1.45;
  const northWall = createWallWithDoorway(
    W + wallT,
    H,
    wallT,
    backDoorX,
    0.9,
    2.1,
    mats.guardPlaster,
    'static_wall_north',
  );
  northWall.position.set(0, 0, -D / 2 - wallT / 2);
  group.add(northWall);

  const backDoorRig = createBarredDoor(mats, 'portal_back_door', true);
  backDoorRig.root.position.set(backDoorX, 0, -D / 2 - 0.02);
  group.add(backDoorRig.root);
  registerInteractable(interactables, backDoorRig.hitBox, 'back_door', '值班室後門（往放風場）');

  // South wall with entry door from corridor (x = -1.2)
  const entryDoorX = -1.2;
  const southWall = createWallWithDoorway(
    W + wallT,
    H,
    wallT,
    entryDoorX,
    0.9,
    2.1,
    mats.guardPlaster,
    'static_wall_south',
  );
  southWall.position.set(0, 0, D / 2 + wallT / 2);
  group.add(southWall);

  const entryDoorRig = createBarredDoor(mats, 'portal_guard_entry', true);
  entryDoorRig.root.position.set(entryDoorX, 0, D / 2 + 0.02);
  entryDoorRig.root.rotation.y = Math.PI;
  entryDoorRig.doorPivot.rotation.y = Math.PI * 0.5;
  group.add(entryDoorRig.root);
  registerInteractable(interactables, entryDoorRig.hitBox, 'door_guard_entry', '返回走廊・梯間');

  const westWall = new THREE.Mesh(
    applyWorldWallUVs(new THREE.BoxGeometry(wallT, H, D + wallT), 0, H / 2),
    mats.guardPlaster,
  );
  westWall.position.set(-W / 2 - wallT / 2, H / 2, 0);
  westWall.receiveShadow = true;
  group.add(westWall);

  const eastWall = new THREE.Mesh(
    applyWorldWallUVs(new THREE.BoxGeometry(wallT, H, D + wallT), 0, H / 2),
    mats.guardPlaster,
  );
  eastWall.position.set(W / 2 + wallT / 2, H / 2, 0);
  eastWall.receiveShadow = true;
  group.add(eastWall);

  // --- Monitor Wall Rack (North Wall West-Center, x = -0.75) ---
  const monGroup = new THREE.Group();
  monGroup.name = 'interactable_monitor_wall';
  monGroup.position.set(-0.75, 1.48, -D / 2 + 0.16);

  const rackBack = new THREE.Mesh(createBeveledPanel(1.58, 0.94, 0.06, 0.02, 0.008), mats.rustedIron);
  rackBack.position.z = -0.1;
  monGroup.add(rackBack);

  // Primary interactive retro tapered CRT monitor + secondary CRT grounded flush on consoleShelf (top y = -0.30)
  const crt1H = 0.38;
  const crt1 = createRetroCRT(mats, mats.monitorCorridor, 0.46, crt1H, 0.34);
  crt1.group.position.set(-0.26, -0.3 + getRetroCrtBaseOffset(crt1H), 0.08);
  monGroup.add(crt1.group);
  const screenMesh = crt1.screenMesh;
  screenMesh.name = 'interactable_monitor_screen';
  const monitorInspectSpec = {
    id: 'inspect_monitor',
    label: '監視器螢幕特寫',
    target: [-1.01, 1.39, -1.76] as [number, number, number],
    cameraPos: [-1.01, 1.42, -1.2] as [number, number, number],
    fov: 44,
    caption: '黑白陰極射線管監視螢幕，可切換走廊與放風場即時畫面。',
  };
  registerInteractable(interactables, screenMesh, 'monitor', '切換監視器畫面（走廊／放風場）', monitorInspectSpec);
  registerInteractable(interactables, crt1.shellMesh, 'monitor', '監視器螢幕', monitorInspectSpec);

  const crt2H = 0.32;
  const crt2 = createRetroCRT(mats, mats.monitorCorridor, 0.38, crt2H, 0.3);
  crt2.group.position.set(0.28, -0.3 + getRetroCrtBaseOffset(crt2H), 0.06);
  monGroup.add(crt2.group);

  // Under-monitor steel control console deck with switches, VHS stack & coax cables
  const consoleShelf = new THREE.Mesh(createBeveledPanel(1.58, 0.08, 0.44, 0.014, 0.006), mats.cabinetIron);
  consoleShelf.position.set(0, -0.34, 0.06);
  monGroup.add(consoleShelf);
  for (let i = 0; i < 6; i++) {
    const ledMat = new THREE.MeshBasicMaterial({ color: i % 3 === 0 ? 0x58b86d : 0xd99b38 });
    extraMats.push(ledMat);
    const led = new THREE.Mesh(new THREE.BoxGeometry(0.025, 0.02, 0.02), ledMat);
    led.position.set(-0.55 + i * 0.12, -0.33, 0.275);
    monGroup.add(led);
  }
  for (let v = 0; v < 3; v++) {
    const vhs = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.032, 0.11), mats.agedRubber);
    vhs.position.set(0.45, -0.28 + v * 0.034, 0.12);
    vhs.rotation.y = (v - 1) * 0.08;
    monGroup.add(vhs);
  }
  // Thick curved coax cables feeding from ceiling down into CRT rack
  for (const cx of [-0.35, 0.28]) {
    const cCurve = new THREE.CatmullRomCurve3([
      new THREE.Vector3(cx, 1.48, -0.08),
      new THREE.Vector3(cx * 0.9, 0.85, -0.02),
      new THREE.Vector3(cx, 0.28, -0.02),
    ]);
    const coax = new THREE.Mesh(new THREE.TubeGeometry(cCurve, 12, 0.014, 6, false), mats.agedRubber);
    monGroup.add(coax);
  }
  group.add(monGroup);

  // --- Alarm Bell above back door (texture/emissive variant idle / triggered) ---
  const alarmGroup = new THREE.Group();
  alarmGroup.name = 'interactable_alarm_bell';
  alarmGroup.position.set(0.55, 2.32, -D / 2 + 0.08);
  const alarmPlate = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.3, 0.04), mats.rustedIron);
  alarmGroup.add(alarmPlate);
  const alarmDome = new THREE.Mesh(new THREE.SphereGeometry(0.085, 14, 10), mats.rustedIron);
  alarmDome.scale.set(1, 1, 0.55);
  alarmDome.position.set(0, -0.04, 0.03);
  alarmGroup.add(alarmDome);
  const alarmLight = new THREE.Mesh(new THREE.SphereGeometry(0.04, 10, 10), mats.alarmIdle);
  alarmLight.position.set(0, 0.09, 0.035);
  alarmGroup.add(alarmLight);
  registerInteractable(interactables, alarmPlate, 'alarm_bell', '警報鈴開關');
  group.add(alarmGroup);

  // --- Guard Desk (M4 worn wood) + Warm 2700K Desk Lamp + Hidden Drawer + Tools ---
  const deskGroup = new THREE.Group();
  deskGroup.name = 'static_guard_desk';
  deskGroup.position.set(-0.65, 0, -0.55);
  addContactShadow(group, mats, -0.65, -0.55, 0.85, 0.45);

  const deskTop = new THREE.Mesh(createBeveledPanel(1.66, 0.062, 0.82, 0.018, 0.008), mats.agedWood);
  deskTop.position.y = 0.78;
  deskTop.castShadow = true;
  deskTop.receiveShadow = true;
  deskGroup.add(deskTop);

  // Desk side pedestal cabinets with recessed beveled drawers & curved brass cup-pull handles + modesty panel
  const modesty = new THREE.Mesh(createBeveledPanel(1.06, 0.56, 0.032, 0.008, 0.004), mats.darkWood);
  modesty.position.set(0, 0.44, -0.31);
  deskGroup.add(modesty);

  for (const sx of [-0.66, 0.66]) {
    const legCab = new THREE.Mesh(createBeveledPanel(0.28, 0.74, 0.72, 0.012, 0.005), mats.darkWood);
    legCab.position.set(sx, 0.38, 0);
    legCab.castShadow = true;
    deskGroup.add(legCab);
    for (const dy of [0.22, 0.44, 0.64]) {
      const drwFace = new THREE.Mesh(createBeveledPanel(0.24, 0.17, 0.022, 0.008, 0.004), mats.agedWood);
      drwFace.position.set(sx, dy, 0.365);
      deskGroup.add(drwFace);
      const cupPull = new THREE.Mesh(new THREE.TorusGeometry(0.028, 0.006, 6, 12, Math.PI), mats.agedBrass);
      cupPull.rotation.z = Math.PI;
      cupPull.position.set(sx, dy + 0.01, 0.382);
      deskGroup.add(cupPull);
    }
  }

  // Sculpted Warm 2700K Vintage Articulated Gooseneck Desk Lamp
  const lampBase = new THREE.Mesh(
    new THREE.LatheGeometry(
      [
        new THREE.Vector2(0, 0),
        new THREE.Vector2(0.115, 0),
        new THREE.Vector2(0.105, 0.022),
        new THREE.Vector2(0.068, 0.038),
        new THREE.Vector2(0.024, 0.048),
      ],
      16,
    ),
    mats.darkIron,
  );
  lampBase.position.set(-0.58, 0.81, -0.18);
  deskGroup.add(lampBase);

  const neckCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.58, 0.85, -0.18),
    new THREE.Vector3(-0.62, 1.05, -0.18),
    new THREE.Vector3(-0.56, 1.24, -0.18),
    new THREE.Vector3(-0.46, 1.22, -0.18),
  ]);
  deskGroup.add(new THREE.Mesh(new THREE.TubeGeometry(neckCurve, 16, 0.01, 8, false), mats.agedBrass));

  const shadeProfile = [
    new THREE.Vector2(0.018, 0.05),
    new THREE.Vector2(0.045, 0.035),
    new THREE.Vector2(0.095, -0.01),
    new THREE.Vector2(0.145, -0.085),
    new THREE.Vector2(0.152, -0.098),
  ];
  const emeraldShadeMat = new THREE.MeshStandardMaterial({
    color: 0x1b543c,
    roughness: 0.24,
    metalness: 0.18,
    emissive: new THREE.Color(0x0d3623),
    emissiveIntensity: 0.55,
  });
  extraMats.push(emeraldShadeMat);
  const lampShade = new THREE.Mesh(new THREE.LatheGeometry(shadeProfile, 18), emeraldShadeMat);
  lampShade.position.set(-0.46, 1.2, -0.18);
  lampShade.rotation.z = -0.35;
  deskGroup.add(lampShade);
  const shadeCollar = new THREE.Mesh(new THREE.TorusGeometry(0.036, 0.008, 6, 14), mats.agedBrass);
  shadeCollar.rotation.x = Math.PI / 2;
  shadeCollar.position.set(-0.475, 1.24, -0.18);
  shadeCollar.rotation.y = -0.35;
  deskGroup.add(shadeCollar);
  const warmBulbMat = new THREE.MeshStandardMaterial({
    color: 0xffe4aa,
    emissive: new THREE.Color(0xffb85c),
    emissiveIntensity: 1.9,
  });
  extraMats.push(warmBulbMat);
  const warmBulb = new THREE.Mesh(new THREE.SphereGeometry(0.036, 10, 8), warmBulbMat);
  warmBulb.position.set(-0.48, 1.13, -0.18);
  deskGroup.add(warmBulb);

  // Warm golden 2700K volumetric shaft pouring out of the vintage gooseneck desk lamp
  const deskVolCone = createVolumetricCone({
    topRadius: 0.12,
    bottomRadius: 0.78,
    height: 1.1,
    color: 0xffcc7e,
    opacity: 0.155,
    power: 1.95,
  });
  deskVolCone.mesh.position.set(-0.46, 1.14, -0.18);
  deskVolCone.mesh.rotation.z = 0.28;
  deskVolCone.mesh.rotation.x = 0.16;
  extraMats.push(deskVolCone.material);
  deskGroup.add(deskVolCone.mesh);

  // Desk rich static clutter: readable patrol papers, retro black radio, rotary phone, vintage desk fan
  const scatteredPaper = new THREE.Mesh(new THREE.PlaneGeometry(0.32, 0.24), mats.deskPapers);
  scatteredPaper.rotation.x = -Math.PI / 2;
  scatteredPaper.rotation.z = 0.14;
  scatteredPaper.position.set(-0.08, 0.814, 0.06);
  scatteredPaper.name = 'inspect_desk_papers';
  deskGroup.add(scatteredPaper);
  registerInspectable(interactables, scatteredPaper, {
    id: 'inspect_desk_papers',
    label: '桌上的巡邏文件',
    target: [-0.73, 0.814, -0.49],
    cameraPos: [-0.73, 1.19, -0.34],
    fov: 46,
    caption: '巡邏日誌紙頁上留有咖啡漬，並以紅筆圈出換班空窗與注意事項。',
  });

  // Retro black desktop radio with speaker grille, tuning dial & extendable telescopic antenna
  const radioGroup = new THREE.Group();
  radioGroup.name = 'inspect_radio';
  radioGroup.position.set(0.36, 0.81, -0.22);
  radioGroup.rotation.y = -0.22;
  const radioBody = new THREE.Mesh(createBeveledPanel(0.24, 0.14, 0.1, 0.014, 0.006), mats.agedRubber);
  radioBody.position.y = 0.07;
  radioGroup.add(radioBody);
  const radioDial = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.036, 0.012), mats.oldPaper);
  radioDial.position.set(0.03, 0.1, 0.052);
  radioGroup.add(radioDial);
  for (let g = 0; g < 4; g++) {
    const slat = new THREE.Mesh(new THREE.BoxGeometry(0.068, 0.008, 0.008), mats.darkIron);
    slat.position.set(-0.065, 0.045 + g * 0.018, 0.052);
    radioGroup.add(slat);
  }
  for (const kx of [0.02, 0.075]) {
    const knob = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.016, 0.018, 10), mats.agedBrass);
    knob.rotation.x = Math.PI / 2;
    knob.position.set(kx, 0.048, 0.054);
    radioGroup.add(knob);
  }
  const antenna = new THREE.Mesh(new THREE.CylinderGeometry(0.003, 0.005, 0.34, 8), mats.agedBrass);
  antenna.position.set(-0.08, 0.28, -0.02);
  antenna.rotation.z = 0.24;
  radioGroup.add(antenna);
  deskGroup.add(radioGroup);
  registerInspectable(interactables, radioBody, {
    id: 'inspect_radio',
    label: '黑殼老式收音機',
    target: [-0.29, 0.9, -0.77],
    cameraPos: [-0.29, 1.0, -0.34],
    fov: 46,
    caption: '黑殼老式收音機停在沙沙雜訊波段，天線拉出半截。',
  });

  const folderStack = new THREE.Mesh(createBeveledPanel(0.24, 0.042, 0.3, 0.008, 0.003), mats.cardboard);
  folderStack.position.set(-0.56, 0.832, 0.16);
  folderStack.rotation.y = -0.18;
  deskGroup.add(folderStack);

  const deskPhone = createRotaryPhone(mats);
  deskPhone.position.set(0.58, 0.81, -0.14);
  deskPhone.rotation.y = -0.38;
  deskGroup.add(deskPhone);

  const deskFan = createVintageDeskFan(mats);
  deskFan.position.set(0.12, 0.81, -0.24);
  deskFan.rotation.y = -0.25;
  deskGroup.add(deskFan);

  // Classic curved Enamel Kettle with pouring spout, domed lid & arched bail handle
  const kettleGroup = new THREE.Group();
  kettleGroup.position.set(-0.26, 0.81, -0.22);
  kettleGroup.rotation.y = 0.55;
  const kettleProfile = [
    new THREE.Vector2(0, 0),
    new THREE.Vector2(0.082, 0),
    new THREE.Vector2(0.088, 0.035),
    new THREE.Vector2(0.072, 0.125),
    new THREE.Vector2(0.056, 0.155),
    new THREE.Vector2(0.062, 0.165),
    new THREE.Vector2(0.048, 0.172),
    new THREE.Vector2(0.015, 0.182),
    new THREE.Vector2(0, 0.184),
  ];
  kettleGroup.add(new THREE.Mesh(new THREE.LatheGeometry(kettleProfile, 18), mats.enamelware));
  const lidKnob = new THREE.Mesh(new THREE.SphereGeometry(0.014, 8, 8), mats.darkIron);
  lidKnob.position.y = 0.195;
  kettleGroup.add(lidKnob);
  const spoutCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0.075, 0.06, 0),
    new THREE.Vector3(0.12, 0.1, 0),
    new THREE.Vector3(0.138, 0.158, 0),
  ]);
  kettleGroup.add(new THREE.Mesh(new THREE.TubeGeometry(spoutCurve, 10, 0.011, 8, false), mats.enamelware));
  const bailCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0.145, -0.065),
    new THREE.Vector3(0, 0.24, -0.052),
    new THREE.Vector3(0, 0.255, 0),
    new THREE.Vector3(0, 0.24, 0.052),
    new THREE.Vector3(0, 0.145, 0.065),
  ]);
  kettleGroup.add(new THREE.Mesh(new THREE.TubeGeometry(bailCurve, 14, 0.005, 6, false), mats.darkIron));
  deskGroup.add(kettleGroup);

  // Sculpted concave ceramic ashtray + pen cup
  const ashtrayProfile = [
    new THREE.Vector2(0, 0),
    new THREE.Vector2(0.048, 0),
    new THREE.Vector2(0.058, 0.024),
    new THREE.Vector2(0.048, 0.024),
    new THREE.Vector2(0.042, 0.008),
    new THREE.Vector2(0, 0.007),
  ];
  const ashtray = new THREE.Mesh(new THREE.LatheGeometry(ashtrayProfile, 16), mats.agedPorcelain);
  ashtray.position.set(-0.04, 0.81, -0.18);
  deskGroup.add(ashtray);
  const penCup = new THREE.Mesh(new THREE.CylinderGeometry(0.034, 0.032, 0.095, 12), mats.rustedIron);
  penCup.position.set(-0.42, 0.858, -0.02);
  deskGroup.add(penCup);
  for (let p = 0; p < 3; p++) {
    const pen = new THREE.Mesh(new THREE.CylinderGeometry(0.004, 0.004, 0.14, 6), mats.safetyYellow);
    pen.position.set(-0.42 + (p - 1) * 0.012, 0.89, -0.02);
    pen.rotation.z = (p - 1) * 0.22;
    deskGroup.add(pen);
  }

  // Tapered metal wastebasket with rolled rim & crumpled paper
  const wasteBin = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.105, 0.3, 16, 1, true), mats.rustedIron);
  wasteBin.position.set(0.95, 0.15, -0.12);
  deskGroup.add(wasteBin);
  const binRim = new THREE.Mesh(new THREE.TorusGeometry(0.14, 0.007, 6, 16), mats.darkIron);
  binRim.rotation.x = Math.PI / 2;
  binRim.position.set(0.95, 0.3, -0.12);
  deskGroup.add(binRim);
  const crumpled = new THREE.Mesh(new THREE.IcosahedronGeometry(0.055, 0), mats.oldPaper);
  crumpled.position.set(0.95, 0.25, -0.12);
  deskGroup.add(crumpled);

  // Pickable Sculpted Tools on Desk: Curved Pliers, Fluted Screwdriver, Flared Flashlight
  const pliersGroup = new THREE.Group();
  pliersGroup.name = 'interactable_pliers_inplace';
  pliersGroup.position.set(0.14, 0.822, 0.14);
  const h1Curve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.08, 0, -0.032),
    new THREE.Vector3(-0.02, 0, -0.024),
    new THREE.Vector3(0.045, 0, 0),
  ]);
  const pHandle1 = new THREE.Mesh(new THREE.TubeGeometry(h1Curve, 10, 0.0085, 6, false), mats.agedRubber);
  pliersGroup.add(pHandle1);
  const h2Curve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.08, 0, 0.044),
    new THREE.Vector3(-0.02, 0, 0.036),
    new THREE.Vector3(0.045, 0, 0.012),
  ]);
  const pHandle2 = new THREE.Mesh(new THREE.TubeGeometry(h2Curve, 10, 0.0085, 6, false), mats.agedRubber);
  pliersGroup.add(pHandle2);
  const pivotPin = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.018, 10), mats.darkIron);
  pivotPin.position.set(0.048, 0, 0.006);
  pliersGroup.add(pivotPin);
  const pJaw = new THREE.Mesh(new THREE.ConeGeometry(0.018, 0.072, 6), mats.rustedIron);
  pJaw.rotation.z = -Math.PI / 2;
  pJaw.scale.set(0.65, 1.0, 1.15);
  pJaw.position.set(0.09, 0, 0.006);
  pliersGroup.add(pJaw);
  deskGroup.add(pliersGroup);
  registerInteractable(interactables, pJaw, 'pliers', '生鏽鉗子');
  registerInteractable(interactables, pHandle1, 'pliers', '生鏽鉗子');

  const screwGroup = new THREE.Group();
  screwGroup.name = 'interactable_screwdriver_inplace';
  screwGroup.position.set(0.38, 0.826, 0.08);
  screwGroup.rotation.y = 0.42;
  const sHandleProfile = [
    new THREE.Vector2(0, -0.055),
    new THREE.Vector2(0.014, -0.05),
    new THREE.Vector2(0.019, -0.02),
    new THREE.Vector2(0.014, 0.025),
    new THREE.Vector2(0.018, 0.042),
    new THREE.Vector2(0.01, 0.055),
  ];
  const sHandle = new THREE.Mesh(new THREE.LatheGeometry(sHandleProfile, 12), mats.agedWood);
  sHandle.rotation.z = -Math.PI / 2;
  screwGroup.add(sHandle);
  const ferrule = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.011, 0.016, 10), mats.agedBrass);
  ferrule.rotation.z = Math.PI / 2;
  ferrule.position.x = 0.06;
  screwGroup.add(ferrule);
  const sShaft = new THREE.Mesh(new THREE.CylinderGeometry(0.0045, 0.0045, 0.135, 8), mats.rustedIron);
  sShaft.rotation.z = Math.PI / 2;
  sShaft.position.x = 0.13;
  screwGroup.add(sShaft);
  deskGroup.add(screwGroup);
  registerInteractable(interactables, sHandle, 'screwdriver', '一字起子');

  const flashGroup = new THREE.Group();
  flashGroup.name = 'interactable_flashlight_inplace';
  flashGroup.position.set(-0.36, 0.838, 0.18);
  flashGroup.rotation.y = -0.35;
  const flashProfile = [
    new THREE.Vector2(0, -0.095),
    new THREE.Vector2(0.024, -0.095),
    new THREE.Vector2(0.024, 0.055),
    new THREE.Vector2(0.039, 0.092),
    new THREE.Vector2(0.039, 0.118),
    new THREE.Vector2(0.032, 0.118),
    new THREE.Vector2(0, 0.102),
  ];
  const fBody = new THREE.Mesh(new THREE.LatheGeometry(flashProfile, 16), mats.darkIron);
  fBody.rotation.z = -Math.PI / 2;
  flashGroup.add(fBody);
  const fLens = new THREE.Mesh(new THREE.CircleGeometry(0.032, 14), mats.oldGlass);
  fLens.rotation.y = Math.PI / 2;
  fLens.position.x = 0.116;
  flashGroup.add(fLens);
  const fSwitch = new THREE.Mesh(createBeveledPanel(0.028, 0.012, 0.012, 0.004, 0.002), mats.agedBrass);
  fSwitch.position.set(0.025, 0.024, 0);
  flashGroup.add(fSwitch);
  deskGroup.add(flashGroup);
  registerInteractable(interactables, fBody, 'flashlight', '老式手電筒');

  // Hidden Drawer under desk (+Z player side) concealing key_card
  const hiddenDrawer = new THREE.Group();
  hiddenDrawer.name = 'interactable_hidden_drawer';
  hiddenDrawer.position.set(0, 0.68, 0.12);
  const hdBox = new THREE.Mesh(createBeveledPanel(0.56, 0.1, 0.42, 0.008, 0.004), mats.agedWood);
  hiddenDrawer.add(hdBox);
  const hdPull = new THREE.Mesh(new THREE.TorusGeometry(0.032, 0.006, 6, 12, Math.PI), mats.agedBrass);
  hdPull.rotation.z = Math.PI;
  hdPull.position.set(0, 0.008, 0.215);
  hiddenDrawer.add(hdPull);

  const keyCardMesh = new THREE.Mesh(createBeveledPanel(0.11, 0.008, 0.075, 0.006, 0.002), mats.enamelware);
  keyCardMesh.name = 'interactable_key_card_inplace';
  keyCardMesh.position.set(0.06, 0.058, 0.04);
  keyCardMesh.rotation.y = 0.2;
  hiddenDrawer.add(keyCardMesh);
  registerInteractable(interactables, keyCardMesh, 'key_card', '警衛鑰匙卡');
  registerInteractable(interactables, hdBox, 'hidden_drawer', '桌下暗格抽屜');
  deskGroup.add(hiddenDrawer);

  group.add(deskGroup);

  // Detailed 5-star rolling leather swivel chair behind/beside desk
  const chairGroup = createSwivelGuardChair(mats);
  chairGroup.name = 'inspect_chair';
  chairGroup.position.set(-0.55, 0, 0.22);
  chairGroup.rotation.y = 0.35;
  addContactShadow(group, mats, -0.55, 0.22, 0.34, 0.34);
  group.add(chairGroup);
  registerInspectable(interactables, chairGroup, {
    id: 'inspect_chair',
    label: '破損皮革警衛椅',
    target: [-0.55, 0.65, 0.22],
    cameraPos: [0.16, 0.9, 0.86],
    fov: 50,
    caption: '破損皮革旋轉椅，椅背裂開露出舊海綿，滾輪積滿灰塵。',
  });

  // --- West Wall: Green-Grey Iron Filing Cabinets (file_drawer slides out!) + Banker Boxes ---
  const cabGroup = new THREE.Group();
  cabGroup.name = 'static_filing_cabinets';
  cabGroup.position.set(-W / 2 + 0.32, 0, -0.4);
  addContactShadow(group, mats, -W / 2 + 0.32, -0.4, 0.34, 0.76);

  const cabBody = new THREE.Mesh(new THREE.BoxGeometry(0.56, 1.36, 1.35), mats.cabinetIron);
  cabBody.position.y = 0.68;
  cabBody.castShadow = true;
  cabGroup.add(cabBody);
  registerInspectable(interactables, cabBody, {
    id: 'inspect_archive_shelf',
    label: '舊式檔案櫃與檔案箱',
    target: [-2.12, 1.12, -0.45],
    cameraPos: [-1.18, 1.24, -0.38],
    fov: 50,
    caption: '綠灰色鐵皮檔案櫃，上層堆疊多年未整理的值班檔案箱。',
  });

  // Brass drawer pulls & label frames across static drawers
  for (const dy of [0.22, 0.58, 0.96]) {
    for (const dz of [-0.34, 0.28]) {
      if (dy === 0.96 && dz === 0.28) continue;
      const pull = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.026, 0.14), mats.agedBrass);
      pull.position.set(0.29, dy, dz);
      cabGroup.add(pull);
      const labelHolder = new THREE.Mesh(new THREE.BoxGeometry(0.014, 0.055, 0.11), mats.oldPaper);
      labelHolder.position.set(0.286, dy + 0.075, dz);
      cabGroup.add(labelHolder);
    }
  }
  // Stacked cardboard archive boxes & binder stack atop filing cabinet
  const bankerBox1 = createCardboardBox(mats, 0.42, 0.3, 0.44);
  bankerBox1.position.set(-0.02, 1.36, -0.32);
  bankerBox1.rotation.y = 0.08;
  cabGroup.add(bankerBox1);
  const bankerBox2 = createCardboardBox(mats, 0.36, 0.24, 0.38);
  bankerBox2.position.set(0.0, 1.66, -0.34);
  bankerBox2.rotation.y = -0.15;
  cabGroup.add(bankerBox2);
  const binderStack = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.14, 0.26), mats.redIron);
  binderStack.position.set(0.02, 1.43, 0.32);
  binderStack.rotation.y = 0.12;
  cabGroup.add(binderStack);

  // Interactive sliding file drawer
  const fileDrawer = new THREE.Group();
  fileDrawer.name = 'interactable_file_drawer';
  fileDrawer.position.set(0.06, 0.96, 0.28);
  const fdFront = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.28, 0.56), mats.cabinetIron);
  fileDrawer.add(fdFront);
  const fdHandle = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.03, 0.16), mats.agedBrass);
  fdHandle.position.set(0.28, 0, 0);
  fileDrawer.add(fdHandle);
  const fdPaper = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.01, 0.26), mats.oldPaper);
  fdPaper.position.set(0.04, 0.145, 0);
  fileDrawer.add(fdPaper);
  registerInteractable(interactables, fdFront, 'file_drawer', '檔案櫃抽屜');
  cabGroup.add(fileDrawer);
  group.add(cabGroup);

  // --- East Wall: Wall Key Locker (door hinges 90° revealing main_key, master_key, breaker_map) ---
  const lockerGroup = new THREE.Group();
  lockerGroup.name = 'interactable_key_locker';
  lockerGroup.position.set(W / 2 - 0.16, 1.48, -0.35);
  lockerGroup.rotation.y = -Math.PI / 2;

  const lockBack = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.84, 0.04), mats.darkIron);
  lockBack.position.z = -0.12;
  lockerGroup.add(lockBack);
  for (const sx of [-0.34, 0.34]) {
    const sideP = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.84, 0.24), mats.cabinetIron);
    sideP.position.set(sx, 0, 0);
    lockerGroup.add(sideP);
  }
  for (const sy of [-0.42, 0.42]) {
    const capP = new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.04, 0.24), mats.cabinetIron);
    capP.position.set(0, sy, 0);
    lockerGroup.add(capP);
  }

  // Hidden contents inside key locker
  const lockerContents = new THREE.Group();
  lockerContents.name = 'hidden_locker_contents';

  const mainKeyMesh = createKeyModel(mats, mats.agedBrass, 'full');
  mainKeyMesh.name = 'interactable_main_key_inplace';
  mainKeyMesh.rotation.z = -Math.PI / 2;
  mainKeyMesh.position.set(-0.18, 0.14, -0.06);
  lockerContents.add(mainKeyMesh);
  registerInteractable(interactables, mainKeyMesh, 'main_key', '大門鑰匙');

  const masterKeyMesh = createKeyModel(mats, mats.rustedIron, 'full');
  masterKeyMesh.name = 'interactable_master_key_inplace';
  masterKeyMesh.rotation.z = -Math.PI / 2;
  masterKeyMesh.position.set(0.02, 0.14, -0.06);
  lockerContents.add(masterKeyMesh);
  registerInteractable(interactables, masterKeyMesh, 'master_key', '萬用鑰匙');

  const breakerMapMesh = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.34, 0.012), mats.breakerMap);
  breakerMapMesh.name = 'interactable_breaker_map_inplace';
  breakerMapMesh.position.set(0.14, -0.16, -0.06);
  lockerContents.add(breakerMapMesh);
  registerInteractable(interactables, breakerMapMesh, 'breaker_map', '斷電位置圖');
  lockerGroup.add(lockerContents);

  // Locker door hinged on left post
  const lockerDoorPivot = new THREE.Group();
  lockerDoorPivot.position.set(-0.34, 0, 0.12);
  const lockerDoor = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.82, 0.035), mats.cabinetIron);
  lockerDoor.position.set(0.34, 0, 0);
  lockerDoorPivot.add(lockerDoor);
  const lockerPad = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.2, 0.03), mats.keypadLocked);
  lockerPad.position.set(0.56, 0, 0.025);
  lockerDoorPivot.add(lockerPad);
  registerInteractable(interactables, lockerDoor, 'key_locker', '警衛鑰匙櫃（密碼鎖）', {
    id: 'inspect_key_locker',
    label: '警衛鑰匙櫃細節',
    target: [W / 2 - 0.16, 1.48, -0.35],
    cameraPos: [W / 2 - 0.88, 1.48, -0.35],
    fov: 48,
    caption: '東牆金屬鑰匙櫃，密碼鎖盤按鍵 7、3、9 磨損最明顯。',
  });
  lockerGroup.add(lockerDoorPivot);
  group.add(lockerGroup);

  // --- East-South Static Props: Vintage Rounded 1950s Mini-Fridge, Beveled Ammo Case, Wall Shelf, Coat Rack ---
  const fridgeGroup = new THREE.Group();
  fridgeGroup.name = 'static_mini_fridge';
  fridgeGroup.position.set(W / 2 - 0.34, 0, 1.38);
  addContactShadow(group, mats, W / 2 - 0.34, 1.38, 0.34, 0.34);
  const fridgeBody = new THREE.Mesh(createBeveledPanel(0.54, 0.86, 0.56, 0.065, 0.025), mats.enamelware);
  fridgeBody.position.y = 0.45;
  fridgeGroup.add(fridgeBody);
  const fridgeDoor = new THREE.Mesh(createBeveledPanel(0.05, 0.8, 0.52, 0.04, 0.015), mats.enamelware);
  fridgeDoor.position.set(-0.27, 0.45, 0);
  fridgeGroup.add(fridgeDoor);
  const fHandleCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.295, 0.72, -0.18),
    new THREE.Vector3(-0.345, 0.7, -0.18),
    new THREE.Vector3(-0.345, 0.52, -0.18),
    new THREE.Vector3(-0.295, 0.5, -0.18),
  ]);
  fridgeGroup.add(new THREE.Mesh(new THREE.TubeGeometry(fHandleCurve, 10, 0.01, 6, false), mats.agedBrass));
  for (const fx of [-0.18, 0.18]) {
    for (const fz of [-0.18, 0.18]) {
      const foot = new THREE.Mesh(new THREE.CylinderGeometry(0.025, 0.02, 0.035, 8), mats.agedRubber);
      foot.position.set(fx, 0.018, fz);
      fridgeGroup.add(foot);
    }
  }
  group.add(fridgeGroup);
  registerInspectable(interactables, fridgeDoor, {
    id: 'inspect_fridge',
    label: '老式琺瑯小冰箱',
    target: [W / 2 - 0.38, 0.56, 1.38],
    cameraPos: [W / 2 - 1.32, 0.74, 1.15],
    fov: 50,
    caption: '老式琺瑯小冰箱門縫泛黃，上方放著生鏽彈藥箱。',
  });

  const ammoDecor = new THREE.Mesh(createBeveledPanel(0.32, 0.18, 0.18, 0.014, 0.006), mats.cabinetIron);
  ammoDecor.position.set(W / 2 - 0.34, 0.97, 1.38);
  ammoDecor.name = 'static_ammo_box';
  group.add(ammoDecor);

  const eastShelf = createLoadedWallShelf(mats, 0.96);
  eastShelf.rotation.y = -Math.PI / 2;
  eastShelf.position.set(W / 2 - 0.12, 1.62, 1.35);
  group.add(eastShelf);

  const guardCrate = createSlattedCrate(mats, 0.48, 0.4, 0.42);
  guardCrate.position.set(1.22, 0, 1.64);
  guardCrate.rotation.y = 0.08;
  addContactShadow(group, mats, 1.22, 1.64, 0.3, 0.28);
  group.add(guardCrate);

  const guardExt = createFireExtinguisher(mats);
  guardExt.position.set(2.26, 0, -1.68);
  addContactShadow(group, mats, 2.26, -1.68, 0.15, 0.15);
  group.add(guardExt);

  // Sculpted Vintage Tripod Coat Rack with Curved Hooks, Draped Trench Coat & Peaked Guard Cap
  const coatRack = new THREE.Group();
  coatRack.name = 'static_coat_rack';
  coatRack.position.set(-W / 2 + 0.42, 0, 1.48);
  addContactShadow(group, mats, -W / 2 + 0.42, 1.48, 0.26, 0.26);
  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2;
    const legC = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0.24, 0),
      new THREE.Vector3(Math.cos(a) * 0.14, 0.12, Math.sin(a) * 0.14),
      new THREE.Vector3(Math.cos(a) * 0.25, 0.015, Math.sin(a) * 0.25),
    ]);
    coatRack.add(new THREE.Mesh(new THREE.TubeGeometry(legC, 10, 0.016, 7, false), mats.darkIron));
    const hookC = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 1.56, 0),
      new THREE.Vector3(Math.cos(a) * 0.11, 1.59, Math.sin(a) * 0.11),
      new THREE.Vector3(Math.cos(a) * 0.13, 1.66, Math.sin(a) * 0.13),
    ]);
    coatRack.add(new THREE.Mesh(new THREE.TubeGeometry(hookC, 8, 0.008, 6, false), mats.agedBrass));
  }
  const rackPole = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.024, 1.68, 12), mats.rustedIron);
  rackPole.position.y = 0.88;
  coatRack.add(rackPole);

  // Draped folded old guard trench coat hanging over one hook
  const coatDrape = new THREE.Mesh(createDrapedClothGeo(0.36, 0.84, 0.025, 5), mats.agedFabric);
  coatDrape.position.set(0.09, 1.62, 0);
  coatRack.add(coatDrape);

  // Contoured peaked guard cap perched atop pole
  const capProfile = [
    new THREE.Vector2(0.088, 0),
    new THREE.Vector2(0.092, 0.028),
    new THREE.Vector2(0.118, 0.068),
    new THREE.Vector2(0.092, 0.085),
    new THREE.Vector2(0, 0.092),
  ];
  const capCrown = new THREE.Mesh(new THREE.LatheGeometry(capProfile, 18), mats.cabinetIron);
  capCrown.position.set(0, 1.7, 0);
  coatRack.add(capCrown);
  const capVisor = new THREE.Mesh(
    new THREE.CylinderGeometry(0.085, 0.095, 0.012, 12, 1, false, -Math.PI * 0.42, Math.PI * 0.84),
    mats.agedRubber,
  );
  capVisor.position.set(0, 1.71, 0.055);
  capVisor.rotation.x = 0.18;
  coatRack.add(capVisor);

  // Folded dark umbrella leaning against coat rack base
  const umbrellaShaft = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.022, 0.78, 8), mats.darkIron);
  umbrellaShaft.position.set(0.18, 0.39, -0.14);
  umbrellaShaft.rotation.z = 0.16;
  coatRack.add(umbrellaShaft);
  const umbrellaHook = new THREE.Mesh(new THREE.TorusGeometry(0.032, 0.008, 6, 10, Math.PI), mats.agedWood);
  umbrellaHook.position.set(0.11, 0.78, -0.14);
  coatRack.add(umbrellaHook);

  group.add(coatRack);
  const coatSpec = {
    id: 'inspect_coat_rack',
    label: '舊衣帽架與警衛外套',
    target: [-W / 2 + 0.44, 1.35, 1.48] as [number, number, number],
    cameraPos: [-W / 2 + 1.32, 1.38, 1.02] as [number, number, number],
    fov: 50,
    caption: '衣帽架掛著積灰舊警衛外套與大盤帽，底座斜靠著一把舊黑傘。',
  };
  registerInspectable(interactables, coatDrape, coatSpec);
  registerInspectable(interactables, capCrown, coatSpec);
  registerInspectable(interactables, rackPole, coatSpec);

  const guardDebris = createCornerDebris(mats, 67);
  guardDebris.position.set(0.42, 0, 1.65);
  group.add(guardDebris);

  // --- Strictly ONE Warm 2700K Desk Lamp Light Source (Dark Outside Its Cone!) ---
  const ambientFloor = new THREE.AmbientLight(0x161412, 0.09);
  group.add(ambientFloor);

  const deskLampTarget = new THREE.Object3D();
  deskLampTarget.position.set(-0.35, 0.35, -0.35);
  group.add(deskLampTarget);

  const deskLampLight = new THREE.SpotLight(0xffc375, 14.0, 8.0, Math.PI * 0.48, 0.74, 2.0);
  deskLampLight.position.set(-1.12, 1.28, -0.72);
  deskLampLight.target = deskLampTarget;
  if (!isSoftwareGl) {
    deskLampLight.castShadow = true;
    deskLampLight.shadow.mapSize.set(1024, 1024);
    deskLampLight.shadow.bias = -0.0008;
  }
  group.add(deskLampLight);

  // Animation states
  let lockerAngle = 0;
  let targetLockerAngle = 0;
  let fileDrawerX = 0.06;
  let targetFileDrawerX = 0.06;
  let hiddenDrawerZ = 0.12;
  let targetHiddenDrawerZ = 0.12;
  let backDoorAngle = 0;
  let targetBackDoorAngle = 0;
  let alarmActive = false;
  let initializedState = false;

  const fanRotor = deskFan.userData.fanRotor as THREE.Group | undefined;
  const fanHead = deskFan.userData.oscillateHead as THREE.Group | undefined;
  const clockSec = wallClock.userData.secondHand as THREE.Group | undefined;
  const clockMin = wallClock.userData.minuteHand as THREE.Group | undefined;

  const applyState = (state: GameState) => {
    const o = state.objects;
    screenMesh.material = o.monitor === 'view_yard' ? mats.monitorYard : mats.monitorCorridor;
    alarmActive = o.alarm_bell === 'triggered';
    alarmLight.material = alarmActive ? mats.alarmTriggered : mats.alarmIdle;

    targetFileDrawerX = o.file_drawer === 'open' ? 0.42 : 0.06;
    targetHiddenDrawerZ = o.hidden_drawer === 'open' ? 0.48 : 0.12;
    keyCardMesh.visible = o.hidden_drawer === 'open' && o.key_card === 'inplace';

    pliersGroup.visible = o.pliers === 'inplace';
    screwGroup.visible = o.screwdriver === 'inplace';
    flashGroup.visible = o.flashlight === 'inplace';

    targetLockerAngle = o.key_locker === 'open' ? -Math.PI * 0.56 : 0;
    lockerPad.material = o.key_locker === 'open' ? mats.keypadUnlocked : mats.keypadLocked;
    lockerContents.visible = o.key_locker === 'open';
    mainKeyMesh.visible = o.key_locker === 'open' && o.main_key === 'inplace';
    masterKeyMesh.visible = o.key_locker === 'open' && o.master_key === 'inplace';
    breakerMapMesh.visible = o.key_locker === 'open' && o.breaker_map === 'inplace';

    targetBackDoorAngle = o.back_door === 'open' ? Math.PI * 0.52 : 0;
    backDoorRig.latchMesh.position.x = o.back_door === 'open' ? 0.78 : 0.87;

    if (!initializedState || state.phase === 'title') {
      if (state.phase !== 'title') initializedState = true;
      backDoorAngle = targetBackDoorAngle;
      backDoorRig.doorPivot.rotation.y = backDoorAngle;
      lockerAngle = targetLockerAngle;
      lockerDoorPivot.rotation.y = lockerAngle;
      fileDrawerX = targetFileDrawerX;
      fileDrawer.position.x = fileDrawerX;
      hiddenDrawerZ = targetHiddenDrawerZ;
      hiddenDrawer.position.z = hiddenDrawerZ;
    }
  };

  const update = (dt: number, elapsed: number) => {
    const k = 1 - Math.exp(-8 * dt);
    lockerAngle += (targetLockerAngle - lockerAngle) * k;
    lockerDoorPivot.rotation.y = lockerAngle;

    fileDrawerX += (targetFileDrawerX - fileDrawerX) * k;
    fileDrawer.position.x = fileDrawerX;

    hiddenDrawerZ += (targetHiddenDrawerZ - hiddenDrawerZ) * k;
    hiddenDrawer.position.z = hiddenDrawerZ;

    backDoorAngle += (targetBackDoorAngle - backDoorAngle) * k;
    backDoorRig.doorPivot.rotation.y = backDoorAngle;

    // 1. Oscillating vintage desk fan with rapidly spinning brass blades
    if (fanRotor) fanRotor.rotation.z -= dt * 15.0;
    if (fanHead) fanHead.rotation.y = Math.sin(elapsed * 0.65) * 0.52;

    // 2. Realistic discrete ticking institutional wall clock
    if (clockSec) {
      const secInt = Math.floor(elapsed);
      const frac = elapsed - secInt;
      const tickBounce = frac < 0.08 ? Math.sin((frac / 0.08) * Math.PI) * 0.022 : 0;
      clockSec.rotation.z = -secInt * ((Math.PI * 2) / 60) - tickBounce;
    }
    if (clockMin) {
      clockMin.rotation.z = 1.88 - elapsed * ((Math.PI * 2) / 3600);
    }

    // 3. Alarm bell dome vibration & flashing strobe when triggered
    if (alarmActive) {
      alarmDome.position.x = Math.sin(elapsed * 58) * 0.008;
      mats.alarmTriggered.emissiveIntensity = 0.8 + (0.5 + 0.5 * Math.sin(elapsed * 12)) * 1.4;
    } else {
      alarmDome.position.x = 0;
    }

    // 4. Warm desk lamp subtle voltage breathe + volumetric dust shimmer + hanging coat breeze
    const warmPulse = 1 + Math.sin(elapsed * 18) * 0.015;
    deskLampLight.intensity = 14.0 * warmPulse;
    warmBulbMat.emissiveIntensity = 1.9 * warmPulse;
    deskVolCone.material.uniforms.uTime.value = elapsed;
    deskVolCone.material.uniforms.uOpacity.value = 0.155 * warmPulse;
    coatDrape.rotation.z = Math.sin(elapsed * 1.1) * 0.014;

    return { inDanger: false, dangerLabel: '' };
  };

  return {
    roomId: 'room_03_guard',
    group,
    bounds: { minX: -W / 2, maxX: W / 2, minZ: -D / 2, maxZ: D / 2 },
    colliders: [
      { minX: -1.48, maxX: 0.18, minZ: -0.96, maxZ: -0.14, id: 'desk' },
      { minX: -2.5, maxX: -1.85, minZ: -1.1, maxZ: 0.3, id: 'cabinets' },
      { minX: 1.84, maxX: 2.5, minZ: 1.05, maxZ: 1.72, id: 'fridge' },
    ],
    interactables,
    portals: [
      {
        doorId: 'door_guard_entry',
        side: 'entry',
        targetRoom: 'room_02_corridor',
        targetSpawnPortalId: 'door_to_guard',
        stateKey: 'end_gate',
        openValue: 'open',
        axis: [entryDoorX + 0.43, 0, D / 2],
        triggerCenter: [entryDoorX, 0, D / 2 - 0.35],
        triggerRadius: 0.6,
        label: '返回走廊・梯間',
      },
      {
        doorId: 'door_to_yard',
        side: 'exit',
        targetRoom: 'room_04_yard',
        targetSpawnPortalId: 'door_yard_entry',
        stateKey: 'back_door',
        openValue: 'open',
        axis: [backDoorX - 0.43, 0, -D / 2],
        triggerCenter: [backDoorX, 0, -D / 2 + 0.35],
        triggerRadius: 0.6,
        label: '前往放風場・圍牆邊',
      },
    ],
    openings: [
      {
        portalId: 'door_guard_entry',
        targetRoom: 'room_02_corridor',
        targetPortalId: 'door_to_guard',
        side: 'south',
        anchorX: entryDoorX,
        anchorZ: D / 2,
        ...cardinalOutwardNormal('south'),
        width: 0.9,
        height: 2.1,
        wallThickness: wallT,
        isOpen: (s) => s.objects.end_gate === 'open',
      },
      {
        portalId: 'door_to_yard',
        targetRoom: 'room_04_yard',
        targetPortalId: 'door_yard_entry',
        side: 'north',
        anchorX: backDoorX,
        anchorZ: -D / 2,
        ...cardinalOutwardNormal('north'),
        width: 0.9,
        height: 2.1,
        wallThickness: wallT,
        isOpen: (s) => s.objects.back_door === 'open',
      },
    ],
    setNeighborMode: (isNeighbor, sharedPortalId) => {
      entryDoorRig.root.visible = !(isNeighbor && sharedPortalId === 'door_guard_entry');
      backDoorRig.root.visible = !(isNeighbor && sharedPortalId === 'door_to_yard');
      if (!isSoftwareGl) {
        deskLampLight.castShadow = !isNeighbor;
      }
    },
    backgroundColor: 0x090a09,
    fogColor: 0x0c0d0c,
    fogDensity: 0.072,
    defaultSpawn: { x: -1.0, z: 1.25, yaw: -0.3 },
    portalSpawns: {
      door_guard_entry: { x: -1.0, z: 1.25, yaw: -0.3 },
      door_to_yard: { x: backDoorX, z: -1.25, yaw: Math.PI },
    },
    applyState,
    update,
    dispose: () => disposeRoomGeometries(group, extraMats),
  };
}
