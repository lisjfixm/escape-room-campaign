import assert from 'node:assert/strict';
import test from 'node:test';
import {
  AMBIENCE_PRESET_LIST,
  BGM_THEME_LIST,
  resolveRoomAmbiencePreset,
  resolveRoomFootstepSurface,
  SOUND_EFFECT_LIST,
} from '../engine/audio';
import { CAMPAIGN_ITEMS_META, CAMPAIGN_ROOMS } from './campaignData';
import { enterCampaignRoom } from './campaignState';
import { createInitialState, interactWithObject } from './gameState';
import { getProgressiveHint } from './hintEngine';
import { DEFAULT_USER_SETTINGS, sanitizeUserSettings } from './settings';
import { RoomId } from './types';
import {
  ALL_V7_AMBIENT_ITEMS,
  ALL_V7_CLUES,
  CROSS_ROOM_ITEM_CHAINS,
  getMissingItemHintForRoom,
  getV7CampaignMetrics,
  ROOM_DENSITY_BLUEPRINTS,
  V7_AMBIENT_ITEMS_BY_ROOM,
  V7_HIDDEN_NICHES_BY_ROOM,
  V7_STATE_VARIANT_REGISTRY,
} from './v7Reinforcement';

test('v7 metrics meet all density, catalog, clue, item, and independent state-variant targets', () => {
  const m = getV7CampaignMetrics();

  assert.equal(m.totalRooms, 47, 'Must preserve exact 47 rooms');
  assert.ok(m.totalClues >= 70, `Expected >=70 clues, got ${m.totalClues}`);
  assert.ok(m.clueLayerCounts['顯性'] >= 15, 'Need balanced 顯性 clues');
  assert.ok(m.clueLayerCounts['環境'] >= 15, 'Need balanced 環境 clues');
  assert.ok(m.clueLayerCounts['隱藏'] >= 15, 'Need balanced 隱藏 clues');
  assert.ok(m.clueLayerCounts['敘事'] >= 15, 'Need balanced 敘事 clues');

  assert.ok(
    m.totalItems >= 180 && m.totalItems <= 240,
    `Expected 180..240 campaign+ambient items, got ${m.totalItems}`,
  );
  assert.ok(
    m.totalStaticsPlanned >= 1100 && m.totalStaticsPlanned <= 1450,
    `Expected ~1100..1400 planned statics, got ${m.totalStaticsPlanned}`,
  );
  assert.ok(
    m.totalInteractablesPlanned >= 320 && m.totalInteractablesPlanned <= 460,
    `Expected ~320..420 planned interactables, got ${m.totalInteractablesPlanned}`,
  );
  assert.ok(
    m.totalInspectPointsPlanned >= 500 && m.totalInspectPointsPlanned <= 800,
    `Expected 500..750 planned inspect points, got ${m.totalInspectPointsPlanned}`,
  );
  assert.ok(
    m.totalStateVariants >= 400 && m.totalStateVariants <= 550,
    `Expected 400..550 independent state variants, got ${m.totalStateVariants}`,
  );

  // Asset catalog floors (v7 Section 6.2)
  assert.ok(m.propCatalogCount >= 200, `Expected >=200 props, got ${m.propCatalogCount}`);
  assert.ok(m.materialCatalogCount >= 30, `Expected >=30 materials, got ${m.materialCatalogCount}`);
  assert.ok(m.decalCatalogCount >= 60, `Expected >=60 decals, got ${m.decalCatalogCount}`);
  assert.ok(
    m.doorHardwareCatalogCount >= 20,
    `Expected >=20 door hardware variants, got ${m.doorHardwareCatalogCount}`,
  );

  // Per-room floor verification across all 47 rooms
  for (const roomId of Object.keys(CAMPAIGN_ROOMS) as RoomId[]) {
    const bp = ROOM_DENSITY_BLUEPRINTS[roomId];
    assert.ok(bp, `Missing blueprint for ${roomId}`);
    assert.ok(bp.staticTargetCount >= 20 && bp.staticTargetCount <= 35, `Static bounds for ${roomId}`);
    assert.ok(
      bp.interactableTargetCount >= 6 && bp.interactableTargetCount <= 10,
      `Interactable bounds for ${roomId}`,
    );
    assert.ok(
      bp.inspectTargetCount >= 10 && bp.inspectTargetCount <= 18,
      `Inspect bounds for ${roomId}`,
    );
    assert.ok(bp.hiddenNiches.length >= 2 && bp.hiddenNiches.length <= 4, `Hidden niches for ${roomId}`);
    assert.ok(bp.ambientPickups.length >= 2 && bp.ambientPickups.length <= 6, `Ambient pickups for ${roomId}`);
    assert.ok(bp.extraClues.length >= 2, `Extra clues >= 2 for ${roomId}`);
    assert.ok(bp.materialCodes.length >= 6 && bp.materialCodes.length <= 12, `Materials 6..12 for ${roomId}`);
    assert.ok(bp.repeatedPropVariants >= 3, `Repeated prop variants >= 3 for ${roomId}`);
    assert.ok(bp.themeProps.length >= 3 && bp.themeProps.length <= 5, `Theme props 3..5 for ${roomId}`);
  }
});

