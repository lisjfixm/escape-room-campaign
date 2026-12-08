import { CAMPAIGN_ROOMS, CampaignRoomSpec, WallSide } from './campaignData';

export type OutdoorPerimeterKind = 'building_facade' | 'open_iron_fence' | 'alley_facade';

export type DistantSilhouetteArchetype =
  | 'town_house'
  | 'town_shop'
  | 'water_tower'
  | 'city_tower'
  | 'warehouse'
  | 'gantry_crane'
  | 'cargo_ship'
  | 'rail_depot';

export interface OutdoorSidePlan {
  side: WallSide;
  kind: OutdoorPerimeterKind;
  hasDoorway: boolean;
  connectsOutdoor: boolean;
  targetRoom?: string;
}

export interface DistantSilhouettePlacement {
  x: number;
  z: number;
  width: number;
  depth: number;
  height: number;
  rotY: number;
  hasPitchedRoof: boolean;
  side: WallSide;
  archetype: DistantSilhouetteArchetype;
  /** True for taller far-horizon layer behind mid-ground row */
  isFarLayer?: boolean;
}

export type ExteriorLandmarkKind =
  | 'water_tower'
  | 'rusted_car'
  | 'radio_mast'
  | 'gantry_crane'
  | 'cargo_ship'
  | 'lighthouse'
  | 'rail_signal_gantry'
  | 'clock_steeple';

export interface ExteriorLandmarkPlacement {
  kind: ExteriorLandmarkKind;
  x: number;
  z: number;
  rotY: number;
  side: WallSide;
  scale: number;
}

/**
 * Shared real-world architectural & prop proportion targets (1 unit = 1 meter).
 * Used across outdoorKit, room_04_yard, room_05_gate, room_03_guard, and campaignRoomBuilder
 * to prevent squashed facades, toy-sized containers, giant CRTs, or low-slung streetlamps.
 */
export const REAL_WORLD_SCALE_TARGETS = {
  twoStoryFacadeHeightM: 5.4,
  secondStoryWindowY: 3.95,
  watchtowerCabinHeightM: 2.15,
  basketballRimHeightM: 3.05,
  streetlampLanternHeightM: 4.55,
  utilityPoleHeightM: 7.2,
  shippingContainerWidthM: 2.15,
  shippingContainerHeightM: 2.55,
  shippingContainerLengthM: 3.6,
  deskCrtWidthM: 0.36,
  deskCrtHeightM: 0.29,
  guardPrimaryCrtWidthM: 0.46,
  guardPrimaryCrtHeightM: 0.38,
  paperSheetThicknessM: 0.003,
  trafficConeHeightM: 0.68,
} as const;

const ALL_SIDES: WallSide[] = ['north', 'south', 'east', 'west'];

/**
 * Classifies each cardinal perimeter side of an outdoor room into its architectural enclosure type:
 * - Connects to an indoor room -> 'building_facade' (weathered exterior building front with doorway, awning & upper windows)
 * - Connects to another outdoor room -> 'open_iron_fence' (low stone wall + wrought-iron fence/archway so player sees straight across open-air areas)
 * - Unconnected flank of a narrow alley (W <= 3.6m, theme === 'town') -> 'alley_facade' (flanking brick buildings with open night sky overhead)
 * - Any other unconnected outdoor perimeter -> 'open_iron_fence' (low retaining wall + iron/industrial railing looking out over distant skyline)
 */
export function computeOutdoorPerimeterPlan(spec: CampaignRoomSpec): Record<WallSide, OutdoorSidePlan> {
  const [W] = spec.dimensions;
  const isNarrowAlley = spec.theme === 'town' && W <= 3.6;

  const result = {} as Record<WallSide, OutdoorSidePlan>;
  for (const side of ALL_SIDES) {
    const conn = spec.connections.find((c) => c.side === side);
    if (conn) {
      const targetSpec = CAMPAIGN_ROOMS[conn.targetRoom];
      const connectsOutdoor = Boolean(targetSpec?.isOutdoor);
      result[side] = {
        side,
        kind: connectsOutdoor ? 'open_iron_fence' : 'building_facade',
        hasDoorway: true,
        connectsOutdoor,
        targetRoom: conn.targetRoom,
      };
    } else if (isNarrowAlley && (side === 'east' || side === 'west')) {
      result[side] = {
        side,
        kind: 'alley_facade',
        hasDoorway: false,
        connectsOutdoor: false,
      };
    } else {
      result[side] = {
        side,
        kind: 'open_iron_fence',
        hasDoorway: false,
        connectsOutdoor: false,
      };
    }
  }
  return result;
}

function sideBaseDistance(
  spec: CampaignRoomSpec,
  plan: OutdoorSidePlan,
  side: WallSide,
  extraOffset: number,
): number {
  if (!plan.hasDoorway) {
    return 7.6 + extraOffset;
  }
  const targetSpec = plan.targetRoom
    ? CAMPAIGN_ROOMS[plan.targetRoom as keyof typeof CAMPAIGN_ROOMS]
    : null;
  const neighborSpan = targetSpec
    ? side === 'north' || side === 'south'
      ? targetSpec.dimensions[1]
      : targetSpec.dimensions[0]
    : 8;
  return neighborSpan + 7.6 + extraOffset;
}

