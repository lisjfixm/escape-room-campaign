import { CAMPAIGN_LEVELS, CAMPAIGN_ROOMS } from './campaignData';
import { LevelId, RoomId } from './types';

export type LabelPlacement = 'top' | 'bottom' | 'left' | 'right';

export interface VintageMapNode {
  roomId: RoomId;
  levelId: LevelId;
  x: number;
  y: number;
  labelPos: LabelPlacement;
  shortLabel: string;
  code: string;
}

export interface VintageMapEdge {
  id: string;
  from: RoomId;
  to: RoomId;
  pathD: string;
  midX: number;
  midY: number;
  isLevelExit: boolean;
  isBranchEdge: boolean;
  isSecretArchive: boolean;
}

export interface ChapterCartouche {
  levelId: LevelId;
  title: string;
  roman: string;
  x: number;
  y: number;
  viewBox: { x: number; y: number; w: number; h: number };
}

export const MAP_WIDTH = 1440;
export const MAP_HEIGHT = 860;

/**
 * Hand-crafted organic cartographic coordinates for all 47 rooms across 7 chapters.
 * Arranged as a winding continental/harbor field chart from NW Prison Highlands
 * through the Underground Sewer, Abandoned Town, Civic Precinct, Curved Rail Viaduct,
 * Coastal Dockyard, to the Secret Archive Island Sanctuary.
 */
const NODE_POSITIONS: Record<RoomId, { x: number; y: number; labelPos: LabelPlacement }> = {
  // === L1: 廢棄監獄 (Upper-Left Highland Fortress) ===
  room_01_cell: { x: 118, y: 158, labelPos: 'top' },
  room_02_corridor: { x: 206, y: 188, labelPos: 'bottom' },
  room_06_storage: { x: 264, y: 112, labelPos: 'top' }, // Branch + Collectible 01
  room_03_guard: { x: 308, y: 202, labelPos: 'top' },
  room_04_yard: { x: 404, y: 174, labelPos: 'top' },
  room_05_gate: { x: 432, y: 266, labelPos: 'right' },

  // === L2: 地下排水網 (Left-Center Winding Subterranean Aqueduct) ===
  room_10_well: { x: 344, y: 334, labelPos: 'top' },
  room_11_junction: { x: 238, y: 368, labelPos: 'top' },
  room_12_pump: { x: 142, y: 422, labelPos: 'left' },
  room_13_culvert: { x: 274, y: 454, labelPos: 'right' },
  room_14_blocked: { x: 204, y: 518, labelPos: 'bottom' },
  room_15_passage: { x: 312, y: 542, labelPos: 'top' },
  room_16_service: { x: 256, y: 626, labelPos: 'bottom' }, // Branch + Collectible 02
  room_17_outgate: { x: 416, y: 562, labelPos: 'top' },

  // === L3: 廢棄小鎮 (Bottom-Center Crossroads Settlement) ===
  room_20_street: { x: 516, y: 598, labelPos: 'top' },
  room_21_grocery: { x: 586, y: 520, labelPos: 'top' },
  room_24_kitchen: { x: 682, y: 504, labelPos: 'top' },
  room_25_townhall: { x: 758, y: 562, labelPos: 'top' },
  room_22_alley: { x: 534, y: 696, labelPos: 'left' },
  room_26_poststorage: { x: 468, y: 766, labelPos: 'bottom' }, // Branch + Collectible 03
  room_23_pharmacy: { x: 642, y: 718, labelPos: 'bottom' },
  room_27_flat: { x: 746, y: 696, labelPos: 'bottom' },
  room_28_station: { x: 842, y: 608, labelPos: 'right' },

  // === L4: 警署大樓 (Central-North Civic Citadel) ===
  room_30_lobby: { x: 834, y: 468, labelPos: 'right' },
  room_31_duty: { x: 752, y: 404, labelPos: 'bottom' },
  room_32_evidence: { x: 632, y: 368, labelPos: 'left' },
  room_34_cells: { x: 836, y: 332, labelPos: 'right' },
  room_35_utility: { x: 804, y: 244, labelPos: 'right' },
  room_33_archive: { x: 684, y: 256, labelPos: 'bottom' },
  room_36_mezzanine: { x: 586, y: 204, labelPos: 'left' }, // Branch + Collectible 04
  room_37_rooftop: { x: 726, y: 152, labelPos: 'top' },

  // === L5: 貨運列車 (Upper-Right Sweeping Railway Arc) ===
  room_40_carA: { x: 874, y: 142, labelPos: 'top' },
  room_41_carB: { x: 966, y: 174, labelPos: 'bottom' },
  room_42_gangway: { x: 1054, y: 148, labelPos: 'top' },
  room_43_crew: { x: 1144, y: 192, labelPos: 'bottom' },
  room_44_reefer: { x: 1218, y: 118, labelPos: 'top' }, // Branch + Collectible 05
  room_45_yard: { x: 1252, y: 238, labelPos: 'right' },
  room_46_tail: { x: 1216, y: 332, labelPos: 'right' },

  // === L6: 碼頭倉庫 (Lower-Right Coastal Harbor & Piers) ===
  room_50_warehouse1: { x: 1118, y: 388, labelPos: 'left' },
  room_51_containers: { x: 1034, y: 458, labelPos: 'left' },
  room_52_hatch: { x: 964, y: 534, labelPos: 'left' }, // Branch + Collectible 06
  room_53_dock: { x: 1148, y: 492, labelPos: 'right' },
  room_54_plank: { x: 1244, y: 546, labelPos: 'right' },
  room_55_office: { x: 1138, y: 594, labelPos: 'left' },
  room_56_booth: { x: 1056, y: 676, labelPos: 'left' },
  room_57_gate: { x: 1164, y: 724, labelPos: 'bottom' },

  // === HIDDEN: 封存隱藏檔案室 (Far-Right Secret Island Sanctuary) ===
  room_99_archive: { x: 1312, y: 678, labelPos: 'bottom' },
};

