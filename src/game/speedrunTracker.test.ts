import test from 'node:test';
import assert from 'node:assert/strict';
import {
  computeCampaignRank,
  formatSplitTime,
  mergeBestSplits,
  recordChapterSplit,
  sanitizeBestSplits,
} from './speedrunTracker';

test('speedrunTracker: formatSplitTime formats minutes and seconds cleanly', () => {
  assert.equal(formatSplitTime(0), '00:00');
  assert.equal(formatSplitTime(65), '01:05');
  assert.equal(formatSplitTime(3661), '61:01');
  assert.equal(formatSplitTime(-12), '00:00');
});

test('speedrunTracker: recordChapterSplit deduplicates chapters and mergeBestSplits retains fastest PB', () => {
  let splits = recordChapterSplit([], 'L1', 0);
  splits = recordChapterSplit(splits, 'L2', 240);
  splits = recordChapterSplit(splits, 'L2', 500); // duplicate ignored
  assert.equal(splits.length, 2);
  assert.equal(splits[1].arrivedAtSec, 240);

  const pb1 = mergeBestSplits({ L2: 300 }, splits);
  assert.equal(pb1.L2, 240);

  const pb2 = mergeBestSplits({ L2: 180 }, splits);
  assert.equal(pb2.L2, 180);
});

test('speedrunTracker: sanitizeBestSplits drops invalid keys and non-finite values', () => {
  const clean = sanitizeBestSplits({
    L1: 12.8,
    L6: -5,
    INVALID: 42,
    HIDDEN: Number.NaN,
  });
  assert.deepEqual(clean, { L1: 12 });
});

test('speedrunTracker: computeCampaignRank assigns S/A/B/C deterministically', () => {
  const rankS = computeCampaignRank({ elapsedSeconds: 700, masteryPct: 95, relicsCount: 6, hintsUsed: 0 });
  assert.equal(rankS.rank, 'S');

  const rankA = computeCampaignRank({ elapsedSeconds: 1500, masteryPct: 75, relicsCount: 3, hintsUsed: 1 });
  assert.equal(rankA.rank, 'A');

  const rankC = computeCampaignRank({ elapsedSeconds: 4500, masteryPct: 10, relicsCount: 0, hintsUsed: 6 });
  assert.equal(rankC.rank, 'C');
});
