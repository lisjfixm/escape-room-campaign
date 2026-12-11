import test from 'node:test';
import assert from 'node:assert/strict';
import { CAMPAIGN_ROOMS } from './campaignData';
import type { RoomId } from './types';
import {
  MAX_FIELD_BOOKMARKS,
  addFieldBookmark,
  removeFieldBookmark,
  sanitizeFieldBookmarks,
} from './fieldBookmarks';

test('fieldBookmarks: add, deduplicate same room, cap at MAX_FIELD_BOOKMARKS, and remove cleanly', () => {
  let list = addFieldBookmark([], 'room_01_cell', 375, 'Check water tank', 1000);
  assert.equal(list.length, 1);
  assert.equal(list[0].bearingDeg, 15);
  assert.equal(list[0].levelId, 'L1');

  // Adding same room updates instead of duplicating
  list = addFieldBookmark(list, 'room_01_cell', -10, 'Updated bearing', 2000);
  assert.equal(list.length, 1);
  assert.equal(list[0].bearingDeg, 350);
  assert.equal(list[0].note, 'Updated bearing');

  // Fill beyond MAX_FIELD_BOOKMARKS
  const rooms = (Object.keys(CAMPAIGN_ROOMS) as RoomId[]).slice(1, 9);
  let ts = 3000;
  for (const r of rooms) {
    list = addFieldBookmark(list, r, 90, `Note ${r}`, ts++);
  }
  assert.equal(list.length, MAX_FIELD_BOOKMARKS);

  // Remove first item
  const firstId = list[0].id;
  list = removeFieldBookmark(list, firstId);
  assert.equal(list.length, MAX_FIELD_BOOKMARKS - 1);
  assert.ok(!list.some((b) => b.id === firstId));
});

test('fieldBookmarks: sanitizeFieldBookmarks drops invalid roomIds and malformed payloads', () => {
  assert.deepEqual(sanitizeFieldBookmarks(null), []);
  assert.deepEqual(sanitizeFieldBookmarks('corrupt'), []);
  const cleaned = sanitizeFieldBookmarks([
    { id: 'ok1', roomId: 'room_01_cell', bearingDeg: 45, createdAt: 100, note: 'Valid' },
    { id: 'bad1', roomId: 'room_999_fake', bearingDeg: 10, createdAt: 100, note: 'Nope' },
    { id: '', roomId: 'room_02_corridor', bearingDeg: 10, createdAt: 100, note: 'Empty id' },
  ]);
  assert.equal(cleaned.length, 1);
  assert.equal(cleaned[0].id, 'ok1');
});