/**
 * Deterministic hash in [0, 1) for stable organic curve perturbation without Math.random().
 */
function hashString(str: string): number {
  let h = 2166136261 >>> 0;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619) >>> 0;
  }
  return (h % 10000) / 10000;
}

/**
 * Builds an irregular, hand-drawn meandering cubic Bézier curve connecting two map points.
 * Uses multi-segment organic S-curves and asymmetric perpendicular drift so no route
 * looks like a rigid straight line or mechanical circular arc.
 */
export function buildIrregularRoutePath(
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  seedKey: string,
  extraWaviness = 1,
): { d: string; midX: number; midY: number } {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const dist = Math.hypot(dx, dy) || 1;
  // Unit perpendicular vector
  const nx = -dy / dist;
  const ny = dx / dist;

  const h1 = hashString(seedKey + '_a');
  const h2 = hashString(seedKey + '_b');
  const h3 = hashString(seedKey + '_c');
  const h4 = hashString(seedKey + '_d');

  // Sign & organic amplitude scaled by segment length
  const signA = h1 >= 0.5 ? 1 : -1;
  const signB = h2 >= 0.35 ? -signA : signA; // Mostly gentle S-bends, sometimes irregular C-arcs

  const baseAmp = Math.min(34, Math.max(10, dist * 0.22)) * extraWaviness;
  const ampMid = baseAmp * (0.55 + h3 * 0.55) * signA;
  const ampC1 = baseAmp * (0.7 + h4 * 0.55) * signA;
  const ampC2 = baseAmp * (0.65 + h1 * 0.5) * signB;
  const ampC3 = baseAmp * (0.6 + h2 * 0.55) * signB;

  // Midpoint slightly off-center (44%–56%) for natural hand-drawn irregularity
  const tMid = 0.44 + h4 * 0.12;
  const mx = x1 + dx * tMid + nx * ampMid;
  const my = y1 + dy * tMid + ny * ampMid;

  // First cubic segment: P1 -> Mid
  const c1x = x1 + dx * 0.16 + nx * ampC1;
  const c1y = y1 + dy * 0.16 + ny * ampC1;
  const c2x = x1 + dx * (tMid - 0.14) + nx * (ampMid * 0.85 + ampC2 * 0.25);
  const c2y = y1 + dy * (tMid - 0.14) + ny * (ampMid * 0.85 + ampC2 * 0.25);

  // Second cubic segment: Mid -> P2 (smooth tangent continuity + natural drift)
  const c3x = mx + (mx - c2x) * 0.92 + nx * (ampC2 * 0.2);
  const c3y = my + (my - c2y) * 0.92 + ny * (ampC2 * 0.2);
  const c4x = x1 + dx * 0.82 + nx * ampC3;
  const c4y = y1 + dy * 0.82 + ny * ampC3;

  const r = (n: number) => Math.round(n * 10) / 10;
  const d = `M ${r(x1)} ${r(y1)} C ${r(c1x)} ${r(c1y)}, ${r(c2x)} ${r(c2y)}, ${r(mx)} ${r(my)} C ${r(c3x)} ${r(c3y)}, ${r(c4x)} ${r(c4y)}, ${r(x2)} ${r(y2)}`;

  return { d, midX: r(mx), midY: r(my) };
}