test('every campaign item has an unbroken cross-room sourceRoom -> useRoom chain and hint', () => {
  const metaIds = Object.keys(CAMPAIGN_ITEMS_META);
  assert.equal(CROSS_ROOM_ITEM_CHAINS.length, metaIds.length);
  for (const chain of CROSS_ROOM_ITEM_CHAINS) {
    assert.ok(CAMPAIGN_ITEMS_META[chain.itemId], `Unknown item ${chain.itemId}`);
    assert.ok(CAMPAIGN_ROOMS[chain.sourceRoom], `Invalid sourceRoom ${chain.sourceRoom}`);
    assert.ok(CAMPAIGN_ROOMS[chain.useRoom], `Invalid useRoom ${chain.useRoom}`);
    assert.ok(chain.missingHint.trim().length > 8, `Missing hint too short for ${chain.itemId}`);
    const resolvedHint = getMissingItemHintForRoom(chain.useRoom, chain.itemId);
    assert.ok(resolvedHint && resolvedHint.length > 8);
  }
});

test('hidden niches, ambient pickups, and v7 extra clues work cleanly in interactWithObject', () => {
  let state = createInitialState(true);

  // 1. Open hidden niche in L1 room_01_cell
  const cellNiche = V7_HIDDEN_NICHES_BY_ROOM.room_01_cell[0];
  assert.ok(cellNiche);
  const r1 = interactWithObject(state, cellNiche.id);
  state = r1.state;
  assert.equal(r1.sound, 'niche_open');
  assert.ok(state.openedNiches?.includes(cellNiche.id));

  // 2. Pick up ambient prop in L1 room_01_cell
  const cellAmbient = V7_AMBIENT_ITEMS_BY_ROOM.room_01_cell[0];
  assert.ok(cellAmbient && ALL_V7_AMBIENT_ITEMS[cellAmbient.id]);
  const r2 = interactWithObject(state, cellAmbient.id);
  state = r2.state;
  assert.ok(state.ambientItems?.includes(cellAmbient.id));
  // Re-interacting does not duplicate
  const r2Dup = interactWithObject(state, cellAmbient.id);
  assert.equal(r2Dup.state.ambientItems?.filter((x) => x === cellAmbient.id).length, 1);

  // 3. Move to L2 room_10_well and inspect a v7 extra clue
  state = enterCampaignRoom(state, 'room_10_well', null, 'enter');
  const wellClue = ROOM_DENSITY_BLUEPRINTS.room_10_well.extraClues[0];
  assert.ok(wellClue && ALL_V7_CLUES[wellClue.id]);
  const r3 = interactWithObject(state, `room_10_well__clue__${wellClue.id}`);
  assert.equal(r3.state.activeModal?.type, 'campaign_clue');
  assert.ok(r3.state.campaignClues.includes(wellClue.id));
});