function projectAlongSide(
  W: number,
  D: number,
  side: WallSide,
  along: number,
  distanceOut: number,
): { x: number; z: number; rotY: number } {
  if (side === 'north') {
    return { x: along, z: -D / 2 - distanceOut, rotY: 0 };
  }
  if (side === 'south') {
    return { x: along, z: D / 2 + distanceOut, rotY: Math.PI };
  }
  if (side === 'east') {
    return { x: W / 2 + distanceOut, z: along, rotY: -Math.PI / 2 };
  }
  return { x: -W / 2 - distanceOut, z: along, rotY: Math.PI / 2 };
}

/**
 * Computes multi-layered distant ghost-town / skyline / harbor / railway horizon silhouettes
 * strictly OUTSIDE non-connected or far-beyond outdoor sides so they frame the moonlit skyline
 * with realistic depth without ever colliding with adjacent 1-hop mounted neighbor rooms.
 */
export function computeDistantSilhouettes(
  spec: CampaignRoomSpec,
  perimeter: Record<WallSide, OutdoorSidePlan>,
): DistantSilhouettePlacement[] {
  const [W, D] = spec.dimensions;
  const placements: DistantSilhouettePlacement[] = [];

  const archetypeFor = (idx: number, isFar: boolean): DistantSilhouetteArchetype => {
    if (spec.theme === 'town') {
      if (isFar && idx === 1) return 'water_tower';
      return idx % 2 === 0 ? 'town_house' : 'town_shop';
    }
    if (spec.theme === 'precinct') {
      return 'city_tower';
    }
    if (spec.theme === 'dock') {
      if (!isFar && idx === 1) return 'gantry_crane';
      if (isFar && idx === 2) return 'cargo_ship';
      return 'warehouse';
    }
    if (spec.theme === 'train') {
      return idx % 2 === 0 ? 'rail_depot' : 'warehouse';
    }
    return 'warehouse';
  };

  const addBackdropRow = (side: WallSide, distanceOut: number, isFar: boolean) => {
    const isTown = spec.theme === 'town';
    const isPrecinct = spec.theme === 'precinct';
    const offsets = isFar ? [-11.5, -3.2, 5.4, 12.6] : [-8.4, -1.6, 5.8];

    offsets.forEach((t, idx) => {
      const archetype = archetypeFor(idx, isFar);
      const bw =
        archetype === 'water_tower'
          ? 2.8
          : archetype === 'gantry_crane'
            ? 4.6
            : archetype === 'cargo_ship'
              ? 9.6
              : isTown
                ? 4.6 + (idx % 2) * 1.5
                : isPrecinct
                  ? 5.2 + (idx % 3) * 1.4
                  : 5.8 + (idx % 2) * 1.8;
      const bd =
        archetype === 'water_tower'
          ? 2.8
          : archetype === 'cargo_ship'
            ? 3.4
            : isTown
              ? 4.0
              : 4.6;
      const baseH = isPrecinct
        ? 9.5 + (idx % 3) * 3.4
        : isTown
          ? 5.4 + ((idx * 1.8) % 3.4)
          : 5.8 + (idx % 3) * 2.1;
      const bh = isFar ? baseH + 2.4 : baseH;

      const { x, z, rotY } = projectAlongSide(W, D, side, t, distanceOut);

      placements.push({
        x,
        z,
        width: bw,
        depth: bd,
        height: bh,
        rotY,
        hasPitchedRoof: isTown && archetype === 'town_house',
        side,
        archetype,
        isFarLayer: isFar,
      });
    });
  };

  for (const side of ALL_SIDES) {
    const plan = perimeter[side];
    if (!plan.hasDoorway || plan.connectsOutdoor) {
      const nearDist = sideBaseDistance(spec, plan, side, 0);
      addBackdropRow(side, nearDist, false);
      // Add a taller far-horizon skyline layer behind open vistas for genuine multi-plane parallax depth
      if (!plan.hasDoorway) {
        addBackdropRow(side, nearDist + 7.2, true);
      }
    }
  }

  return placements;
}

/**
 * Computes iconic chapter-tailored exterior landmarks (abandoned cars, water towers, clock steeple,
 * rooftop radio masts, harbor gantry cranes/ships/lighthouse, railway signal gantries) strictly
 * outside playable bounds and neighbor rooms.
 */