/**
 * Generates an organic hand-torn parchment silhouette path around the 1440x860 canvas
 * with subtle deckled edges, tiny aged notches, and natural paper wave.
 */
export function buildDeckledParchmentPath(w = MAP_WIDTH, h = MAP_HEIGHT): string {
  const margin = 16;
  const pts: [number, number][] = [];

  // Top edge (left to right)
  const stepsX = 32;
  for (let i = 0; i <= stepsX; i++) {
    const t = i / stepsX;
    const x = margin + t * (w - margin * 2);
    const wave =
      Math.sin(t * Math.PI * 5.2) * 4.8 +
      (hashString(`top_${i}`) - 0.5) * 9.5 +
      (i === 11 || i === 23 ? 11 : 0);
    pts.push([x, margin + wave]);
  }
  // Right edge (top to bottom)
  const stepsY = 20;
  for (let i = 1; i <= stepsY; i++) {
    const t = i / stepsY;
    const y = margin + t * (h - margin * 2);
    const wave =
      Math.cos(t * Math.PI * 4.4) * 5.2 +
      (hashString(`right_${i}`) - 0.5) * 9.5 -
      (i === 7 || i === 14 ? 11 : 0);
    pts.push([w - margin + wave, y]);
  }
  // Bottom edge (right to left)
  for (let i = stepsX - 1; i >= 0; i--) {
    const t = i / stepsX;
    const x = margin + t * (w - margin * 2);
    const wave =
      Math.sin(t * Math.PI * 6.1 + 1.2) * 5.2 +
      (hashString(`bot_${i}`) - 0.5) * 10.0 -
      (i === 8 || i === 22 ? 11 : 0);
    pts.push([x, h - margin + wave]);
  }
  // Left edge (bottom to top)
  for (let i = stepsY - 1; i >= 1; i--) {
    const t = i / stepsY;
    const y = margin + t * (h - margin * 2);
    const wave =
      Math.sin(t * Math.PI * 4.8 + 0.7) * 5.0 +
      (hashString(`left_${i}`) - 0.5) * 9.5 +
      (i === 5 || i === 13 ? 10.5 : 0);
    pts.push([margin + wave, y]);
  }

  return (
    pts
      .map(([x, y], idx) => `${idx === 0 ? 'M' : 'L'} ${Math.round(x * 10) / 10} ${Math.round(y * 10) / 10}`)
      .join(' ') + ' Z'
  );
}

export const PARCHMENT_OUTLINE_D = buildDeckledParchmentPath();

/**
 * All 47 positioned map nodes derived from CAMPAIGN_ROOMS.
 */
export const VINTAGE_MAP_NODES: VintageMapNode[] = (Object.keys(CAMPAIGN_ROOMS) as RoomId[]).map(
  (roomId) => {
    const room = CAMPAIGN_ROOMS[roomId];
    const pos = NODE_POSITIONS[roomId];
    const parts = room.shortName.split(' ');
    const code = parts[0] || String(room.indexInLevel).padStart(2, '0');
    const shortLabel = parts.slice(1).join('') || room.name;
    return {
      roomId,
      levelId: room.levelId,
      x: pos.x,
      y: pos.y,
      labelPos: pos.labelPos,
      shortLabel,
      code,
    };
  },
);

