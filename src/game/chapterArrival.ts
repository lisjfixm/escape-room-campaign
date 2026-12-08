import { CHAPTER_ROMAN_NUMERALS } from './campaignState';
import { GamePhase, LevelId } from './types';

export interface ChapterArrivalSpec {
  levelId: LevelId;
  roman: string;
  durationMs: number;
  fadeMs: number;
}

/**
 * Pure detector for when the atmospheric Chapter Arrival Plate should appear:
 * - Triggers on transitioning from title -> playing (starting/continuing a chapter),
 * - Triggers whenever active gameplay shifts from one LevelId to a different LevelId
 *   (via walking across a chapter boundary, Chapter Select, or campaign map jump).
 * - Does NOT trigger on same-chapter room transitions or unpausing in the same chapter.
 */
export function resolveChapterArrival(input: {
  prevPhase: GamePhase | null;
  nextPhase: GamePhase;
  prevLevel: LevelId | null;
  nextLevel: LevelId;
  reducedMotion: boolean;
}): ChapterArrivalSpec | null {
  if (input.nextPhase !== 'playing') {
    return null;
  }

  const enteredFromTitle = input.prevPhase === 'title' || input.prevPhase === null;
  const changedChapter = input.prevLevel !== null && input.prevLevel !== input.nextLevel;

  if (!enteredFromTitle && !changedChapter) {
    return null;
  }

  return {
    levelId: input.nextLevel,
    roman: CHAPTER_ROMAN_NUMERALS[input.nextLevel],
    durationMs: input.reducedMotion ? 1600 : 2700,
    fadeMs: input.reducedMotion ? 120 : 420,
  };
}
