import { LevelId } from './types';

export type CampaignRank = 'S' | 'A' | 'B' | 'C';

export interface ChapterSplitEntry {
  levelId: LevelId;
  arrivedAtSec: number;
}

export type BestSplitsMap = Partial<Record<LevelId, number>>;

export const BEST_SPLITS_STORAGE_KEY = 'escape-room-campaign-best-splits-v1';

const VALID_LEVEL_IDS: ReadonlySet<string> = new Set([
  'L1',
  'L2',
  'L3',
  'L4',
  'L5',
  'L6',
  'HIDDEN',
]);

export function formatSplitTime(seconds: number): string {
  const safe = Math.max(0, Math.floor(Number.isFinite(seconds) ? seconds : 0));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export function recordChapterSplit(
  current: ChapterSplitEntry[],
  levelId: LevelId,
  elapsedSeconds: number,
): ChapterSplitEntry[] {
  if (!VALID_LEVEL_IDS.has(levelId)) return current;
  if (current.some((e) => e.levelId === levelId)) return current;
  const safeSec = Math.max(0, Math.floor(Number.isFinite(elapsedSeconds) ? elapsedSeconds : 0));
  return [...current, { levelId, arrivedAtSec: safeSec }];
}

export function mergeBestSplits(
  best: BestSplitsMap,
  splits: ChapterSplitEntry[],
): BestSplitsMap {
  const next: BestSplitsMap = { ...best };
  for (const entry of splits) {
    const prev = next[entry.levelId];
    if (prev === undefined || entry.arrivedAtSec < prev) {
      next[entry.levelId] = entry.arrivedAtSec;
    }
  }
  return next;
}

export function sanitizeBestSplits(raw: unknown): BestSplitsMap {
  if (!raw || typeof raw !== 'object') return {};
  const result: BestSplitsMap = {};
  for (const [k, v] of Object.entries(raw as Record<string, unknown>)) {
    if (VALID_LEVEL_IDS.has(k) && typeof v === 'number' && Number.isFinite(v) && v >= 0) {
      result[k as LevelId] = Math.floor(v);
    }
  }
  return result;
}

export function loadBestSplits(): BestSplitsMap {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return {};
    const raw = window.localStorage.getItem(BEST_SPLITS_STORAGE_KEY);
    if (!raw) return {};
    return sanitizeBestSplits(JSON.parse(raw));
  } catch {
    return {};
  }
}

export function saveBestSplits(best: BestSplitsMap): void {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return;
    window.localStorage.setItem(BEST_SPLITS_STORAGE_KEY, JSON.stringify(sanitizeBestSplits(best)));
  } catch {
    // Ignore storage quota errors
  }
}

export interface RankEvaluationInput {
  elapsedSeconds: number;
  masteryPct: number;
  relicsCount: number;
  hintsUsed: number;
}

export interface RankEvaluationResult {
  rank: CampaignRank;
  score: number;
}

/**
 * Evaluates a balanced investigation rank (S / A / B / C) from mastery, relics,
 * speed, and self-reliance (low hint usage).
 */
export function computeCampaignRank(input: RankEvaluationInput): RankEvaluationResult {
  const masteryScore = Math.max(0, Math.min(100, input.masteryPct)) * 0.55;
  const relicScore = Math.max(0, Math.min(6, input.relicsCount)) * 6; // up to 36
  const speedBonus =
    input.elapsedSeconds <= 900 ? 15 : input.elapsedSeconds <= 1800 ? 10 : input.elapsedSeconds <= 3600 ? 5 : 0;
  const hintPenalty = Math.min(18, Math.max(0, input.hintsUsed) * 3);
  const score = Math.max(0, Math.min(100, Math.round(masteryScore + relicScore + speedBonus - hintPenalty)));

  let rank: CampaignRank = 'C';
  if (score >= 85 && input.relicsCount >= 4) {
    rank = 'S';
  } else if (score >= 65) {
    rank = 'A';
  } else if (score >= 40) {
    rank = 'B';
  }
  return { rank, score };
}
