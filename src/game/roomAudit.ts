import { CAMPAIGN_LEVELS, CAMPAIGN_ROOMS } from './campaignData';
import { CLUE_META } from './catalog';
import { ALL_V7_CLUES, ROOM_DENSITY_BLUEPRINTS } from './v7Reinforcement';
import { ClueId, GameState, LevelId, RoomId } from './types';

export interface RoomAuditEntry {
  roomId: RoomId;
  levelId: LevelId;
  visited: boolean;
  cluesFound: number;
  cluesTotal: number;
  nichesOpened: number;
  nichesTotal: number;
  ambientFound: number;
  ambientTotal: number;
  hasRelic: boolean;
  relicFound: boolean;
  remainingSecrets: number;
  completionPct: number;
  isFullyCleared: boolean;
}

export interface ChapterAuditSummary {
  levelId: LevelId;
  roomsVisited: number;
  roomsTotal: number;
  roomsFullyCleared: number;
  cluesFound: number;
  cluesTotal: number;
  nichesOpened: number;
  nichesTotal: number;
  completionPct: number;
}

export interface CampaignAuditReport {
  rooms: Record<RoomId, RoomAuditEntry>;
  chapters: ChapterAuditSummary[];
  totalVisited: number;
  totalRooms: number;
  totalCluesFound: number;
  totalClues: number;
  totalNichesOpened: number;
  totalNiches: number;
  masteryPct: number;
}

const L1_CLUES_BY_ROOM: Partial<Record<RoomId, ClueId[]>> = {};
for (const [id, meta] of Object.entries(CLUE_META)) {
  const room = meta.room;
  if (!L1_CLUES_BY_ROOM[room]) L1_CLUES_BY_ROOM[room] = [];
  L1_CLUES_BY_ROOM[room]!.push(id as ClueId);
}

const V7_CLUES_BY_ROOM: Partial<Record<RoomId, string[]>> = {};
for (const [id, meta] of Object.entries(ALL_V7_CLUES)) {
  const room = meta.roomId;
  if (!V7_CLUES_BY_ROOM[room]) V7_CLUES_BY_ROOM[room] = [];
  V7_CLUES_BY_ROOM[room]!.push(id);
}

/**
 * Computes real-time room-by-room completion & remaining secret counts across all 47 rooms.
 */
export function auditRoom(state: GameState, roomId: RoomId): RoomAuditEntry {
  const spec = CAMPAIGN_ROOMS[roomId];
  const bp = ROOM_DENSITY_BLUEPRINTS[roomId];
  const visited = state.visitedRooms.includes(roomId);

  const l1Clues = L1_CLUES_BY_ROOM[roomId] ?? [];
  const v7Clues = V7_CLUES_BY_ROOM[roomId] ?? [];
  const baseCampaignClue = (spec?.clues ?? []).map((c) => c.id);

  const discoveredSet = new Set(state.discoveredClues);
  const campaignClueSet = new Set(state.campaignClues);

  const cluesFound =
    l1Clues.filter((id) => discoveredSet.has(id)).length +
    v7Clues.filter((id) => campaignClueSet.has(id)).length +
    baseCampaignClue.filter((id) => campaignClueSet.has(id)).length;
  const cluesTotal = l1Clues.length + v7Clues.length + baseCampaignClue.length;

  const openedNichesSet = new Set(state.openedNiches ?? []);
  const niches = bp?.hiddenNiches ?? [];
  const nichesOpened = niches.filter((n) => openedNichesSet.has(n.id)).length;
  const nichesTotal = niches.length;

  const ambientSet = new Set(state.ambientItems ?? []);
  const ambients = bp?.ambientPickups ?? [];
  const ambientFound = ambients.filter((a) => ambientSet.has(a.id)).length;
  const ambientTotal = ambients.length;

  const hasRelic = Boolean(spec?.collectibleId);
  const relicFound = spec?.collectibleId ? state.collectibles.includes(spec.collectibleId) : false;

  const remainingSecrets =
    Math.max(0, cluesTotal - cluesFound) +
    Math.max(0, nichesTotal - nichesOpened) +
    (hasRelic && !relicFound ? 1 : 0);

  const totalUnits = 1 + cluesTotal + nichesTotal + (hasRelic ? 1 : 0);
  const doneUnits =
    (visited ? 1 : 0) + cluesFound + nichesOpened + (hasRelic && relicFound ? 1 : 0);
  const completionPct = Math.min(100, Math.round((doneUnits / Math.max(1, totalUnits)) * 100));

  return {
    roomId,
    levelId: spec?.levelId ?? 'L1',
    visited,
    cluesFound,
    cluesTotal,
    nichesOpened,
    nichesTotal,
    ambientFound,
    ambientTotal,
    hasRelic,
    relicFound,
    remainingSecrets,
    completionPct,
    isFullyCleared: visited && remainingSecrets === 0,
  };
}

export function buildCampaignAuditReport(state: GameState): CampaignAuditReport {
  const rooms = {} as Record<RoomId, RoomAuditEntry>;
  const chapters: ChapterAuditSummary[] = [];

  let totalVisited = 0;
  let totalRooms = 0;
  let totalCluesFound = 0;
  let totalClues = 0;
  let totalNichesOpened = 0;
  let totalNiches = 0;

  for (const lvl of CAMPAIGN_LEVELS) {
    let chVisited = 0;
    let chCleared = 0;
    let chCluesFound = 0;
    let chCluesTotal = 0;
    let chNichesOpened = 0;
    let chNichesTotal = 0;
    let chPctSum = 0;

    for (const rId of lvl.roomIds) {
      const entry = auditRoom(state, rId);
      rooms[rId] = entry;
      if (entry.visited) chVisited++;
      if (entry.isFullyCleared) chCleared++;
      chCluesFound += entry.cluesFound;
      chCluesTotal += entry.cluesTotal;
      chNichesOpened += entry.nichesOpened;
      chNichesTotal += entry.nichesTotal;
      chPctSum += entry.completionPct;
    }

    const rCount = lvl.roomIds.length;
    chapters.push({
      levelId: lvl.id,
      roomsVisited: chVisited,
      roomsTotal: rCount,
      roomsFullyCleared: chCleared,
      cluesFound: chCluesFound,
      cluesTotal: chCluesTotal,
      nichesOpened: chNichesOpened,
      nichesTotal: chNichesTotal,
      completionPct: Math.round(chPctSum / Math.max(1, rCount)),
    });

    totalVisited += chVisited;
    totalRooms += rCount;
    totalCluesFound += chCluesFound;
    totalClues += chCluesTotal;
    totalNichesOpened += chNichesOpened;
    totalNiches += chNichesTotal;
  }

  // Weighted mastery: 35% room exploration, 30% clues, 20% niches, 15% relics
  const roomPart = (totalVisited / Math.max(1, totalRooms)) * 35;
  const cluePart = (totalCluesFound / Math.max(1, totalClues)) * 30;
  const nichePart = (totalNichesOpened / Math.max(1, totalNiches)) * 20;
  const relicPart = (state.collectibles.length / 6) * 15;
  const masteryPct = Math.min(100, Math.round(roomPart + cluePart + nichePart + relicPart));

  return {
    rooms,
    chapters,
    totalVisited,
    totalRooms,
    totalCluesFound,
    totalClues,
    totalNichesOpened,
    totalNiches,
    masteryPct,
  };
}
