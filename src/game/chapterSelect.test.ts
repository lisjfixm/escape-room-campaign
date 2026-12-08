import test from 'node:test';
import assert from 'node:assert/strict';
import { createInitialState } from './gameState';
import {
  CHAPTER_ROMAN_NUMERALS,
  getAllCampaignLevelSummary,
  selectCampaignChapter,
} from './campaignState';
import { CAMPAIGN_LEVELS, CAMPAIGN_ROOMS } from './campaignData';

test('selectCampaignChapter enters every chapter start room cleanly', () => {
  const base = createInitialState(false);
  assert.equal(base.phase, 'title');

  for (const level of CAMPAIGN_LEVELS) {
    const next = selectCampaignChapter(
      {
        ...base,
        activeModal: { type: 'chapters', initialLevel: level.id },
        endingType: 'normal',
      },
      level.id,
    );

    assert.equal(next.phase, 'playing', `phase should be playing for ${level.id}`);
    assert.equal(next.currentRoom, level.startRoom, `startRoom mismatch for ${level.id}`);
    assert.equal(next.activeModal, null, `modal should close for ${level.id}`);
    assert.equal(next.endingType, null, `endingType should clear for ${level.id}`);
    assert.equal(next.victorySnapshot, null, `victorySnapshot should clear for ${level.id}`);
    assert.ok(
      next.visitedRooms.includes(level.startRoom),
      `visitedRooms should include ${level.startRoom}`,
    );
  }
});

test('selectCampaignChapter allows selecting a specific room in the chapter and ignores mismatched rooms', () => {
  const base = createInitialState(true);

  const l3Street = selectCampaignChapter(base, 'L3', 'room_25_townhall');
  assert.equal(l3Street.currentRoom, 'room_25_townhall');
  assert.equal(CAMPAIGN_ROOMS[l3Street.currentRoom].levelId, 'L3');
  assert.ok(l3Street.visitedRooms.includes('room_25_townhall'));

  // Passing a room from another chapter safely falls back to the target chapter's startRoom
  const mismatched = selectCampaignChapter(base, 'L6', 'room_01_cell');
  assert.equal(mismatched.currentRoom, 'room_50_warehouse1');
  assert.equal(CAMPAIGN_ROOMS[mismatched.currentRoom].levelId, 'L6');
});

test('getAllCampaignLevelSummary reports roman numerals, outdoor counts, exploration, and relic status across all 7 chapters', () => {
  const state = createInitialState(true);
  const enriched = {
    ...state,
    currentRoom: 'room_20_street' as const,
    visitedRooms: ['room_01_cell' as const, 'room_20_street' as const, 'room_22_alley' as const],
    clearedLevels: ['L1' as const],
    collectibles: ['collectible_01' as const, 'collectible_03' as const],
    placedCollectibles: ['collectible_01' as const],
  };

  const summary = getAllCampaignLevelSummary(enriched);
  assert.equal(summary.length, 7);

  const l1 = summary.find((s) => s.id === 'L1')!;
  assert.equal(l1.roman, CHAPTER_ROMAN_NUMERALS.L1);
  assert.equal(l1.cleared, true);
  assert.equal(l1.isCurrent, false);
  assert.equal(l1.hasCollectible, true);
  assert.equal(l1.relicPlaced, true);
  assert.ok(l1.outdoorCount >= 1);

  const l3 = summary.find((s) => s.id === 'L3')!;
  assert.equal(l3.roman, 'III');
  assert.equal(l3.isCurrent, true);
  assert.equal(l3.visitedCount, 2);
  assert.equal(l3.totalRooms, 9);
  assert.ok(l3.outdoorCount >= 4, 'L3 Abandoned Town should have multiple outdoor zones');
  assert.equal(l3.hasCollectible, true);
  assert.equal(l3.relicPlaced, false);

  const hidden = summary.find((s) => s.id === 'HIDDEN')!;
  assert.equal(hidden.roman, 'VII');
  assert.equal(hidden.totalRooms, 1);
  assert.equal(hidden.hasCollectible, null);

  for (const ch of summary) {
    assert.ok(ch.totalClues >= 1, `chapter ${ch.id} should report totalClues >= 1`);
    assert.equal(ch.cluesFound, 0);
  }
  assert.ok(l1.totalClues >= 9, 'L1 should include the 9 base prison clues');

  const withClues = getAllCampaignLevelSummary({
    ...enriched,
    discoveredClues: ['clue_wall_carving', 'clue_note_pillow'],
  });
  const l1WithClues = withClues.find((s) => s.id === 'L1')!;
  assert.equal(l1WithClues.cluesFound, 2);
});
