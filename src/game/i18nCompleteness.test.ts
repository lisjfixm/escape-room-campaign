import test from 'node:test';
import assert from 'node:assert/strict';
import {
  CAMPAIGN_LEVELS,
  CAMPAIGN_ROOMS,
  COLLECTIBLE_ORDER,
} from './campaignData';
import {
  getLocalizedCollectible,
  getLocalizedLevel,
  getLocalizedRoom,
  SUPPORTED_LANGUAGES,
  UI_DICTIONARIES,
  UiKey,
} from './i18n';
import { RoomId } from './types';
import { PLAQUES_EN, PLAQUES_JA } from './i18nData';

function extractPlaceholders(template: string): string[] {
  const matches = template.match(/\{[a-zA-Z0-9_]+\}/g) ?? [];
  return Array.from(new Set(matches)).sort();
}

// Strict zero-emoji check (Extended_Pictographic excludes ASCII & CJK)
const EMOJI_RE = /\p{Extended_Pictographic}/u;

test('all 4 locales provide non-empty strings, matching placeholders, and zero emoji for every UiKey', () => {
  const baseDict = UI_DICTIONARIES['zh-Hant'];
  const allKeys = Object.keys(baseDict) as UiKey[];
  assert.ok(allKeys.length > 150, 'expected comprehensive UI key dictionary');

  for (const key of allKeys) {
    const baseStr = baseDict[key];
    assert.ok(baseStr.trim().length > 0, `zh-Hant key ${key} must be non-empty`);
    const baseVars = extractPlaceholders(baseStr);

    for (const lang of SUPPORTED_LANGUAGES) {
      const val = UI_DICTIONARIES[lang][key];
      assert.equal(typeof val, 'string', `${lang}.${key} must be a string`);
      const allowEmptySuffix = lang === 'en' && key === 'modal.layerTagSuffix';
      if (!allowEmptySuffix) {
        assert.ok(val.trim().length > 0, `${lang}.${key} must be non-empty`);
      }
      assert.equal(
        EMOJI_RE.test(val),
        false,
        `${lang}.${key} must not contain emoji characters: ${val}`,
      );
      assert.deepEqual(
        extractPlaceholders(val),
        baseVars,
        `Placeholder mismatch for ${lang}.${key}: expected ${baseVars.join(', ')}`,
      );
    }
  }
});

test('all 7 chapters, 47 rooms, and 6 collectibles localize cleanly across all 4 locales', () => {
  const allRooms = Object.keys(CAMPAIGN_ROOMS) as RoomId[];
  assert.equal(allRooms.length, 47);

  for (const lang of SUPPORTED_LANGUAGES) {
    for (const lvl of CAMPAIGN_LEVELS) {
      const loc = getLocalizedLevel(lvl.id, lang);
      assert.ok(loc.name.trim().length > 0, `${lang} level ${lvl.id} name empty`);
      assert.ok(loc.shortName.trim().length > 0, `${lang} level ${lvl.id} shortName empty`);
      assert.ok(loc.subtitle.trim().length > 0, `${lang} level ${lvl.id} subtitle empty`);
      assert.equal(EMOJI_RE.test(`${loc.name}${loc.subtitle}`), false);
    }

    for (const roomId of allRooms) {
      const loc = getLocalizedRoom(roomId, lang);
      assert.ok(loc.name.trim().length > 0, `${lang} room ${roomId} name empty`);
      assert.ok(loc.shortName.trim().length > 0, `${lang} room ${roomId} shortName empty`);
      assert.ok(loc.mapLabel.trim().length > 0, `${lang} room ${roomId} mapLabel empty`);
      assert.ok(loc.role.trim().length > 0, `${lang} room ${roomId} role empty`);
    }

    for (const cid of COLLECTIBLE_ORDER) {
      const loc = getLocalizedCollectible(cid, lang);
      assert.ok(loc.name.trim().length > 0, `${lang} collectible ${cid} name empty`);
      assert.ok(loc.loreText.trim().length > 0, `${lang} collectible ${cid} lore empty`);
    }
  }
});

test('plaque EN/JA tables cover exactly the 47 campaign rooms with no orphan keys', () => {
  const roomIds = Object.keys(CAMPAIGN_ROOMS).sort();
  assert.deepEqual(Object.keys(PLAQUES_EN).sort(), roomIds);
  assert.deepEqual(Object.keys(PLAQUES_JA).sort(), roomIds);
  for (const id of roomIds as RoomId[]) {
    assert.ok(PLAQUES_EN[id].trim().length > 0, `EN plaque empty for ${id}`);
    assert.ok(PLAQUES_JA[id].trim().length > 0, `JA plaque empty for ${id}`);
  }
});
