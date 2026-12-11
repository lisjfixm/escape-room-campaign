import test from 'node:test';
import assert from 'node:assert/strict';
import {
  ACHIEVEMENTS,
  DEFAULT_RUNTIME_STATS,
  evaluateAchievements,
  getAchievementText,
} from './achievements';
import { createInitialState } from './gameState';

test('achievements: catalog contains 84 unique medals with complete 4-language copy', () => {
  assert.equal(ACHIEVEMENTS.length, 84);
  const ids = new Set(ACHIEVEMENTS.map((a) => a.id));
  assert.equal(ids.size, 84);

  for (const ach of ACHIEVEMENTS) {
    for (const lang of ['zh-Hant', 'zh-Hans', 'en', 'ja'] as const) {
      const text = getAchievementText(ach, lang);
      assert.ok(text.title.trim().length > 0, `Missing title for ${ach.id} (${lang})`);
      assert.ok(text.description.trim().length > 0, `Missing description for ${ach.id} (${lang})`);
    }
  }
});

test('achievements: evaluateAchievements unlocks exploration, tool, and ending medals cleanly', () => {
  const state = createInitialState(true);
  const initialEval = evaluateAchievements(state, DEFAULT_RUNTIME_STATS, []);
  assert.equal(initialEval.newlyUnlocked.length, 0);

  const progressed = {
    ...state,
    visitedRooms: ['room_01_cell', 'room_02_corridor'] as typeof state.visitedRooms,
    discoveredClues: ['clue_wall_carving'] as typeof state.discoveredClues,
    collectibles: ['collectible_01'] as typeof state.collectibles,
    placedCollectibles: [
      'collectible_01',
      'collectible_02',
      'collectible_03',
      'collectible_04',
      'collectible_05',
      'collectible_06',
    ] as typeof state.placedCollectibles,
    clearedLevels: ['L1'] as typeof state.clearedLevels,
    endingType: 'true' as const,
  };
  const stats = {
    ...DEFAULT_RUNTIME_STATS,
    pulseScans: 1,
    photosTaken: 1,
    crouchUses: 1,
    zoomUses: 1,
    modelsInspected: 1,
    commandsOpened: 1,
    hardcoreActive: true,
  };

  const res = evaluateAchievements(progressed, stats, []);
  assert.ok(res.unlocked.includes('ach_first_step'));
  assert.ok(res.unlocked.includes('ach_first_clue'));
  assert.ok(res.unlocked.includes('ach_first_relic'));
  assert.ok(res.unlocked.includes('ach_first_pulse'));
  assert.ok(res.unlocked.includes('ach_photographer'));
  assert.ok(res.unlocked.includes('ach_true_ending'));
  assert.ok(res.unlocked.includes('ach_hardcore_clear'));

  // Re-evaluating with alreadyUnlocked yields zero duplicates
  const res2 = evaluateAchievements(progressed, stats, res.unlocked);
  assert.equal(res2.newlyUnlocked.length, 0);
  assert.equal(res2.unlocked.length, res.unlocked.length);
});

test('achievements: v1.2.0 expansion medals unlock for UV blacklight, bookmarks & 3D gallery', () => {
  const base = createInitialState();
  const stats = {
    ...DEFAULT_RUNTIME_STATS,
    uvUses: 2,
    bookmarksCreated: 1,
    galleryVisits: 1,
  };
  const res = evaluateAchievements(base, stats, []);
  assert.ok(res.unlocked.includes('ach_uv_forensics'));
  assert.ok(res.unlocked.includes('ach_first_bookmark'));
  assert.ok(res.unlocked.includes('ach_gallery_curator'));
});

test('achievements: v1.3.0 expansion medals unlock for Deduction Board, X-Ray, Gallery Snapshot, Field Radio & Split Timer', () => {
  const s = createInitialState();
  const res = evaluateAchievements(
    s,
    {
      ...DEFAULT_RUNTIME_STATS,
      deductionVisits: 1,
      xrayUses: 1,
      gallerySnapshots: 1,
      radioAuditions: 1,
      splitTimerUses: 1,
    },
    [],
  );
  assert.ok(res.unlocked.includes('deduction_board_opened'));
  assert.ok(res.unlocked.includes('xray_architect'));
  assert.ok(res.unlocked.includes('gallery_photographer'));
  assert.ok(res.unlocked.includes('field_radio_listener'));
  assert.ok(res.unlocked.includes('split_timer_runner'));
});

test('achievements: v1.4.0 expansion medals unlock for Timeline, Scratchpad & Blueprint Grid', () => {
  const s = createInitialState();
  const res = evaluateAchievements(
    s,
    {
      ...DEFAULT_RUNTIME_STATS,
      timelineVisits: 1,
      notesCreated: 5,
      blueprintUses: 1,
    },
    [],
  );
  assert.ok(res.unlocked.includes('ach_v14_timeline_open'));
  assert.ok(res.unlocked.includes('ach_v14_first_note'));
  assert.ok(res.unlocked.includes('ach_v14_five_notes'));
  assert.ok(res.unlocked.includes('ach_v14_blueprint_mode'));
});

test('achievements: v1.5.0 expansion medals unlock for Evidence Matrix, Cinema Orbit & Acoustic EQ', () => {
  const s = createInitialState();
  const res = evaluateAchievements(
    s,
    {
      ...DEFAULT_RUNTIME_STATS,
      matrixVisits: 1,
      cinemaOrbitUses: 1,
      acousticChanges: 1,
    },
    [],
  );
  assert.ok(res.unlocked.includes('ach_v15_matrix_open'));
  assert.ok(res.unlocked.includes('ach_v15_cinema_orbit'));
  assert.ok(res.unlocked.includes('ach_v15_acoustic_tuning'));
});
