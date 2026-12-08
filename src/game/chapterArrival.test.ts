import test from 'node:test';
import assert from 'node:assert/strict';
import { resolveChapterArrival } from './chapterArrival';

test('resolveChapterArrival triggers on entering from title or switching chapters, not on same-chapter moves or unpausing', () => {
  const fromTitle = resolveChapterArrival({
    prevPhase: 'title',
    nextPhase: 'playing',
    prevLevel: 'L1',
    nextLevel: 'L1',
    reducedMotion: false,
  });
  assert.ok(fromTitle !== null);
  assert.equal(fromTitle.levelId, 'L1');
  assert.equal(fromTitle.roman, 'I');
  assert.equal(fromTitle.durationMs, 2700);

  const sameChapter = resolveChapterArrival({
    prevPhase: 'playing',
    nextPhase: 'playing',
    prevLevel: 'L2',
    nextLevel: 'L2',
    reducedMotion: false,
  });
  assert.equal(sameChapter, null);

  const unpauseSame = resolveChapterArrival({
    prevPhase: 'paused',
    nextPhase: 'playing',
    prevLevel: 'L3',
    nextLevel: 'L3',
    reducedMotion: false,
  });
  assert.equal(unpauseSame, null);

  const crossChapter = resolveChapterArrival({
    prevPhase: 'playing',
    nextPhase: 'playing',
    prevLevel: 'L3',
    nextLevel: 'HIDDEN',
    reducedMotion: true,
  });
  assert.ok(crossChapter !== null);
  assert.equal(crossChapter.levelId, 'HIDDEN');
  assert.equal(crossChapter.roman, 'VII');
  assert.equal(crossChapter.durationMs, 1600);

  const pausedOut = resolveChapterArrival({
    prevPhase: 'playing',
    nextPhase: 'paused',
    prevLevel: 'L1',
    nextLevel: 'L2',
    reducedMotion: false,
  });
  assert.equal(pausedOut, null);
});
