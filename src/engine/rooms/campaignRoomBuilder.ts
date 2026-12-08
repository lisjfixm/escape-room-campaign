import * as THREE from 'three';
import {
  CAMPAIGN_ROOMS,
  COLLECTIBLE_ORDER,
  COLLECTIBLES_META,
  WallSide,
} from '../../game/campaignData';
import { computeCampaignPropPlacement, RectCollider } from '../../game/collision';
import { GameState, PortalDef, RoomId } from '../../game/types';
import {
  AnimatedBreakerRig,
  AnimatedStashRig,
  AnimatedValveRig,
  CollectiblePedestalRig,
  createBreakerBoxRig,
  createCollectiblePedestalRig,
  createNarrativeWallPlaque,
  createShippingContainer,
  createStashContainerRig,
  createValveWheelRig,
} from '../campaignProps';
import {
  createElectricArcSparks,
  createVolumetricCone,
  createWaterDripSystem,
  ElectricSparkRig,
  WaterDripRig,
} from '../fxKit';
import { MaterialLibrary } from '../materials';
import {
  addArchitecturalTrim,
  addFloorPuddle,
  createBeveledPanel,
  createCagedWallSconce,
  createCornerDebris,
  createEnamelPlaque,
  createFireExtinguisher,
  createIndustrialHangingLamp,
  createIndustrialPipeRun,
  createLoadedWallShelf,
  createRetroCRT,
  createRotaryPhone,
  createRustedDrum,
  createSlattedCrate,
  createSwivelGuardChair,
  createVintageDeskFan,
  createWallClock,
  createWallSwitchConduit,
  createWallVentGrille,
  createWorkDesk,
  getRetroCrtBaseOffset,
} from '../propKit';
import {
  addContactShadow,
  applyWorldWallUVs,
  BarredDoorRig,
  createBarredDoor,
  createFluorescentFixture,
  createWallWithDoorway,
  disposeRoomGeometries,
  registerInspectable,
  registerInteractable,
} from '../roomHelpers';
import { BuiltRoom, InteractableTarget } from './types';
import { cardinalOutwardNormal, DoorOpeningSpec } from '../../game/roomConnection';
import {
  computeDistantSilhouettes,
  computeOutdoorPerimeterPlan,
  OutdoorSidePlan,
} from '../../game/outdoorLayout';
import {
  buildOutdoorEnvironmentDetails,
  createOpenIronFenceWall,
  createTownBuildingFacade,
  OutdoorEnvironmentRig,
  populateOutdoorStreetscape,
} from '../outdoorKit';
import { enrichRoomWithV7Density } from '../v7RoomEnricher';
import { addChapterSignatureArchitecture } from '../chapterArchitecture';

