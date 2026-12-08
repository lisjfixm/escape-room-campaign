import test from 'node:test';
import assert from 'node:assert/strict';
import { filterDiscoveredClues } from './clueFilter';
import { ALL_V7_CLUES } from './v7Reinforcement';

test('filterDiscoveredClues filters accurately by layer and current-chapter scope', () => {
  const l3ClueId = Object.keys(ALL_V7_CLUES).find(
    (id) => ALL_V7_CLUES[id].roomId === 'room_20_street',
  );
  assert.ok(l3ClueId, 'expected at least one clue in room_20_street');

  const allScope = filterDiscoveredClues({
    discoveredL1: ['clue_wall_carving', 'clue_note_pillow'],
    discoveredCampaign: [l3ClueId],
    layerFilter: '全部',
    chapterScope: 'all',
    currentLevelId: 'L3',
  });
  assert.equal(allScope.l1Clues.length, 2);
  assert.equal(allScope.campaignClues.length, 1);

  const l3Only = filterDiscoveredClues({
    discoveredL1: ['clue_wall_carving', 'clue_note_pillow'],
    discoveredCampaign: [l3ClueId],
    layerFilter: '全部',
    chapterScope: 'current',
    currentLevelId: 'L3',
  });
  assert.equal(l3Only.l1Clues.length, 0);
  assert.equal(l3Only.campaignClues.length, 1);

  const l1Only = filterDiscoveredClues({
    discoveredL1: ['clue_wall_carving', 'clue_note_pillow'],
    discoveredCampaign: [l3ClueId],
    layerFilter: '全部',
    chapterScope: 'current',
    currentLevelId: 'L1',
  });
  assert.equal(l1Only.l1Clues.length, 2);
  assert.equal(l1Only.campaignClues.length, 0);
});