test('progressive 3-tier hints work across L1, L2-L6, and Hidden Archive without mutating state', () => {
  const s1 = createInitialState(true);
  const h1 = getProgressiveHint(s1, 1);
  const h2 = getProgressiveHint(s1, 2);
  const h3 = getProgressiveHint(s1, 3);
  assert.notEqual(h1.text, h2.text);
  assert.notEqual(h2.text, h3.text);

  const sL2 = enterCampaignRoom(s1, 'room_10_well', null, '');
  assert.ok(getProgressiveHint(sL2, 1).text.length > 6);
  assert.ok(getProgressiveHint(sL2, 3).text.length > 6);

  const sL6 = enterCampaignRoom(s1, 'room_57_gate', null, '');
  assert.ok(getProgressiveHint(sL6, 2).text.length > 6);

  const sArch = enterCampaignRoom(s1, 'room_99_archive', null, '');
  assert.ok(getProgressiveHint(sArch, 3).text.length > 6);
});

test('audio catalog satisfies >=40 SFX, >=12 ambience presets, 7 BGM themes, and 47-room routing', () => {
  assert.ok(SOUND_EFFECT_LIST.length >= 40, `Expected >=40 SFX, got ${SOUND_EFFECT_LIST.length}`);
  assert.ok(
    AMBIENCE_PRESET_LIST.length >= 12,
    `Expected >=12 ambience presets, got ${AMBIENCE_PRESET_LIST.length}`,
  );
  assert.equal(BGM_THEME_LIST.length, 7, 'Must have 7 chapter BGM themes');

  for (const roomId of Object.keys(CAMPAIGN_ROOMS) as RoomId[]) {
    const spec = CAMPAIGN_ROOMS[roomId];
    const preset = resolveRoomAmbiencePreset(spec.levelId, roomId);
    const stepSfx = resolveRoomFootstepSurface(roomId);
    assert.ok(AMBIENCE_PRESET_LIST.includes(preset));
    assert.ok(SOUND_EFFECT_LIST.includes(stepSfx));
  }
});

test('user settings sanitization clamps safely and preserves defaults', () => {
  const clean = sanitizeUserSettings({
    bgmEnabled: false,
    sfxEnabled: true,
    bgmVolume: 9,
    sfxVolume: -3,
    lookSensitivity: 5,
    qualityTier: 'invalid' as never,
  });
  assert.equal(clean.bgmEnabled, false);
  assert.equal(clean.sfxEnabled, true);
  assert.equal(clean.bgmVolume, 1);
  assert.equal(clean.sfxVolume, 0);
  assert.equal(clean.lookSensitivity, 2);
  assert.equal(clean.qualityTier, DEFAULT_USER_SETTINGS.qualityTier);
});

test('Section 9 hard boundary: all 6 campaign keypad codes and state variant entries remain valid', () => {
  assert.equal(CAMPAIGN_ROOMS.room_16_service.mechanism?.code, '0618');
  assert.equal(CAMPAIGN_ROOMS.room_23_pharmacy.mechanism?.code, '3815');
  assert.equal(CAMPAIGN_ROOMS.room_28_station.mechanism?.code, '1984');
  assert.equal(CAMPAIGN_ROOMS.room_32_evidence.mechanism?.code, '0409');
  assert.equal(CAMPAIGN_ROOMS.room_55_office.mechanism?.code, '0819');
  assert.equal(CAMPAIGN_ROOMS.room_56_booth.mechanism?.code, '7062');
  assert.ok(V7_STATE_VARIANT_REGISTRY.every((v) => v.states.length >= 2));
});