function hashSeed(str: string): number {
  let h = 2166136261 >>> 0;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

interface ThemePalette {
  wallMat: THREE.Material;
  floorMat: THREE.Material;
  ceilMat: THREE.Material;
  bg: number;
  fog: number;
  fogDensity: number;
  lampColor: number;
  volColor: number;
  ambientColor: number;
  accentHex: string;
}

function getThemePalette(mats: MaterialLibrary, theme: string, isOutdoor?: boolean, roomId?: string): ThemePalette {
  if (roomId === 'room_44_reefer') {
    return {
      wallMat: mats.reeferSteel,
      floorMat: mats.sewerStone,
      ceilMat: mats.reeferSteel,
      bg: 0x0a1216,
      fog: 0x101c22,
      fogDensity: 0.082,
      lampColor: 0xbfe8ff,
      volColor: 0xb0e2ff,
      ambientColor: 0x182a34,
      accentHex: '#7cc4e8',
    };
  }
  switch (theme) {
    case 'sewer':
      return {
        wallMat: mats.sewerBrick,
        floorMat: mats.sewerStone,
        ceilMat: mats.sewerBrick,
        bg: 0x070d0b,
        fog: 0x0b1512,
        fogDensity: 0.088,
        lampColor: 0xbcded0,
        volColor: 0x9ed4be,
        ambientColor: 0x13201c,
        accentHex: '#7ab89e',
      };
    case 'town':
      return {
        wallMat: roomId === 'room_23_pharmacy' ? mats.pharmacyTile : mats.townStucco,
        floorMat: isOutdoor ? mats.asphalt : mats.shopWood,
        ceilMat: mats.plasterWall,
        bg: isOutdoor ? 0x101824 : 0x0c0b09,
        fog: isOutdoor ? 0x162130 : 0x12100d,
        fogDensity: isOutdoor ? 0.036 : 0.072,
        lampColor: isOutdoor ? 0xffdc96 : 0xf2d9aa,
        volColor: 0xffe0a8,
        ambientColor: isOutdoor ? 0x263244 : 0x1e1a14,
        accentHex: '#d4a662',
      };
    case 'precinct':
      return {
        wallMat: mats.corridorPlaster,
        floorMat: mats.precinctFloor,
        ceilMat: mats.concreteTrim,
        bg: isOutdoor ? 0x0c121a : 0x0b0f10,
        fog: isOutdoor ? 0x131b26 : 0x0f1416,
        fogDensity: isOutdoor ? 0.048 : 0.068,
        lampColor: 0xd4e4ea,
        volColor: 0xc2dce6,
        ambientColor: 0x182024,
        accentHex: '#84b0c9',
      };
    case 'train':
      return {
        wallMat: mats.railcarSteel,
        floorMat: isOutdoor ? mats.asphalt : mats.shopWood,
        ceilMat: mats.darkIron,
        bg: 0x090b0e,
        fog: 0x0f1217,
        fogDensity: isOutdoor ? 0.054 : 0.076,
        lampColor: 0xffd596,
        volColor: 0xffd28a,
        ambientColor: 0x1b1815,
        accentHex: '#d99852',
      };
    case 'dock':
      return {
        wallMat: isOutdoor ? mats.containerBlue : mats.corrugatedIron,
        floorMat: mats.pierPlank,
        ceilMat: mats.darkIron,
        bg: 0x080e16,
        fog: 0x0e1722,
        fogDensity: isOutdoor ? 0.048 : 0.065,
        lampColor: 0xffe0ab,
        volColor: 0xd9e8f5,
        ambientColor: 0x16212c,
        accentHex: '#7fa8c9',
      };
    case 'archive':
      return {
        wallMat: mats.archiveSlate,
        floorMat: mats.archiveSlate,
        ceilMat: mats.archiveSlate,
        bg: 0x08080a,
        fog: 0x0d0c10,
        fogDensity: 0.055,
        lampColor: 0xffdf99,
        volColor: 0xffd780,
        ambientColor: 0x201b14,
        accentHex: '#e3bc68',
      };
    default:
      return {
        wallMat: mats.blockWall,
        floorMat: mats.wornConcreteFloor,
        ceilMat: mats.plasterWall,
        bg: 0x0a0c0b,
        fog: 0x0e1110,
        fogDensity: 0.075,
        lampColor: 0xe6d4a8,
        volColor: 0xdcd0a6,
        ambientColor: 0x181c1a,
        accentHex: '#c8965d',
      };
  }
}

export function buildCampaignRoom(
  roomId: RoomId,
  mats: MaterialLibrary,
  isSoftwareGl: boolean,
): BuiltRoom {
  const spec = CAMPAIGN_ROOMS[roomId];
  const [W, D, H] = spec.dimensions;
  const seed = hashSeed(roomId);
  const palette = getThemePalette(mats, spec.theme, spec.isOutdoor, roomId);

  const group = new THREE.Group();
  group.name = `room_${roomId}`;
  const interactables: InteractableTarget[] = [];
  const colliders: RectCollider[] = [];
  const portals: PortalDef[] = [];
  const extraMats: THREE.Material[] = [];

  // ---------------------------------------------------------------------------
  // 1. Floor, Walls, Ceiling / Open Night Sky + Architectural Pilasters & Trim
  // ---------------------------------------------------------------------------
  const floorGeo = applyWorldWallUVs(new THREE.BoxGeometry(W + 0.4, 0.2, D + 0.4), 0, 0, 1.8);
  const floor = new THREE.Mesh(floorGeo, palette.floorMat);
  floor.position.set(0, -0.1, 0);
  floor.receiveShadow = true;
  floor.name = 'static_floor';
  group.add(floor);

  if (!spec.isOutdoor) {
    const ceilGeo = applyWorldWallUVs(new THREE.BoxGeometry(W + 0.4, 0.2, D + 0.4), 0, 0, 2.0);
    const ceil = new THREE.Mesh(ceilGeo, palette.ceilMat);
    ceil.position.set(0, H + 0.1, 0);
    ceil.name = 'static_ceiling';
    group.add(ceil);
  }

  const wallH = spec.isOutdoor ? Math.max(H, 4.1) : H;
  const wallT = 0.24;
  const doorW = 0.9;
  const doorH = 2.1;
  const usedSides = new Set<WallSide>(spec.connections.map((c) => c.side));
  const outdoorPerimeter: Record<WallSide, OutdoorSidePlan> | null = spec.isOutdoor
    ? computeOutdoorPerimeterPlan(spec)
    : null;
  let outdoorRig: OutdoorEnvironmentRig | null = null;

  if (spec.isOutdoor && outdoorPerimeter) {
    // Open-air outdoor architecture: moonlit night sky dome, distant ghost-town skyline,
    // wrought-iron street fences toward open air/outdoor neighbors, and weathered building facades toward indoor rooms!
    const silhouettes = computeDistantSilhouettes(spec, outdoorPerimeter);
    outdoorRig = buildOutdoorEnvironmentDetails(
      spec,
      outdoorPerimeter,
      silhouettes,
      mats,
      extraMats,
      isSoftwareGl,
      seed,
    );
    group.add(outdoorRig.exteriorWorldGroup);

    const buildOutdoorSide = (side: WallSide) => {
      const plan = outdoorPerimeter[side];
      const span = side === 'north' || side === 'south' ? W + wallT * 2 : D;
      const wallName = `static_wall_${side}`;
      let wallObj: THREE.Object3D;

      if (plan.kind === 'open_iron_fence') {
        wallObj = createOpenIronFenceWall(
          mats,
          span,
          wallT,
          plan.hasDoorway,
          doorW,
          doorH,
          spec.theme,
          wallName,
        );
      } else {
        wallObj = createTownBuildingFacade(
          mats,
          extraMats,
          span,
          wallH,
          wallT,
          plan.hasDoorway,
          doorW,
          doorH,
          palette.wallMat,
          spec.theme === 'town' && plan.kind === 'building_facade',
          wallName,
        );
      }

      if (side === 'north') {
        wallObj.position.set(0, 0, -D / 2 - wallT / 2);
      } else if (side === 'south') {
        wallObj.rotation.y = Math.PI;
        wallObj.position.set(0, 0, D / 2 + wallT / 2);
      } else if (side === 'west') {
        wallObj.rotation.y = Math.PI / 2;
        wallObj.position.set(-W / 2 - wallT / 2, 0, 0);
      } else {
        wallObj.rotation.y = -Math.PI / 2;
        wallObj.position.set(W / 2 + wallT / 2, 0, 0);
      }
      group.add(wallObj);
    };

    buildOutdoorSide('north');
    buildOutdoorSide('south');
    buildOutdoorSide('west');
    buildOutdoorSide('east');
  } else {
    // Indoor rooms: full-height masonry walls with real doorway cutouts, trim & structural ribs
    if (usedSides.has('north')) {
      const northWall = createWallWithDoorway(
        W + wallT * 2,
        wallH,
        wallT,
        0,
        doorW,
        doorH,
        palette.wallMat,
        'static_wall_north',
      );
      northWall.position.set(0, 0, -D / 2 - wallT / 2);
      group.add(northWall);
    } else {
      const northWall = new THREE.Mesh(
        applyWorldWallUVs(new THREE.BoxGeometry(W + wallT * 2, wallH, wallT), 0, wallH / 2),
        palette.wallMat,
      );
      northWall.position.set(0, wallH / 2, -D / 2 - wallT / 2);
      northWall.receiveShadow = true;
      northWall.name = 'static_wall_north';
      group.add(northWall);
    }

    if (usedSides.has('south')) {
      const southWall = createWallWithDoorway(
        W + wallT * 2,
        wallH,
        wallT,
        0,
        doorW,
        doorH,
        palette.wallMat,
        'static_wall_south',
      );
      southWall.position.set(0, 0, D / 2 + wallT / 2);
      group.add(southWall);
    } else {
      const southWall = new THREE.Mesh(
        applyWorldWallUVs(new THREE.BoxGeometry(W + wallT * 2, wallH, wallT), 0, wallH / 2),
        palette.wallMat,
      );
      southWall.position.set(0, wallH / 2, D / 2 + wallT / 2);
      southWall.receiveShadow = true;
      southWall.name = 'static_wall_south';
      group.add(southWall);
    }

    if (usedSides.has('west')) {
      const westWall = createWallWithDoorway(
        D,
        wallH,
        wallT,
        0,
        doorW,
        doorH,
        palette.wallMat,
        'static_wall_west',
      );
      westWall.rotation.y = Math.PI / 2;
      westWall.position.set(-W / 2 - wallT / 2, 0, 0);
      group.add(westWall);
    } else {
      const westWall = new THREE.Mesh(
        applyWorldWallUVs(new THREE.BoxGeometry(wallT, wallH, D), 0, wallH / 2),
        palette.wallMat,
      );
      westWall.position.set(-W / 2 - wallT / 2, wallH / 2, 0);
      westWall.receiveShadow = true;
      westWall.name = 'static_wall_west';
      group.add(westWall);
    }

    if (usedSides.has('east')) {
      const eastWall = createWallWithDoorway(
        D,
        wallH,
        wallT,
        0,
        doorW,
        doorH,
        palette.wallMat,
        'static_wall_east',
      );
      eastWall.rotation.y = Math.PI / 2;
      eastWall.position.set(W / 2 + wallT / 2, 0, 0);
      group.add(eastWall);
    } else {
      const eastWall = new THREE.Mesh(
        applyWorldWallUVs(new THREE.BoxGeometry(wallT, wallH, D), 0, wallH / 2),
        palette.wallMat,
      );
      eastWall.position.set(W / 2 + wallT / 2, wallH / 2, 0);
      eastWall.receiveShadow = true;
      eastWall.name = 'static_wall_east';
      group.add(eastWall);
    }

    addArchitecturalTrim(group, mats, W, D, H, {
      north: usedSides.has('north'),
      south: usedSides.has('south'),
      east: usedSides.has('east'),
      west: usedSides.has('west'),
    });

    // Structural ribs / columns tailored to indoor archetype (skip pilasters that would overlap East/West doorways)
    const ribCount = Math.max(2, Math.floor(D / 2.6));
    for (let i = 0; i < ribCount; i++) {
      const rz = -D / 2 + ((i + 0.5) / ribCount) * D;
      for (const sx of [-1, 1]) {
        const blocksDoor =
          Math.abs(rz) < 0.72 && ((sx < 0 && usedSides.has('west')) || (sx > 0 && usedSides.has('east')));
        if (blocksDoor) continue;
        const pilaster = new THREE.Mesh(
          new THREE.BoxGeometry(0.16, wallH, 0.22),
          spec.theme === 'archive' ? mats.archiveGold : mats.concreteTrim,
        );
        pilaster.position.set(sx * (W / 2 - 0.08), wallH / 2, rz);
        pilaster.name = 'static_pilaster';
        group.add(pilaster);
      }
      const beam = new THREE.Mesh(
        new THREE.BoxGeometry(W - 0.1, 0.16, 0.2),
        spec.theme === 'train' || spec.theme === 'dock' ? mats.darkIron : mats.concreteTrim,
      );
      beam.position.set(0, H - 0.08, rz);
      beam.name = 'static_ceiling_beam';
      group.add(beam);
    }
  }

  // ---------------------------------------------------------------------------
  // 2. Overhead Pipe Runs, Vents, Sconces, Wall Conduit, Clock & Corner Debris (Indoor only for wall fixtures!)
  // ---------------------------------------------------------------------------
  let wallClock: THREE.Group | null = null;
  if (spec.theme !== 'archive' && !spec.isOutdoor) {
    const pipeRun = createIndustrialPipeRun(mats, D - 0.4, 0.034, false);
    pipeRun.position.set(-W / 2 + 0.16, wallH - 0.34, 0);
    group.add(pipeRun);
    registerInspectable(interactables, pipeRun, {
      id: `inspect_${roomId}_pipes`,
      label: '管線與法蘭接頭',
      target: [-W / 2 + 0.2, wallH - 0.34, 0],
      cameraPos: [-W / 2 + 1.05, Math.min(2.15, wallH - 0.45), 0.35],
      fov: 46,
      caption: '鏽蝕生垢的工業管路與法蘭支架，接縫處滲出潮氣與水漬。',
    });

    const ventGrille = createWallVentGrille(mats, 0.54, 0.32);
    ventGrille.rotation.y = Math.PI / 2;
    ventGrille.position.set(-W / 2 + 0.03, Math.min(2.35, wallH - 0.48), -D * 0.26);
    group.add(ventGrille);
    registerInspectable(interactables, ventGrille, {
      id: `inspect_${roomId}_vent`,
      label: '百葉通風口格柵',
      target: [-W / 2 + 0.05, Math.min(2.35, wallH - 0.48), -D * 0.26],
      cameraPos: [-W / 2 + 0.85, Math.min(2.1, wallH - 0.6), -D * 0.22],
      fov: 44,
      caption: '積滿灰塵與蜘蛛網的鐵製百葉通風口，隱約傳來遠處低頻風聲。',
    });

    const wallSwitch = createWallSwitchConduit(mats, 1.32, wallH);
    wallSwitch.rotation.y = -Math.PI / 2;
    wallSwitch.position.set(W / 2 - 0.02, 0, D * 0.28);
    group.add(wallSwitch);
    registerInspectable(interactables, wallSwitch, {
      id: `inspect_${roomId}_conduit`,
      label: '明裝電線槽與開關',
      target: [W / 2 - 0.06, 1.32, D * 0.28],
      cameraPos: [W / 2 - 0.72, 1.38, D * 0.24],
      fov: 42,
      caption: '老舊生鏽的明裝鍍鋅電線管與撥動開關盒，外殼邊緣嚴重氧化。',
    });

    wallClock = createWallClock(mats);
    wallClock.rotation.y = -Math.PI / 2;
    wallClock.position.set(W / 2 - 0.04, Math.min(2.15, wallH - 0.65), -D * 0.28);
    group.add(wallClock);
    registerInspectable(interactables, wallClock, {
      id: `inspect_${roomId}_clock`,
      label: '老式壁掛圓鐘',
      target: [W / 2 - 0.05, Math.min(2.15, wallH - 0.65), -D * 0.28],
      cameraPos: [W / 2 - 0.76, Math.min(2.05, wallH - 0.72), -D * 0.24],
      fov: 42,
      caption: '玻璃面蒙塵的圓形掛鐘，秒針在潮濕空氣裡規律滴答跳動。',
    });
  }

  // Corner debris clusters in 2-3 corners (grounded cleanly, zero floating!)
  const debrisPositions: [number, number, number][] = [
    [-W / 2 + 0.45, D / 2 - 0.45, seed + 1],
    [W / 2 - 0.45, -D / 2 + 0.45, seed + 2],
    [W / 2 - 0.48, D / 2 - 0.48, seed + 3],
  ];
  debrisPositions.forEach(([dx, dz, s], idx) => {
    const deb = createCornerDebris(mats, s);
    deb.position.set(dx, 0, dz);
    group.add(deb);
    if (idx === 0) {
      registerInspectable(interactables, deb, {
        id: `inspect_${roomId}_debris`,
        label: '牆角碎磚與雜物堆',
        target: [dx, 0.14, dz],
        cameraPos: [dx + 0.65, 0.72, dz - 0.65],
        fov: 44,
        caption: '剝落的抹灰碎塊、鏽釘與廢紙散落於潮濕牆腳。',
      });
    }
  });

  // Narrative wall plaque / outdoor town street signpost (never floats in thin air on an open fence!)
  const plaqueX = usedSides.has('north')
    ? Math.max(-W / 2 + 0.62, Math.min(-W * 0.28, -1.06))
    : -W * 0.26;
  const northIsOpenFence = Boolean(outdoorPerimeter && outdoorPerimeter.north.kind === 'open_iron_fence');
  const plaqueZ = northIsOpenFence ? -D / 2 + 0.18 : -D / 2 + 0.04;
  const plaque = createNarrativeWallPlaque(
    extraMats,
    spec.name,
    spec.wallPlaqueText,
    1.04,
    0.46,
    palette.accentHex,
  );
  plaque.position.set(plaqueX, 1.72, plaqueZ);
  group.add(plaque);
  if (northIsOpenFence) {
    for (const px of [-0.36, 0.36]) {
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.024, 0.028, 1.88, 6), mats.darkIron);
      post.position.set(plaqueX + px, 0.94, plaqueZ - 0.03);
      group.add(post);
    }
  }
  registerInspectable(interactables, plaque, {
    id: `inspect_${roomId}_plaque`,
    label: `區域標示牌：${spec.name}`,
    target: [plaqueX, 1.72, plaqueZ],
    cameraPos: [plaqueX, 1.66, -D / 2 + 0.96],
    fov: 42,
    caption: `${spec.wallPlaqueText}——${spec.role}`,
  });

  // ---------------------------------------------------------------------------
  // 3. Bidirectional Door Portals & Guaranteed Clear Entry Spawns
  // ---------------------------------------------------------------------------
  const portalSpawns: Record<string, { x: number; z: number; yaw: number }> = {};
  const doorRigs: {
    portalObjId: string;
    rig: BarredDoorRig;
    connTarget: RoomId;
    requiresMech?: boolean;
    requiresItem?: string;
    curAngle: number;
    initialized: boolean;
  }[] = [];
  const openings: DoorOpeningSpec[] = [];

  spec.connections.forEach((conn) => {
    const portalObjId = `portal__${roomId}__${conn.targetRoom}`;
    const sidePlan = outdoorPerimeter?.[conn.side];
    const isSolid =
      spec.theme !== 'prison' &&
      spec.theme !== 'sewer' &&
      sidePlan?.kind !== 'open_iron_fence';
    const rig = createBarredDoor(mats, portalObjId, isSolid);

    let px = 0;
    let pz = 0;
    let anchorX = 0;
    let anchorZ = 0;
    let rotY = 0;
    let spawnX = 0;
    let spawnZ = 0;
    let spawnYaw = 0;

    if (conn.side === 'north') {
      px = 0;
      pz = -D / 2 + 0.02;
      anchorX = 0;
      anchorZ = -D / 2;
      rotY = 0;
      spawnX = 0;
      spawnZ = -D / 2 + 1.1;
      spawnYaw = Math.PI;
    } else if (conn.side === 'south') {
      px = 0;
      pz = D / 2 - 0.02;
      anchorX = 0;
      anchorZ = D / 2;
      rotY = Math.PI;
      spawnX = 0;
      spawnZ = D / 2 - 1.1;
      spawnYaw = 0;
    } else if (conn.side === 'east') {
      px = W / 2 - 0.02;
      pz = 0;
      anchorX = W / 2;
      anchorZ = 0;
      rotY = -Math.PI / 2;
      spawnX = W / 2 - 1.1;
      spawnZ = 0;
      spawnYaw = Math.PI / 2;
    } else {
      px = -W / 2 + 0.02;
      pz = 0;
      anchorX = -W / 2;
      anchorZ = 0;
      rotY = Math.PI / 2;
      spawnX = -W / 2 + 1.1;
      spawnZ = 0;
      spawnYaw = -Math.PI / 2;
    }

    rig.root.position.set(px, 0, pz);
    rig.root.rotation.y = rotY;
    group.add(rig.root);

    // Overhead illuminated destination sign plaque above every portal!
    const destSign = createEnamelPlaque(
      mats,
      extraMats,
      CAMPAIGN_ROOMS[conn.targetRoom]?.name || conn.label,
      conn.isLevelExit ? '跨章節出口' : conn.requiresMech ? '需解鎖機關' : '可通行通道',
      0.56,
      0.18,
      conn.isLevelExit ? 'warning' : 'dark',
    );
    destSign.position.set(0, 2.28, 0.09);
    rig.root.add(destSign);

    registerInteractable(interactables, rig.hitBox, portalObjId, conn.label);
    doorRigs.push({
      portalObjId,
      rig,
      connTarget: conn.targetRoom,
      requiresMech: conn.requiresMech,
      requiresItem: conn.requiresItem,
      curAngle: 0,
      initialized: false,
    });

    const targetPortalId =
      roomId === 'room_06_storage' && conn.targetRoom === 'room_02_corridor'
        ? 'door_to_storage'
        : roomId === 'room_10_well' && conn.targetRoom === 'room_05_gate'
          ? 'door_final_escape'
          : `portal__${conn.targetRoom}__${roomId}`;

    openings.push({
      portalId: portalObjId,
      targetRoom: conn.targetRoom,
      targetPortalId,
      side: conn.side,
      anchorX,
      anchorZ,
      ...cardinalOutwardNormal(conn.side),
      width: doorW,
      height: doorH,
      wallThickness: wallT,
      extraGap:
        roomId === 'room_10_well' && conn.targetRoom === 'room_05_gate' ? 3.1 : 0,
      isLevelExit: conn.isLevelExit,
      isOpen: (state: GameState) => {
        if (conn.targetRoom === 'room_99_archive' && state.collectibles.length < 6) {
          return false;
        }
        if (conn.requiresMech && state.campaignObjects[`${roomId}__mech`] !== 'active') {
          return false;
        }
        if (conn.requiresItem && !state.campaignItems.includes(conn.requiresItem)) {
          return false;
        }
        return true;
      },
    });

    portalSpawns[portalObjId] = { x: spawnX, z: spawnZ, yaw: spawnYaw };
    portals.push({
      doorId: portalObjId,
      side: conn.side === 'south' ? 'entry' : 'exit',
      targetRoom: conn.targetRoom,
      targetSpawnPortalId: targetPortalId,
      stateKey: `${roomId}__mech`,
      openValue: 'active',
      axis: [px, 0, pz],
      triggerCenter: [spawnX, 0, spawnZ],
      triggerRadius: 0.65,
      label: conn.label,
    });
  });

  // ---------------------------------------------------------------------------
  // 4. Archetype-Authentic Furnishing & Scenic Props (22–34 static_ items)
  // ---------------------------------------------------------------------------
  let waterPlane: THREE.Mesh | null = null;
  let waterBaseY = 0.16;
  const drips: WaterDripRig[] = [];
  let sparksRig: ElectricSparkRig | null = null;
  let animatedFan: THREE.Group | null = null;
  let searchlightPivot: THREE.Group | null = null;
  let finalGatePanel: THREE.Mesh | null = null;
  let finalBarrierPivot: THREE.Group | null = null;
  let deskPos: { x: number; y: number; z: number } | null = null;

  // Water channel / puddles & dripping ripples
  if (spec.hasWater) {
    if (spec.theme === 'sewer') {
      const channelW = Math.min(1.5, W * 0.36);
      waterPlane = new THREE.Mesh(
        new THREE.PlaneGeometry(channelW, D - 0.6),
        mats.murkyWater,
      );
      waterPlane.rotation.x = -Math.PI / 2;
      waterBaseY = spec.mechanism?.lowersWater ? 0.24 : 0.06;
      waterPlane.position.set(0, waterBaseY, 0);
      waterPlane.name = 'static_sewer_water_channel';
      group.add(waterPlane);
      registerInspectable(interactables, waterPlane, {
        id: `inspect_${roomId}_water`,
        label: '下水道渾濁積水渠',
        target: [0, waterBaseY, 0],
        cameraPos: [0.85, 0.92, 0.9],
        fov: 46,
        caption: '泛著油膜的深綠積水順著中央水渠緩流，可藉由泵房或閥門降低水位。',
      });
    } else {
      addFloorPuddle(group, mats, -W * 0.2, D * 0.14, 0.52, 0.42, 0.3);
      addFloorPuddle(group, mats, W * 0.22, -D * 0.18, 0.44, 0.56, -0.5);
    }
    const d1 = createWaterDripSystem(extraMats, -W * 0.22, wallH - 0.35, -D * 0.12, 0.012, 2.9, 0.4);
    const d2 = createWaterDripSystem(extraMats, W * 0.2, wallH - 0.35, D * 0.15, 0.012, 3.7, 1.7);
    group.add(d1.group, d2.group);
    drips.push(d1, d2);
  }

  // High-voltage sparks in pump/utility/gangway/booth
  if (spec.hasSparks) {
    sparksRig = createElectricArcSparks(extraMats, 1.2, 0);
    sparksRig.group.position.set(-W / 2 + 0.24, 1.65, -D * 0.15);
    group.add(sparksRig.group);
  }

  // Theme-specific signature large props (placed strictly in clear corner quadrants away from portal lanes!)
  const swX = -W / 2 + 0.68;
  const swZ = D / 2 - 0.72;
  const neX = W / 2 - 0.72;
  const neZ = -D / 2 + 0.72;
  const seX = W / 2 - 0.72;
  const seZ = D / 2 - 0.72;
  const nwX = -W / 2 + 0.72;
  const nwZ = -D / 2 + 0.72;

  if (spec.id === 'room_99_archive') {
    // Iconic Hidden Archive Rotunda architecture: central octagonal dais + gilded bookcases on corners
    const dais = new THREE.Mesh(new THREE.CylinderGeometry(1.18, 1.32, 0.16, 8), mats.archiveSlate);
    dais.position.set(0, 0.08, -0.35);
    dais.name = 'static_archive_dais';
    group.add(dais);
    const daisRim = new THREE.Mesh(new THREE.TorusGeometry(1.22, 0.03, 8, 24), mats.archiveGold);
    daisRim.rotation.x = Math.PI / 2;
    daisRim.position.set(0, 0.17, -0.35);
    group.add(daisRim);
    colliders.push({ minX: -0.95, maxX: 0.95, minZ: -1.25, maxZ: 0.55, id: 'archive_dais' });

    for (const [bx, bz, rot] of [
      [nwX, nwZ, 0.45],
      [neX, neZ, -0.45],
      [swX, swZ, -0.45],
      [seX, seZ, 0.45],
    ] as [number, number, number][]) {
      const shelf = createLoadedWallShelf(mats, 1.1);
      shelf.position.set(bx, 1.38, bz);
      shelf.rotation.y = rot;
      group.add(shelf);
    }
  } else if (spec.theme === 'dock' && W >= 7.5) {
    // Full-scale ISO corrugated shipping containers (2.15m W x 2.55m H x 3.6m L) clear of doorway lanes
    const c1Z = -Math.max(D * 0.28, 2.15);
    const c1 = createShippingContainer(mats, 3.6, 2.15, 2.55, true);
    c1.position.set(-W / 2 + 1.18, 0, c1Z);
    group.add(c1);
    colliders.push({ minX: -W / 2, maxX: -W / 2 + 2.3, minZ: c1Z - 1.85, maxZ: c1Z + 1.85, id: 'container_1' });
    registerInspectable(interactables, c1, {
      id: `inspect_${roomId}_container`,
      label: '海運藍色貨櫃與鉛封鎖桿',
      target: [-W / 2 + 2.2, 1.32, c1Z],
      cameraPos: [-W / 2 + 3.25, 1.52, c1Z + 0.72],
      fov: 46,
      caption: '全尺寸鏽蝕浪板貨櫃側面印有七號碼頭編號，垂直鎖桿掛著厚重海鹽結晶。',
    });

    const c2Z = Math.max(D * 0.29, 2.2);
    const c2 = createShippingContainer(mats, 3.4, 2.15, 2.55, false);
    c2.position.set(W / 2 - 1.18, 0, c2Z);
    group.add(c2);
    colliders.push({ minX: W / 2 - 2.3, maxX: W / 2, minZ: c2Z - 1.75, maxZ: c2Z + 1.75, id: 'container_2' });
  } else {
    // Indoor wall shelf & office desk ensemble — skip indoor shelves/desks/extinguishers in open-air outdoor streets!
    if (!spec.isOutdoor) {
      const shelf = createLoadedWallShelf(mats, Math.min(1.05, W * 0.28));
      shelf.position.set(nwX + 0.22, 1.38, -D / 2 + 0.14);
      group.add(shelf);
      registerInspectable(interactables, shelf, {
        id: `inspect_${roomId}_shelf`,
        label: '層架與雜物罐瓶',
        target: [nwX + 0.22, 1.42, -D / 2 + 0.16],
        cameraPos: [nwX + 0.28, 1.48, -D / 2 + 0.96],
        fov: 44,
        caption: '堆放著泛黃舊書、鐵罐與封存藥瓶的層架，木板邊緣受潮翹曲。',
      });
    }

    const crateA = createSlattedCrate(mats, 0.56, 0.46, 0.48);
    crateA.position.set(swX, 0, swZ);
    crateA.rotation.y = 0.18;
    addContactShadow(group, mats, swX, swZ, 0.36, 0.34);
    group.add(crateA);
    colliders.push({ minX: swX - 0.35, maxX: swX + 0.35, minZ: swZ - 0.35, maxZ: swZ + 0.35, id: 'crate_sw' });

    const drum = createRustedDrum(mats, seed % 2 === 0);
    drum.position.set(seX, 0, seZ);
    addContactShadow(group, mats, seX, seZ, 0.34, 0.34);
    group.add(drum);
    colliders.push({ minX: seX - 0.34, maxX: seX + 0.34, minZ: seZ - 0.34, maxZ: seZ + 0.34, id: 'drum_se' });
    registerInspectable(interactables, drum, {
      id: `inspect_${roomId}_drum`,
      label: '生鏽工業鐵桶',
      target: [seX, 0.5, seZ],
      cameraPos: [seX - 0.78, 0.95, seZ - 0.65],
      fov: 44,
      caption: '表面剝落漆皮與油漬的鋼製油桶，桶身留有模糊編號噴漆。',
    });

    // Desk / workbench ensemble in NE quadrant for INDOOR office/precinct/town/dock/crew rooms
    if (!spec.isOutdoor && W >= 4.4 && (spec.theme === 'precinct' || spec.theme === 'town' || spec.theme === 'dock' || spec.archetype === 'C' || spec.archetype === 'K')) {
      const deskH = 0.76;
      const desk = createWorkDesk(mats, 1.16, deskH, 0.6, true);
      desk.position.set(neX - 0.16, 0, neZ + 0.1);
      deskPos = { x: neX - 0.16, y: deskH, z: neZ + 0.1 };
      addContactShadow(group, mats, neX - 0.16, neZ + 0.1, 0.62, 0.34);
      group.add(desk);
      colliders.push({ minX: neX - 0.75, maxX: neX + 0.45, minZ: neZ - 0.22, maxZ: neZ + 0.42, id: 'desk_ne' });

      if (spec.theme === 'precinct' || spec.archetype === 'C') {
        const crtH = 0.29;
        const crt = createRetroCRT(mats, mats.monitorCorridor, 0.36, crtH, 0.28);
        crt.group.position.set(neX - 0.34, deskH + getRetroCrtBaseOffset(crtH), neZ + 0.06);
        crt.group.rotation.y = -0.35;
        group.add(crt.group);
        registerInspectable(interactables, crt.group, {
          id: `inspect_${roomId}_crt`,
          label: '老式綠螢監視終端',
          target: [neX - 0.34, deskH + crtH * 0.55, neZ + 0.06],
          cameraPos: [neX - 0.82, 1.12, neZ + 0.72],
          fov: 40,
          caption: '微弱閃爍著掃描線的舊型監視器，螢幕邊緣沾滿指紋與灰塵。',
        });

        const chair = createSwivelGuardChair(mats);
        chair.position.set(neX - 0.25, 0, neZ + 0.78);
        chair.rotation.y = Math.PI * 0.85;
        group.add(chair);
      } else {
        const phone = createRotaryPhone(mats);
        phone.position.set(neX - 0.32, deskH, neZ + 0.08);
        phone.rotation.y = -0.3;
        group.add(phone);
        registerInspectable(interactables, phone, {
          id: `inspect_${roomId}_phone`,
          label: '老式撥盤電話機',
          target: [neX - 0.32, 0.84, neZ + 0.08],
          cameraPos: [neX - 0.72, 1.06, neZ + 0.65],
          fov: 40,
          caption: '線路早已剪斷的黑膠撥盤電話，撥號孔邊緣磨損發亮。',
        });
      }

      animatedFan = createVintageDeskFan(mats);
      animatedFan.position.set(neX + 0.16, deskH, neZ + 0.12);
      animatedFan.rotation.y = -0.5;
      group.add(animatedFan);
    }

    // Fire extinguisher mounted near corner (indoor rooms only)
    if (!spec.isOutdoor) {
      const ext = createFireExtinguisher(mats);
      ext.position.set(-W / 2 + 0.22, 0, -D * 0.35);
      group.add(ext);
      registerInspectable(interactables, ext, {
        id: `inspect_${roomId}_extinguisher`,
        label: '過期紅色滅火器',
        target: [-W / 2 + 0.22, 0.38, -D * 0.35],
        cameraPos: [-W / 2 + 0.86, 0.68, -D * 0.28],
        fov: 44,
        caption: '壓力錶早已歸零的乾粉滅火器，瓶身紅漆起泡生鏽。',
      });
    }
  }

  // Final L6 Harbor Main Gate + Boom Barrier on North Wall of room_57_gate!
  if (roomId === 'room_57_gate') {
    const gateFrame = new THREE.Group();
    gateFrame.position.set(0, 0, -D / 2 + 0.12);
    finalGatePanel = new THREE.Mesh(
      createBeveledPanel(2.6, 2.5, 0.12, 0.02, 0.008),
      mats.rustedIron,
    );
    finalGatePanel.position.set(0, 1.25, 0);
    gateFrame.add(finalGatePanel);
    registerInteractable(interactables, finalGatePanel, 'room_57_gate__final_exit', '港區最終大閘門（逃離港區）');

    finalBarrierPivot = new THREE.Group();
    finalBarrierPivot.position.set(-1.35, 0.95, 0.35);
    const arm = new THREE.Mesh(new THREE.BoxGeometry(2.65, 0.1, 0.08), mats.barrierStripe);
    arm.position.set(1.32, 0, 0);
    finalBarrierPivot.add(arm);
    gateFrame.add(finalBarrierPivot);
    group.add(gateFrame);
  }

  // ---------------------------------------------------------------------------
  // 5. Room Clues (Interactive Paper Notes / Plaques) — Portal-Aware Layout
  // ---------------------------------------------------------------------------
  const propPlacement = computeCampaignPropPlacement(
    W,
    D,
    usedSides,
    spec.clues.length,
    Boolean(spec.collectibleId),
  );

  spec.clues.forEach((clue, i) => {
    const noteStand = new THREE.Group();
    const { x: nx, z: nz } = propPlacement.cluePositions[i];
    noteStand.position.set(nx, 0, nz);

    const standH = spec.isOutdoor ? 0.58 : 0.72;
    if (spec.isOutdoor) {
      // Outdoor weathered wooden cargo crate with corner battens & iron straps (natural on streets/piers)
      const crateBody = new THREE.Mesh(
        createBeveledPanel(0.56, standH, 0.44, 0.014, 0.006),
        mats.agedWood,
      );
      crateBody.position.y = standH * 0.5;
      crateBody.castShadow = true;
      crateBody.receiveShadow = true;
      noteStand.add(crateBody);
      for (const sx of [-0.26, 0.26]) {
        const batten = new THREE.Mesh(new THREE.BoxGeometry(0.045, standH + 0.008, 0.455), mats.darkWood);
        batten.position.set(sx, standH * 0.5, 0);
        noteStand.add(batten);
      }
      for (const sy of [0.14, standH - 0.12]) {
        const strap = new THREE.Mesh(new THREE.BoxGeometry(0.575, 0.024, 0.455), mats.rustedIron);
        strap.position.set(0, sy, 0);
        noteStand.add(strap);
      }
    } else {
      const standTable = createWorkDesk(mats, 0.54, standH, 0.42, false);
      noteStand.add(standTable);
    }
    const folder = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.005, 0.32), mats.cardboard);
    folder.position.set(0, standH + 0.0025, 0);
    folder.rotation.y = 0.08;
    noteStand.add(folder);
    const paper = new THREE.Mesh(new THREE.BoxGeometry(0.21, 0.003, 0.297), mats.oldPaper);
    paper.position.set(0.01, standH + 0.0065, 0);
    paper.rotation.y = 0.18;
    noteStand.add(paper);
    const paperHit = new THREE.Mesh(
      new THREE.BoxGeometry(0.46, 0.26, 0.42),
      new THREE.MeshBasicMaterial({ visible: false }),
    );
    paperHit.position.set(0, standH + 0.08, 0);
    noteStand.add(paperHit);

    const clueObjId = `${roomId}__clue__${clue.id}`;
    registerInteractable(interactables, paperHit, clueObjId, `檢視線索：${clue.title}`, {
      id: `inspect_${clue.id}`,
      label: clue.title,
      target: [nx, standH + 0.02, nz],
      cameraPos: [nx, standH + 0.54, nz + 0.42],
      fov: 40,
      caption: clue.body,
    });
    group.add(noteStand);
    colliders.push({ minX: nx - 0.3, maxX: nx + 0.3, minZ: nz - 0.26, maxZ: nz + 0.26, id: `clue_stand_${i}` });
  });

  // ---------------------------------------------------------------------------
  // 6. Interactive Stash Container, Primary Mechanism & Collectibles
  // ---------------------------------------------------------------------------
  let stashRig: AnimatedStashRig | null = null;
  if (spec.stash) {
    stashRig = createStashContainerRig(mats, extraMats, spec.stash.containerType);
    const { x: stX, z: stZ } = propPlacement.stashPos;
    stashRig.group.position.set(stX, 0, stZ);
    stashRig.group.rotation.y = Math.PI / 2;
    addContactShadow(group, mats, stX, stZ, 0.42, 0.38);
    group.add(stashRig.group);
    registerInteractable(interactables, stashRig.hitBox, `${roomId}__stash`, spec.stash.label, {
      id: `inspect_${roomId}_stash`,
      label: spec.stash.label,
      target: [stX, 0.65, stZ],
      cameraPos: [stX + 0.88, 1.05, stZ + 0.25],
      fov: 44,
      caption: `仔細檢查${spec.stash.label}，內部可能藏有本區關鍵道具。`,
    });
    colliders.push({ minX: stX - 0.4, maxX: stX + 0.4, minZ: stZ - 0.42, maxZ: stZ + 0.42, id: 'stash_box' });
  }

  let valveRig: AnimatedValveRig | null = null;
  let breakerRig: AnimatedBreakerRig | null = null;
  let keypadMesh: THREE.Mesh | null = null;
  let hoistMesh: THREE.Group | null = null;

  if (spec.mechanism) {
    const { x: mx, z: mz } = propPlacement.wallMechPos;
    // If mounted along an open outdoor iron fence, bolt onto a grounded outdoor concrete control pillar!
    if (
      outdoorPerimeter?.east.kind === 'open_iron_fence' &&
      spec.mechanism.kind !== 'archive_console' &&
      spec.mechanism.kind !== 'hoist'
    ) {
      const pillar = new THREE.Mesh(
        new THREE.BoxGeometry(0.24, 1.78, 0.48),
        mats.concreteTrim,
      );
      pillar.position.set(mx + 0.08, 0.89, mz);
      pillar.castShadow = true;
      pillar.receiveShadow = true;
      group.add(pillar);
    }
    if (spec.mechanism.kind === 'archive_console') {
      // Center Obsidian & Gold Master Truth Console inside room_99_archive
      const consoleGrp = new THREE.Group();
      consoleGrp.position.set(0, 0.16, -0.35);
      const ped = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.42, 0.96, 8), mats.archiveSlate);
      ped.position.y = 0.48;
      consoleGrp.add(ped);
      const topBook = new THREE.Mesh(createBeveledPanel(0.46, 0.08, 0.36, 0.015, 0.008), mats.archiveGold);
      topBook.position.set(0, 1.0, 0);
      topBook.rotation.x = 0.22;
      consoleGrp.add(topBook);
      const hit = new THREE.Mesh(
        new THREE.BoxGeometry(0.85, 1.35, 0.85),
        new THREE.MeshBasicMaterial({ visible: false }),
      );
      hit.position.y = 0.68;
      consoleGrp.add(hit);
      group.add(consoleGrp);
      registerInteractable(interactables, hit, `${roomId}__mech`, spec.mechanism.label);
    } else if (spec.mechanism.kind === 'valve') {
      valveRig = createValveWheelRig(mats);
      valveRig.group.position.set(mx, 1.28, mz);
      valveRig.group.rotation.y = -Math.PI / 2;
      group.add(valveRig.group);
      registerInteractable(interactables, valveRig.hitBox, `${roomId}__mech`, spec.mechanism.label, {
        id: `inspect_${roomId}_mech`,
        label: spec.mechanism.label,
        target: [mx - 0.12, 1.28, mz],
        cameraPos: [mx - 0.82, 1.35, mz + 0.18],
        fov: 42,
        caption: '重型鑄鐵手輪與黃銅閥軸，轉動後可控制液壓或開啟通道。',
      });
    } else if (spec.mechanism.kind === 'keypad') {
      keypadMesh = new THREE.Mesh(createBeveledPanel(0.06, 0.36, 0.26, 0.012, 0.006), mats.keypadLocked);
      keypadMesh.position.set(mx, 1.38, mz);
      group.add(keypadMesh);
      const hit = new THREE.Mesh(
        new THREE.BoxGeometry(0.28, 0.48, 0.38),
        new THREE.MeshBasicMaterial({ visible: false }),
      );
      hit.position.set(mx - 0.06, 1.38, mz);
      group.add(hit);
      registerInteractable(interactables, hit, `${roomId}__mech`, spec.mechanism.label, {
        id: `inspect_${roomId}_mech`,
        label: spec.mechanism.label,
        target: [mx, 1.38, mz],
        cameraPos: [mx - 0.62, 1.38, mz],
        fov: 40,
        caption: spec.mechanism.codeHint || '氧化黃銅四位數密碼盤。',
      });
    } else if (spec.mechanism.kind === 'hoist') {
      hoistMesh = new THREE.Group();
      hoistMesh.position.set(0, 0, -D * 0.25);
      const cage = new THREE.Mesh(createBeveledPanel(0.92, 0.56, 0.72, 0.016, 0.008), mats.rustedIron);
      cage.position.y = 1.65;
      hoistMesh.add(cage);
      const chain = new THREE.Mesh(new THREE.CylinderGeometry(0.018, 0.018, Math.max(0.6, H - 1.9), 8), mats.darkIron);
      chain.position.y = 1.9 + Math.max(0.3, (H - 1.9) / 2);
      hoistMesh.add(chain);
      const hit = new THREE.Mesh(
        new THREE.BoxGeometry(1.15, 1.15, 0.95),
        new THREE.MeshBasicMaterial({ visible: false }),
      );
      hit.position.y = 1.55;
      hoistMesh.add(hit);
      group.add(hoistMesh);
      registerInteractable(interactables, hit, `${roomId}__mech`, spec.mechanism.label);
    } else {
      // breaker / lever / pry_breach -> animated heavy breaker/lever rig
      breakerRig = createBreakerBoxRig(mats, extraMats);
      breakerRig.group.position.set(mx, 1.32, mz);
      breakerRig.group.rotation.y = -Math.PI / 2;
      group.add(breakerRig.group);
      registerInteractable(interactables, breakerRig.hitBox, `${roomId}__mech`, spec.mechanism.label, {
        id: `inspect_${roomId}_mech`,
        label: spec.mechanism.label,
        target: [mx - 0.1, 1.32, mz],
        cameraPos: [mx - 0.78, 1.38, mz + 0.18],
        fov: 42,
        caption: '重型鑄鐵機關箱與黑膠操作桿，指示燈顯示目前解鎖狀態。',
      });
    }
  }

  // Hidden Collectible Pedestal (in branch rooms)
  let collectibleRig: CollectiblePedestalRig | null = null;
  if (spec.collectibleId) {
    const cMeta = COLLECTIBLES_META[spec.collectibleId];
    collectibleRig = createCollectiblePedestalRig(mats, extraMats, cMeta, false);
    const { x: cx, z: cz } = propPlacement.collectiblePos;
    collectibleRig.group.position.set(cx, 0, cz);
    group.add(collectibleRig.group);
    registerInteractable(interactables, collectibleRig.hitBox, cMeta.id, `拾取隱藏收集品：${cMeta.name}`, {
      id: `inspect_${cMeta.id}`,
      label: cMeta.name,
      target: [cx, 1.08, cz],
      cameraPos: [cx, 1.32, cz + 0.68],
      fov: 38,
      caption: cMeta.description,
    });
    colliders.push({ minX: cx - 0.36, maxX: cx + 0.36, minZ: cz - 0.36, maxZ: cz + 0.36, id: 'collectible_plinth' });
  }

  // 6 Ceremonial Collectible Display Pedestals in room_99_archive!
  const archivePedestals: { cid: string; rig: CollectiblePedestalRig }[] = [];
  if (roomId === 'room_99_archive') {
    const radius = 2.25;
    COLLECTIBLE_ORDER.forEach((cid, i) => {
      // Frame the west entry aisle cleanly while fanning 6 pedestals symmetrically around the dais
      const angle = -Math.PI * 0.36 + (i / 5) * (Math.PI * 1.48);
      const px = Math.sin(angle) * radius;
      const pz = -0.35 - Math.cos(angle) * radius;
      const meta = COLLECTIBLES_META[cid];
      const rig = createCollectiblePedestalRig(mats, extraMats, meta, true);
      rig.group.position.set(px, 0, pz);
      group.add(rig.group);
      registerInteractable(
        interactables,
        rig.hitBox,
        `archive_slot_${i + 1}`,
        `黃銅展台 #${i + 1}（${meta.name}）`,
        {
          id: `inspect_archive_slot_${i + 1}`,
          label: `檔案展台 #${i + 1}：${meta.name}`,
          target: [px, 1.08, pz],
          cameraPos: [px * 0.68, 1.32, -0.35 + (pz + 0.35) * 0.68],
          fov: 40,
          caption: meta.loreText,
        },
      );
      colliders.push({ minX: px - 0.32, maxX: px + 0.32, minZ: pz - 0.32, maxZ: pz + 0.32, id: `arch_slot_${i}` });
      archivePedestals.push({ cid, rig });
    });
  }

  // ---------------------------------------------------------------------------
  // 7. Cinematic Dramatic Lighting + Volumetric Light Shafts (Outdoor Streetlamps vs Indoor Hanging Lamps)
  // ---------------------------------------------------------------------------
  const ambient = new THREE.AmbientLight(palette.ambientColor, spec.isOutdoor ? 0.36 : 0.16);
  group.add(ambient);

  let lampRig: ReturnType<typeof createIndustrialHangingLamp> | null = null;
  let volCone: ReturnType<typeof createVolumetricCone> | null = null;
  let mainSpot: THREE.SpotLight | null = null;

  if (spec.isOutdoor && outdoorRig) {
    populateOutdoorStreetscape(
      spec,
      group,
      outdoorRig.exteriorWorldGroup,
      mats,
      extraMats,
      outdoorRig.volCones,
      outdoorRig.shadowLights,
      palette.lampColor,
      palette.volColor,
      isSoftwareGl,
    );
  } else {
    lampRig = createIndustrialHangingLamp(
      mats,
      extraMats,
      0.42,
      true,
      palette.lampColor,
      palette.volColor,
      1.7,
    );
    lampRig.group.position.set(0, H, -D * 0.06);
    group.add(lampRig.group);

    volCone = createVolumetricCone({
      topRadius: 0.16,
      bottomRadius: Math.min(2.2, W * 0.42),
      height: Math.max(2.1, wallH - 0.55),
      color: palette.volColor,
      opacity: spec.theme === 'archive' ? 0.18 : 0.135,
      power: 2.0,
    });
    volCone.mesh.position.set(0, -0.48, 0);
    extraMats.push(volCone.material);
    lampRig.group.add(volCone.mesh);

    mainSpot = new THREE.SpotLight(
      palette.lampColor,
      15.5,
      Math.max(9.5, Math.max(W, D) * 1.65),
      Math.PI * 0.48,
      0.72,
      1.85,
    );
    mainSpot.position.set(0, wallH - 0.45, -D * 0.06);
    const spotTarget = new THREE.Object3D();
    spotTarget.position.set(0, 0, -D * 0.06);
    group.add(spotTarget);
    mainSpot.target = spotTarget;
    if (!isSoftwareGl) {
      mainSpot.castShadow = true;
      mainSpot.shadow.mapSize.set(1024, 1024);
      mainSpot.shadow.bias = -0.0008;
    }
    group.add(mainSpot);

    // Secondary fluorescent fixture or caged wall sconce for rich indoor depth
    if (D >= 6.0) {
      const fluor = createFluorescentFixture(mats, 1.1, palette.lampColor, 1.15);
      fluor.group.position.set(0, H - 0.02, D * 0.28);
      extraMats.push(fluor.tubeMat);
      group.add(fluor.group);
    }
    const sconce = createCagedWallSconce(mats, extraMats, palette.lampColor, 1.25);
    sconce.position.set(-W / 2 + 0.04, Math.min(2.2, wallH - 0.5), D * 0.26);
    sconce.rotation.y = Math.PI / 2;
    group.add(sconce);
  }

  // Sweeping searchlight beam in outdoor stealth/dock/rooftop zones
  if (spec.hasSearchlight) {
    searchlightPivot = new THREE.Group();
    searchlightPivot.position.set(W * 0.35, wallH + 0.4, -D * 0.35);
    const beam = createVolumetricCone({
      topRadius: 0.14,
      bottomRadius: 1.5,
      height: 6.2,
      color: 0xf7e6b5,
      opacity: 0.14,
      power: 1.85,
    });
    beam.mesh.rotation.x = -0.65;
    extraMats.push(beam.material);
    searchlightPivot.add(beam.mesh);
    group.add(searchlightPivot);
  }

  // ---------------------------------------------------------------------------
  // 7.4. Signature Chapter 3D Architecture (Archive Astrolabe, Sewer Vault Ribs, Precinct Board, Train Stanchions, Dock Trusses)
  // ---------------------------------------------------------------------------
  const chapterArch = addChapterSignatureArchitecture({
    spec,
    group,
    mats,
    extraMats,
    interactables,
    usedSides,
    deskPos,
  });

  // ---------------------------------------------------------------------------
  // 7.5. V7 Density & Independent State Variant Enrichment (niches, ambient pickups, clues, 3-variant props)
  // ---------------------------------------------------------------------------
  const roomBounds = { minX: -W / 2, maxX: W / 2, minZ: -D / 2, maxZ: D / 2 };
  const v7Enrichment = enrichRoomWithV7Density({
    roomId,
    group,
    bounds: roomBounds,
    interactables,
    extraMats,
    mats,
    isSoftwareGl,
    isBespokeRoom: false,
  });

  // ---------------------------------------------------------------------------
  // 8. State Sync & Smooth Real-Time Animations
  // ---------------------------------------------------------------------------
  let mechActive = false;
  let stashOpen = false;
  let valveAngle = 0;
  let leverAngle = 0.55;
  let stashAnim = 0;
  let waterOffset = 0;
  let gateSlide = 0;
  let initializedState = false;

  const applyState = (state: GameState) => {
    const co = state.campaignObjects;
    mechActive = co[`${roomId}__mech`] === 'active';
    stashOpen = co[`${roomId}__stash`] === 'open';

    if (keypadMesh) {
      keypadMesh.material = mechActive ? mats.keypadUnlocked : mats.keypadLocked;
    }
    if (breakerRig) {
      breakerRig.ledMat.color.setHex(mechActive ? 0x3ec96e : 0xd93829);
      breakerRig.ledMat.emissive.setHex(mechActive ? 0x26a852 : 0xc92a1d);
    }
    if (stashRig && spec.stash?.givesItem) {
      stashRig.lootGlowMesh.visible = stashOpen && !state.campaignItems.includes(spec.stash.givesItem);
    }
    if (collectibleRig && spec.collectibleId) {
      const taken = state.collectibles.includes(spec.collectibleId);
      const revealed = !spec.mechanism || mechActive;
      collectibleRig.relicGroup.visible = !taken && revealed;
      collectibleRig.beam.material.uniforms.uOpacity.value = !taken && revealed ? 0.17 : 0.03;
    }
    if (archivePedestals.length > 0) {
      archivePedestals.forEach(({ cid, rig }) => {
        const placed = state.placedCollectibles.includes(cid as typeof COLLECTIBLE_ORDER[number]);
        rig.relicGroup.visible = placed;
        rig.beam.material.uniforms.uOpacity.value = placed ? 0.2 : 0.025;
      });
    }

    if (state.phase === 'title') {
      initializedState = false;
    }
    const shouldSnap = !initializedState;
    if (shouldSnap && state.phase !== 'title') {
      initializedState = true;
    }

    // Open portals whose lock requirements are met (snap immediately on room entry / save load)
    doorRigs.forEach((d) => {
      const mechOk = !d.requiresMech || mechActive;
      const itemOk = !d.requiresItem || state.campaignItems.includes(d.requiresItem);
      const archiveOk = d.connTarget !== 'room_99_archive' || state.collectibles.length === 6;
      const isOpen = mechOk && itemOk && archiveOk;
      d.rig.latchMesh.position.x = isOpen ? 0.78 : 0.87;
      if (shouldSnap || !d.initialized) {
        d.curAngle = isOpen ? Math.PI * 0.54 : 0;
        d.rig.doorPivot.rotation.y = d.curAngle;
        if (state.phase !== 'title') {
          d.initialized = true;
        }
      }
    });

    if (shouldSnap) {
      valveAngle = mechActive ? Math.PI * 2.5 : 0;
      if (valveRig) valveRig.wheel.rotation.z = valveAngle;
      leverAngle = mechActive ? -0.65 : 0.55;
      if (breakerRig) breakerRig.leverPivot.rotation.x = leverAngle;
      if (hoistMesh) hoistMesh.position.y = mechActive ? 0.55 : 0;
      waterOffset = mechActive && spec.mechanism?.lowersWater ? -0.18 : 0;
      if (waterPlane) waterPlane.position.y = waterBaseY + waterOffset;
      stashAnim = stashOpen ? 1 : 0;
      gateSlide = mechActive ? 1 : 0;
      if (finalGatePanel && finalBarrierPivot) {
        finalGatePanel.position.x = gateSlide * 2.4;
        finalBarrierPivot.rotation.z = gateSlide * 1.32;
      }
    }

    v7Enrichment.applyState(state);
  };

  const update = (dt: number, elapsed: number, state: GameState, playerPos: THREE.Vector3) => {
    const k = 1 - Math.exp(-7 * dt);

    // 1. Hanging lamp sway & volumetric shimmer (indoor lamp or outdoor streetlamp fog cones)
    if (lampRig && volCone) {
      const swayZ = Math.sin(elapsed * 0.8 + seed) * 0.024;
      const swayX = Math.cos(elapsed * 0.58 + seed) * 0.015;
      lampRig.group.rotation.z = swayZ;
      lampRig.group.rotation.x = swayX;
      volCone.material.uniforms.uTime.value = elapsed;
    }
    if (outdoorRig) {
      for (const vc of outdoorRig.volCones) {
        vc.material.uniforms.uTime.value = elapsed;
      }
      outdoorRig.updateOutdoor(dt, elapsed);
    }

    // 2. Valve wheel rotation & water lowering
    if (valveRig) {
      const targetVal = mechActive ? Math.PI * 2.5 : 0;
      valveAngle += (targetVal - valveAngle) * (1 - Math.exp(-4.5 * dt));
      valveRig.wheel.rotation.z = valveAngle;
    }
    if (waterPlane) {
      const targetDrop = mechActive && spec.mechanism?.lowersWater ? -0.18 : 0;
      waterOffset += (targetDrop - waterOffset) * (1 - Math.exp(-2.8 * dt));
      waterPlane.position.y = waterBaseY + waterOffset + Math.sin(elapsed * 1.8) * 0.004;
    }

    // 3. Breaker lever throw
    if (breakerRig) {
      const targetLev = mechActive ? -0.65 : 0.55;
      leverAngle += (targetLev - leverAngle) * k;
      breakerRig.leverPivot.rotation.x = leverAngle;
    }

    // 4. Hoist lift when opened
    if (hoistMesh) {
      const targetY = mechActive ? 0.55 : 0;
      hoistMesh.position.y += (targetY - hoistMesh.position.y) * (1 - Math.exp(-4 * dt));
    }

    // 5. Stash lid/door opening animation + bobbing loot crystal
    if (stashRig && spec.stash) {
      const targetSt = stashOpen ? 1 : 0;
      stashAnim += (targetSt - stashAnim) * k;
      if (spec.stash.containerType === 'crate' || spec.stash.containerType === 'barrel') {
        stashRig.lidOrDoor.rotation.x = -stashAnim * 1.15;
      } else if (spec.stash.containerType === 'locker' || spec.stash.containerType === 'cabinet') {
        stashRig.lidOrDoor.rotation.y = -stashAnim * 1.35;
      } else {
        stashRig.lidOrDoor.position.z = (spec.stash.containerType === 'drawer' ? 0.26 : 0.13) + stashAnim * 0.24;
      }
      if (stashRig.lootGlowMesh.visible) {
        stashRig.lootGlowMesh.rotation.y = elapsed * 1.8;
      }
    }

    // 6. Collectible relic gentle float & spin
    if (collectibleRig && collectibleRig.relicGroup.visible) {
      collectibleRig.relicGroup.rotation.y = elapsed * 1.1;
      collectibleRig.relicGroup.position.y = 1.09 + Math.sin(elapsed * 2.2) * 0.025;
      collectibleRig.beam.material.uniforms.uTime.value = elapsed;
    }
    archivePedestals.forEach(({ rig }, idx) => {
      rig.beam.material.uniforms.uTime.value = elapsed + idx;
      if (rig.relicGroup.visible) {
        rig.relicGroup.rotation.y = elapsed * 0.95 + idx;
        rig.relicGroup.position.y = 1.09 + Math.sin(elapsed * 2.0 + idx) * 0.022;
      }
    });

    // 7. Unlocked doors swing open wide (~97°) to reveal the real adjoining 3D room & allow seamless walk-through!
    doorRigs.forEach((d) => {
      const mechOk = !d.requiresMech || mechActive;
      const itemOk = !d.requiresItem || state.campaignItems.includes(d.requiresItem);
      const archiveOk = d.connTarget !== 'room_99_archive' || state.collectibles.length === 6;
      const targetAngle = mechOk && itemOk && archiveOk ? Math.PI * 0.54 : 0;
      if (!d.initialized) {
        d.curAngle = targetAngle;
        d.initialized = true;
      } else {
        d.curAngle += (targetAngle - d.curAngle) * k;
      }
      d.rig.doorPivot.rotation.y = d.curAngle;
    });

    // 8. Final Harbor Main Gate slide & boom barrier raise in room_57_gate
    if (finalGatePanel && finalBarrierPivot) {
      const targetSlide = mechActive ? 1 : 0;
      gateSlide += (targetSlide - gateSlide) * (1 - Math.exp(-3.2 * dt));
      finalGatePanel.position.x = gateSlide * 2.4;
      finalBarrierPivot.rotation.z = gateSlide * 1.32;
    }

    // 9. Desk fan spin + oscillate, ticking clock, drips, sparks, searchlight
    if (animatedFan) {
      const osc = animatedFan.userData.oscillateHead as THREE.Object3D | undefined;
      const rotor = animatedFan.userData.fanRotor as THREE.Object3D | undefined;
      if (rotor) rotor.rotation.z -= dt * 11.5;
      if (osc) osc.rotation.y = Math.sin(elapsed * 0.72) * 0.45;
    }
    const secHand = wallClock?.userData.secondHand as THREE.Object3D | undefined;
    if (secHand) {
      secHand.rotation.z = -(Math.floor(elapsed) * ((Math.PI * 2) / 60));
    }
    drips.forEach((d) => d.update(elapsed));
    if (sparksRig) {
      sparksRig.update(elapsed, !mechActive || spec.theme === 'sewer');
    }
    if (searchlightPivot) {
      searchlightPivot.rotation.y = Math.sin(elapsed * 0.55) * 0.72;
    }
    chapterArch.update(dt, elapsed);
    v7Enrichment.update(dt, elapsed, state, playerPos);

    return { inDanger: false, dangerLabel: '' };
  };

  // Safe default spawn facing straight into the room (away from any portal wall)
  const defaultSpawn =
    usedSides.has('south')
      ? { x: 0, z: D / 2 - 1.15, yaw: 0 }
      : usedSides.has('west')
        ? { x: -W / 2 + 1.15, z: 0, yaw: -Math.PI / 2 }
        : { x: 0, z: D * 0.28, yaw: 0 };

  return {
    roomId,
    group,
    bounds: roomBounds,
    colliders,
    interactables,
    portals,
    openings,
    setNeighborMode: (isNeighbor, sharedPortalId) => {
      for (const d of doorRigs) {
        d.rig.root.visible = !(isNeighbor && sharedPortalId === d.portalObjId);
      }
      if (outdoorRig) {
        outdoorRig.exteriorWorldGroup.visible = !isNeighbor;
        if (!isSoftwareGl) {
          for (const sl of outdoorRig.shadowLights) {
            sl.castShadow = !isNeighbor;
          }
        }
      }
      if (mainSpot && !isSoftwareGl) {
        mainSpot.castShadow = !isNeighbor;
      }
    },
    backgroundColor: palette.bg,
    fogColor: palette.fog,
    fogDensity: palette.fogDensity,
    defaultSpawn,
    portalSpawns,
    applyState,
    update,
    dispose: () => disposeRoomGeometries(group, extraMats),
  };
}
