import assert from 'node:assert/strict';
import test from 'node:test';
import { CAMPAIGN_ITEMS_META, CAMPAIGN_ROOMS } from './campaignData';
import { loadSavedCampaignPatch, SAVE_STORAGE_KEY } from './campaignState';
import { RoomId } from './types';

function roomsRequiringItem(itemId: string): RoomId[] {
  const rooms: RoomId[] = [];
  for (const room of Object.values(CAMPAIGN_ROOMS)) {
    if (room.mechanism?.requiresItem === itemId) rooms.push(room.id);
    if (room.stash?.requiresItem === itemId) rooms.push(room.id);
    for (const conn of room.connections) {
      if (conn.requiresItem === itemId) rooms.push(room.id);
    }
  }
  return rooms;
}

test('campaign item meta: sourceRoom/useRoom resolve to existing rooms', () => {
  for (const [id, meta] of Object.entries(CAMPAIGN_ITEMS_META)) {
    assert.ok(CAMPAIGN_ROOMS[meta.sourceRoom], `${id} sourceRoom ${meta.sourceRoom} missing`);
    assert.ok(CAMPAIGN_ROOMS[meta.useRoom], `${id} useRoom ${meta.useRoom} missing`);
  }
});

test('campaign item meta: useRoom belongs to a room that consumes the item', () => {
  for (const [id, meta] of Object.entries(CAMPAIGN_ITEMS_META)) {
    const requiring = roomsRequiringItem(id);
    assert.ok(
      requiring.includes(meta.useRoom),
      `${id} useRoom ${meta.useRoom} is not among requiring rooms [${requiring.join(', ')}]`,
    );
  }
});

test('loadSavedCampaignPatch: rejects corrupted saves with malformed collection/object fields', () => {
  const originalWindow = (globalThis as { window?: unknown }).window;
  const makeStorage = (raw: string) => ({
    getItem: () => raw,
    setItem: () => {},
    removeItem: () => {},
  });

  const validPatch = JSON.stringify({
    currentRoom: 'room_10_well',
    visitedRooms: ['room_10_well'],
    objects: {},
    inventory: [],
    discoveredClues: [],
    campaignObjects: {},
    campaignItems: [],
    campaignClues: [],
    collectibles: [],
    placedCollectibles: [],
    clearedLevels: [],
    elapsedSeconds: 0,
  });

  const cases: Array<{ label: string; raw: string }> = [
    { label: 'non-array visitedRooms', raw: JSON.stringify({ currentRoom: 'room_10_well', visitedRooms: {} }) },
    { label: 'non-array campaignItems', raw: JSON.stringify({ currentRoom: 'room_10_well', campaignItems: 'x' }) },
    { label: 'non-object objects', raw: JSON.stringify({ currentRoom: 'room_10_well', objects: 42 }) },
    { label: 'non-object campaignObjects', raw: JSON.stringify({ currentRoom: 'room_10_well', campaignObjects: null }) },
    { label: 'unknown currentRoom', raw: JSON.stringify({ currentRoom: 'room_does_not_exist' }) },
  ];

  try {
    for (const c of cases) {
      (globalThis as { window?: unknown }).window = { localStorage: makeStorage(c.raw) };
      assert.equal(loadSavedCampaignPatch(), null, c.label);
    }

    (globalThis as { window?: unknown }).window = { localStorage: makeStorage(validPatch) };
    const patch = loadSavedCampaignPatch();
    assert.ok(patch, 'a structurally valid save should load');
    assert.equal(patch.currentRoom, 'room_10_well');
  } finally {
    (globalThis as { window?: unknown }).window = originalWindow;
  }
});

test('loadSavedCampaignPatch: returns null when localStorage is unavailable', () => {
  const originalWindow = (globalThis as { window?: unknown }).window;
  try {
    delete (globalThis as { window?: unknown }).window;
    assert.equal(loadSavedCampaignPatch(), null);
  } finally {
    (globalThis as { window?: unknown }).window = originalWindow;
  }
});

// Sanity: SAVE_STORAGE_KEY constant stays isolated from settings storage.
test('save storage key does not collide with settings storage key', () => {
  assert.notEqual(SAVE_STORAGE_KEY, 'prison_escape_v7_settings');
});

test('loadSavedCampaignPatch: coerces elapsedSeconds to a finite non-negative integer', () => {
  const originalWindow = (globalThis as { window?: unknown }).window;
  const makeStorage = (raw: string) => ({
    getItem: () => raw,
    setItem: () => {},
    removeItem: () => {},
  });
  try {
    const valid = JSON.stringify({
      currentRoom: 'room_10_well',
      elapsedSeconds: 128.9,
    });
    (globalThis as { window?: unknown }).window = { localStorage: makeStorage(valid) };
    const ok = loadSavedCampaignPatch();
    assert.ok(ok);
    assert.equal(ok?.elapsedSeconds, 128);

    const malformed = JSON.stringify({
      currentRoom: 'room_10_well',
      elapsedSeconds: 'not-a-number',
    });
    (globalThis as { window?: unknown }).window = { localStorage: makeStorage(malformed) };
    const bad = loadSavedCampaignPatch();
    assert.ok(bad);
    assert.equal(bad?.elapsedSeconds, undefined);

    const negative = JSON.stringify({ currentRoom: 'room_10_well', elapsedSeconds: -7 });
    (globalThis as { window?: unknown }).window = { localStorage: makeStorage(negative) };
    const neg = loadSavedCampaignPatch();
    assert.ok(neg);
    assert.equal(neg?.elapsedSeconds, undefined);
  } finally {
    (globalThis as { window?: unknown }).window = originalWindow;
  }
});