export const VINTAGE_MAP_NODE_BY_ID: Record<RoomId, VintageMapNode> = VINTAGE_MAP_NODES.reduce(
  (acc, node) => {
    acc[node.roomId] = node;
    return acc;
  },
  {} as Record<RoomId, VintageMapNode>,
);

/**
 * Deduplicated undirected edges connecting every adjacent pair of rooms in the 47-room graph.
 */
export const VINTAGE_MAP_EDGES: VintageMapEdge[] = (() => {
  const seen = new Set<string>();
  const edges: VintageMapEdge[] = [];

  for (const roomId of Object.keys(CAMPAIGN_ROOMS) as RoomId[]) {
    const room = CAMPAIGN_ROOMS[roomId];
    for (const conn of room.connections) {
      const pair = [roomId, conn.targetRoom].sort();
      const key = `${pair[0]}__${pair[1]}`;
      if (seen.has(key)) continue;
      seen.add(key);

      const a = VINTAGE_MAP_NODE_BY_ID[pair[0] as RoomId];
      const b = VINTAGE_MAP_NODE_BY_ID[pair[1] as RoomId];
      const roomA = CAMPAIGN_ROOMS[a.roomId];
      const roomB = CAMPAIGN_ROOMS[b.roomId];
      const isLevelExit =
        roomA.levelId !== roomB.levelId &&
        roomA.levelId !== 'HIDDEN' &&
        roomB.levelId !== 'HIDDEN';
      const isSecretArchive =
        a.roomId === 'room_99_archive' || b.roomId === 'room_99_archive';
      const isBranchEdge = Boolean(roomA.isBranch || roomB.isBranch) && !isSecretArchive;

      const waviness = isLevelExit ? 1.35 : isSecretArchive ? 1.2 : isBranchEdge ? 1.15 : 1.0;
      const { d, midX, midY } = buildIrregularRoutePath(a.x, a.y, b.x, b.y, key, waviness);

      edges.push({
        id: key,
        from: a.roomId,
        to: b.roomId,
        pathD: d,
        midX,
        midY,
        isLevelExit,
        isBranchEdge,
        isSecretArchive,
      });
    }
  }
  return edges;
})();

/**
 * Hand-placed chapter ink banners and zoomed viewport frames for each of the 7 chapters.
 */
export const CHAPTER_CARTOUCHES: ChapterCartouche[] = [
  {
    levelId: 'L1',
    roman: '壹',
    title: '廢棄監獄',
    x: 170,
    y: 84,
    viewBox: { x: 40, y: 40, w: 500, h: 310 },
  },
  {
    levelId: 'L2',
    roman: '貳',
    title: '地下排水網',
    x: 120,
    y: 318,
    viewBox: { x: 55, y: 270, w: 465, h: 425 },
  },
  {
    levelId: 'L3',
    roman: '參',
    title: '廢棄小鎮',
    x: 660,
    y: 786,
    viewBox: { x: 410, y: 445, w: 520, h: 385 },
  },
  {
    levelId: 'L4',
    roman: '肆',
    title: '警署大樓',
    x: 668,
    y: 94,
    viewBox: { x: 505, y: 65, w: 450, h: 465 },
  },
  {
    levelId: 'L5',
    roman: '伍',
    title: '貨運列車',
    x: 1110,
    y: 80,
    viewBox: { x: 805, y: 45, w: 565, h: 365 },
  },
  {
    levelId: 'L6',
    roman: '陸',
    title: '碼頭倉庫',
    x: 1280,
    y: 432,
    viewBox: { x: 890, y: 340, w: 515, h: 465 },
  },
  {
    levelId: 'HIDDEN',
    roman: '秘',
    title: '封存檔案室',
    x: 1312,
    y: 616,
    viewBox: { x: 1050, y: 545, w: 365, h: 275 },
  },
];

/**
 * Helper to look up level order cleanly for legend or summary display.
 */
export function getChapterProgress(levelId: LevelId, visitedRooms: RoomId[]) {
  const lvl = CAMPAIGN_LEVELS.find((l) => l.id === levelId);
  if (!lvl) return { visited: 0, total: 0 };
  const visited = lvl.roomIds.filter((r) => visitedRooms.includes(r)).length;
  return { visited, total: lvl.roomIds.length };
}