export function computeExteriorLandmarks(
  spec: CampaignRoomSpec,
  perimeter: Record<WallSide, OutdoorSidePlan>,
): ExteriorLandmarkPlacement[] {
  const [W, D] = spec.dimensions;
  const landmarks: ExteriorLandmarkPlacement[] = [];

  const openSides = ALL_SIDES.filter((side) => !perimeter[side].hasDoorway);
  const fallbackSide: WallSide = openSides[0] ?? 'north';

  const pickSideDist = (side: WallSide, extra: number) =>
    sideBaseDistance(spec, perimeter[side], side, extra);

  if (spec.theme === 'town') {
    const carSide = openSides[0] ?? 'east';
    const carDist = perimeter[carSide].hasDoorway ? pickSideDist(carSide, -1.8) : 4.2;
    const carPos = projectAlongSide(W, D, carSide, -1.8, carDist);
    landmarks.push({
      kind: 'rusted_car',
      x: carPos.x,
      z: carPos.z,
      rotY: carPos.rotY + 0.22,
      side: carSide,
      scale: 1,
    });

    const towerSide = openSides[1] ?? fallbackSide;
    const towerPos = projectAlongSide(W, D, towerSide, 5.2, pickSideDist(towerSide, 2.8));
    landmarks.push({
      kind: 'water_tower',
      x: towerPos.x,
      z: towerPos.z,
      rotY: towerPos.rotY,
      side: towerSide,
      scale: 1,
    });

    const steeplePos = projectAlongSide(W, D, fallbackSide, -6.4, pickSideDist(fallbackSide, 6.4));
    landmarks.push({
      kind: 'clock_steeple',
      x: steeplePos.x,
      z: steeplePos.z,
      rotY: steeplePos.rotY,
      side: fallbackSide,
      scale: 1,
    });
  } else if (spec.theme === 'precinct') {
    for (const [idx, side] of (openSides.length ? openSides : (['north', 'east'] as WallSide[])).slice(0, 2).entries()) {
      const mastPos = projectAlongSide(W, D, side, idx === 0 ? -4.5 : 4.8, pickSideDist(side, 3.6));
      landmarks.push({
        kind: 'radio_mast',
        x: mastPos.x,
        z: mastPos.z,
        rotY: mastPos.rotY,
        side,
        scale: 1,
      });
    }
    const tankSide = openSides[2] ?? fallbackSide;
    const tankPos = projectAlongSide(W, D, tankSide, 2.8, pickSideDist(tankSide, 1.2));
    landmarks.push({
      kind: 'water_tower',
      x: tankPos.x,
      z: tankPos.z,
      rotY: tankPos.rotY,
      side: tankSide,
      scale: 0.92,
    });
  } else if (spec.theme === 'train') {
    for (const side of openSides.slice(0, 2)) {
      const sigPos = projectAlongSide(W, D, side, 1.4, pickSideDist(side, -1.6));
      landmarks.push({
        kind: 'rail_signal_gantry',
        x: sigPos.x,
        z: sigPos.z,
        rotY: sigPos.rotY,
        side,
        scale: 1,
      });
    }
  } else if (spec.theme === 'dock') {
    const craneSide = openSides[0] ?? 'east';
    const cranePos = projectAlongSide(W, D, craneSide, -2.5, pickSideDist(craneSide, 1.8));
    landmarks.push({
      kind: 'gantry_crane',
      x: cranePos.x,
      z: cranePos.z,
      rotY: cranePos.rotY,
      side: craneSide,
      scale: 1,
    });

    const shipSide = openSides[1] ?? craneSide;
    const shipPos = projectAlongSide(W, D, shipSide, 4.5, pickSideDist(shipSide, 5.2));
    landmarks.push({
      kind: 'cargo_ship',
      x: shipPos.x,
      z: shipPos.z,
      rotY: shipPos.rotY + Math.PI / 2,
      side: shipSide,
      scale: 1,
    });

    const lightSide = openSides[0] ?? 'north';
    const lightPos = projectAlongSide(W, D, lightSide, 9.5, pickSideDist(lightSide, 9.5));
    landmarks.push({
      kind: 'lighthouse',
      x: lightPos.x,
      z: lightPos.z,
      rotY: lightPos.rotY,
      side: lightSide,
      scale: 1,
    });
  } else {
    const towerSide = openSides[0] ?? 'north';
    const towerPos = projectAlongSide(W, D, towerSide, 4.8, pickSideDist(towerSide, 3.2));
    landmarks.push({
      kind: 'water_tower',
      x: towerPos.x,
      z: towerPos.z,
      rotY: towerPos.rotY,
      side: towerSide,
      scale: 1,
    });
    const mastSide = openSides[1] ?? fallbackSide;
    const mastPos = projectAlongSide(W, D, mastSide, -5.2, pickSideDist(mastSide, 4.6));
    landmarks.push({
      kind: 'radio_mast',
      x: mastPos.x,
      z: mastPos.z,
      rotY: mastPos.rotY,
      side: mastSide,
      scale: 1,
    });
  }

  return landmarks;
}

/**
 * Returns the count and list of open-air outdoor rooms within a given chapter.
 */
export function getOutdoorRoomsInLevel(levelId: CampaignRoomSpec['levelId']): CampaignRoomSpec[] {
  return Object.values(CAMPAIGN_ROOMS).filter((r) => r.levelId === levelId && Boolean(r.isOutdoor));
}
