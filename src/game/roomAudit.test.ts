import test from 'node:test';
import assert from 'node:assert/strict';
import { createInitialState } from './gameState';
import { auditRoom, buildCampaignAuditReport } from './roomAudit';
import { exportCampaignSaveJson, parseImportedCampaignSave } from './campaignState';
import { CAMPAIGN_ROOMS } from './campaignData';
import { RoomId } from './types';

test('roomAudit: covers all 47 rooms across 7 chapters with valid bounded percentages', () => {
  const state = createInitialState(true);
  const report = buildCampaignAuditReport(state);

  assert.equal(report.totalRooms, 47);
  assert.equal(report.chapters.length, 7);
  assert.equal(Object.keys(report.rooms).length, 47);
  assert.ok(report.masteryPct >= 0 && report.masteryPct <= 100);

  for (const roomId of Object.keys(CAMPAIGN_ROOMS) as RoomId[]) {
    const entry = auditRoom(state, roomId);
    assert.ok(entry.completionPct >= 0 && entry.completionPct <= 100);
    assert.ok(entry.remainingSecrets >= 0);
  }
});

test('roomAudit: mastery score increases strictly as rooms, clues, niches, and relics are discovered', () => {
  const base = createInitialState(true);
  const r0 = buildCampaignAuditReport(base);

  const richer = {
    ...base,
    visitedRooms: ['room_01_cell', 'room_02_corridor', 'room_03_guard', 'room_10_well'] as RoomId[],
    discoveredClues: ['clue_wall_carving', 'clue_note_pillow'] as typeof base.discoveredClues,
    collectibles: ['collectible_01', 'collectible_02'] as typeof base.collectibles,
  };
  const r1 = buildCampaignAuditReport(richer);
  assert.ok(r1.masteryPct > r0.masteryPct);
  assert.equal(r1.totalVisited, 4);
});

test('campaignState: exportCampaignSaveJson and parseImportedCampaignSave preserve v1.1.0 fields', () => {
  const state = {
    ...createInitialState(true),
    currentRoom: 'room_12_pump' as RoomId,
    visitedRooms: ['room_01_cell', 'room_10_well', 'room_12_pump'] as RoomId[],
    ambientItems: ['amb_room_01_cell_0'],
    openedNiches: ['niche_room_01_cell_0'],
    alertsTriggered: 2,
    elapsedSeconds: 345,
  };

  const json = exportCampaignSaveJson(state);
  const parsed = parseImportedCampaignSave(json);
  assert.ok(parsed);
  assert.equal(parsed.currentRoom, 'room_12_pump');
  assert.deepEqual(parsed.ambientItems, ['amb_room_01_cell_0']);
  assert.deepEqual(parsed.openedNiches, ['niche_room_01_cell_0']);
  assert.equal(parsed.alertsTriggered, 2);
  assert.equal(parsed.elapsedSeconds, 345);

  assert.equal(parseImportedCampaignSave('{ invalid json'), null);
  assert.equal(parseImportedCampaignSave('{"currentRoom":"nonexistent_room"}'), null);
});
