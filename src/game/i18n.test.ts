import assert from 'node:assert/strict';
import test from 'node:test';
import {
  CAMPAIGN_ITEMS_META,
  CAMPAIGN_LEVELS,
  CAMPAIGN_ROOMS,
  COLLECTIBLE_ORDER,
  COLLECTIBLES_META,
} from './campaignData';
import { CLUE_META, ITEM_META } from './catalog';
import { createInitialState } from './gameState';
import { getProgressiveHint } from './hintEngine';
import {
  getLocalizedCampaignItem,
  getLocalizedClueLayer,
  getLocalizedCollectible,
  getLocalizedItem,
  getLocalizedL1Clue,
  getLocalizedLevel,
  getLocalizedObjective,
  getLocalizedPlaque,
  getLocalizedRoom,
  isLanguageCode,
  LANGUAGE_OPTIONS,
  localizeDynamicText,
  SUPPORTED_LANGUAGES,
  t,
  UI_DICTIONARIES,
  UiKey,
} from './i18n';
import { DEFAULT_USER_SETTINGS, sanitizeUserSettings } from './settings';
import { ClueId, CollectibleId, ItemId, RoomId } from './types';
import { toSimplifiedChinese } from './zhConvert';

test('i18n: all 4 languages define every UI key with non-empty strings', () => {
  assert.deepEqual([...SUPPORTED_LANGUAGES], ['zh-Hant', 'zh-Hans', 'en', 'ja']);
  assert.equal(LANGUAGE_OPTIONS.length, 4);

  const baseKeys = Object.keys(UI_DICTIONARIES['zh-Hant']) as UiKey[];
  assert.ok(baseKeys.length > 100, 'Expected comprehensive UI dictionary');

  for (const lang of SUPPORTED_LANGUAGES) {
    const dict = UI_DICTIONARIES[lang];
    for (const key of baseKeys) {
      assert.equal(typeof dict[key], 'string', `Missing key ${key} for ${lang}`);
      if (key === 'modal.layerTagSuffix' && lang === 'en') continue;
      assert.ok(dict[key].trim().length > 0, `Empty value for ${key} in ${lang}`);
    }
  }
});

test('i18n: template interpolation replaces placeholders cleanly across languages', () => {
  for (const lang of SUPPORTED_LANGUAGES) {
    const str = t(lang, 'hud.collectiblesCount', { count: 4 });
    assert.ok(str.includes('4'), `Expected interpolated count in ${lang}: ${str}`);
    assert.ok(!str.includes('{count}'), `Unresolved placeholder in ${lang}: ${str}`);
  }
});

test('i18n: Traditional-to-Simplified converter handles domain phrases cleanly', () => {
  const sample = '廢棄監獄・七章四十七房全戰役，尋找隱藏證物開啟隱藏檔案室。';
  const simplified = toSimplifiedChinese(sample);
  assert.ok(simplified.includes('废弃监狱'));
  assert.ok(simplified.includes('战役'));
  assert.ok(simplified.includes('隐藏证物'));
  assert.ok(simplified.includes('隐藏档案室'));
  assert.ok(!/[廢棄監獄戰尋隱證開啟檔]/.test(simplified));

  // Verify exact character alignment across the full conversion table (including tail segments)
  assert.equal(
    toSimplifiedChinese('廢棄監獄：七章四十七房逃脫戰役'),
    '废弃监狱：七章四十七房逃脱战役',
  );
  assert.equal(
    toSimplifiedChinese('選擇、逃脫、距離、軌道、鐵門、鑰匙、隱藏、驗證、龍龜'),
    '选择、逃脱、距离、轨道、铁门、钥匙、隐藏、验证、龙龟',
  );
});

test('i18n: every chapter, 47 rooms, 6 collectibles, 44 items, and 9 L1 clues localize in all 4 languages', () => {
  const roomIds = Object.keys(CAMPAIGN_ROOMS) as RoomId[];
  const l1ItemIds = Object.keys(ITEM_META) as ItemId[];
  const campaignItemIds = Object.keys(CAMPAIGN_ITEMS_META);
  const l1ClueIds = Object.keys(CLUE_META) as ClueId[];

  assert.equal(CAMPAIGN_LEVELS.length, 7);
  assert.equal(roomIds.length, 47);
  assert.equal(COLLECTIBLE_ORDER.length, 6);

  for (const lang of SUPPORTED_LANGUAGES) {
    for (const lvl of CAMPAIGN_LEVELS) {
      const loc = getLocalizedLevel(lvl.id, lang);
      assert.ok(loc.name.length > 0 && loc.shortName.length > 0 && loc.cartoucheTitle.length > 0);
    }

    for (const rid of roomIds) {
      const loc = getLocalizedRoom(rid, lang);
      assert.ok(loc.name.length > 0 && loc.shortName.length > 0 && loc.mapLabel.length > 0 && loc.role.length > 0);
    }

    for (const cid of COLLECTIBLE_ORDER) {
      const loc = getLocalizedCollectible(cid, lang);
      assert.ok(loc.name.length > 0 && loc.description.length > 0 && loc.loreText.length > 0);
    }

    for (const iid of l1ItemIds) {
      const loc = getLocalizedItem(iid, lang);
      assert.ok(loc.name.length > 0 && loc.description.length > 0);
    }

    for (const ciid of campaignItemIds) {
      const loc = getLocalizedCampaignItem(ciid, lang);
      assert.ok(loc.name.length > 0 && loc.description.length > 0);
    }

    for (const clueId of l1ClueIds) {
      const loc = getLocalizedL1Clue(clueId, lang);
      assert.ok(loc.title.length > 0 && loc.source.length > 0 && loc.body.length > 0);
    }

    for (const layer of ['顯性', '環境', '隱藏', '敘事'] as const) {
      assert.ok(getLocalizedClueLayer(layer, lang).length > 0);
    }
  }
});

test('i18n: objectives, dynamic labels, and 3-tier progressive hints localize cleanly across all 4 languages', () => {
  const baseState = createInitialState(true);

  for (const lang of SUPPORTED_LANGUAGES) {
    const obj = getLocalizedObjective(baseState, lang);
    assert.ok(obj.length > 5, `Objective missing for ${lang}`);

    for (const tier of [1, 2, 3] as const) {
      const hint = getProgressiveHint(baseState, tier, lang);
      assert.equal(hint.tier, tier);
      assert.ok(hint.tierLabel.length > 0);
      assert.ok(hint.text.length > 8);
    }

    const mapped = localizeDynamicText('木桌', lang);
    assert.ok(mapped.length > 0);
    if (lang === 'en') assert.equal(mapped, 'Wooden Desk');
    if (lang === 'ja') assert.equal(mapped, '木製の机');

    const cistern = localizeDynamicText('鐵水箱蓋', lang);
    if (lang === 'en') assert.equal(cistern, 'Iron Cistern Lid');
    if (lang === 'ja') assert.equal(cistern, '鉄製水槽の蓋');
  }
});

test('i18n: resolvers degrade to id placeholders instead of crashing on unknown ids', () => {
  const bogusItem = 'bogus_item' as ItemId;
  for (const lang of SUPPORTED_LANGUAGES) {
    const item = getLocalizedItem(bogusItem, lang);
    assert.equal(item.name, 'bogus_item');
    const room = getLocalizedRoom('room_fake' as RoomId, lang);
    assert.equal(room.name, 'room_fake');
  }
  const relic = getLocalizedCollectible('bogus_relic' as CollectibleId, 'ja');
  assert.equal(relic.name, 'bogus_relic');
  const clue = getLocalizedL1Clue('bogus_clue' as ClueId, 'en');
  assert.equal(clue.title, 'bogus_clue');
});

test('settings: language code validation and persistence sanitization', () => {
  assert.equal(DEFAULT_USER_SETTINGS.language, 'zh-Hant');
  assert.equal(isLanguageCode('zh-Hant'), true);
  assert.equal(isLanguageCode('zh-Hans'), true);
  assert.equal(isLanguageCode('en'), true);
  assert.equal(isLanguageCode('ja'), true);
  assert.equal(isLanguageCode('fr'), false);

  for (const lang of SUPPORTED_LANGUAGES) {
    const sanitized = sanitizeUserSettings({ language: lang });
    assert.equal(sanitized.language, lang);
  }
  const fallback = sanitizeUserSettings({ language: 'invalid-lang' as never });
  assert.equal(fallback.language, 'zh-Hant');

  assert.equal(DEFAULT_USER_SETTINGS.autoPlaySpeed, 1);
  assert.equal(DEFAULT_USER_SETTINGS.autoPlayCollectRelics, true);
  assert.equal(sanitizeUserSettings({ autoPlaySpeed: 2, autoPlayCollectRelics: false }).autoPlaySpeed, 2);
  assert.equal(
    sanitizeUserSettings({ autoPlaySpeed: 4, autoPlayCollectRelics: false }).autoPlayCollectRelics,
    false,
  );
  const badAuto = sanitizeUserSettings({
    autoPlaySpeed: 8 as never,
    autoPlayCollectRelics: 'yes' as never,
  });
  assert.equal(badAuto.autoPlaySpeed, 1);
  assert.equal(badAuto.autoPlayCollectRelics, true);
});

test('i18n: dynamic engine loading labels, plaques, portals, stashes, mechanisms, and inspect captions localize without CJK leaks in EN', () => {
  const hasCjk = (s: string) => /[\u4e00-\u9fff]/.test(s);

  const samples = [
    'L1 監獄・單人牢房',
    'L2 下水道・集水井',
    '場景資源載入失敗，請重試。',
    '區域標示牌：單人牢房',
    'B-04 搪瓷編號牌',
    '南牆三符號刻痕 △ □ ○',
    '檢視南牆磚縫（小鐵鉤）',
    '管線與法蘭接頭',
    '百葉通風口格柵',
    '老式壁掛圓鐘',
    '下水道渾濁積水渠',
    '海運藍色貨櫃與鉛封鎖桿',
    '過期紅色滅火器',
    '港區最終大閘門（逃離港區）',
    '觀察：舊鐵桶 #1',
    '觀察：舊封存紙箱 #2',
    '觀察：舊木板箱 #3',
    '前往走廊・梯間',
    '返回單人牢房',
    '前往儲藏室（支線）',
    '沿暗渠前往 L2 下水道',
    '圖形環境暫時中斷，正在恢復渲染……',
  ];

  for (const [idx, cid] of COLLECTIBLE_ORDER.entries()) {
    const meta = COLLECTIBLES_META[cid];
    samples.push(
      `拾取隱藏收集品：${meta.name}`,
      `檔案展台 #${idx + 1}：${meta.name}`,
      `黃銅展台 #${idx + 1}（${meta.name}）`,
      meta.name,
      meta.description,
      meta.loreText,
    );
  }

  for (const raw of samples) {
    const en = localizeDynamicText(raw, 'en');
    const ja = localizeDynamicText(raw, 'ja');
    const hans = localizeDynamicText(raw, 'zh-Hans');
    assert.ok(en.length > 0 && !hasCjk(en), `EN leaked CJK for "${raw}" -> "${en}"`);
    assert.ok(ja.length > 0 && ja !== raw, `JA did not localize "${raw}" -> "${ja}"`);
    assert.ok(hans.length > 0);
  }

  // Every procedural room's stash, mechanism, plaque, and portal labels localize cleanly in EN
  for (const room of Object.values(CAMPAIGN_ROOMS)) {
    const plaqueEn = localizeDynamicText(`區域標示牌：${room.name}`, 'en');
    assert.ok(!hasCjk(plaqueEn), `Plaque leaked CJK for ${room.id}: ${plaqueEn}`);

    if (room.stash) {
      const stashEn = localizeDynamicText(room.stash.label, 'en');
      assert.ok(!hasCjk(stashEn), `Stash leaked CJK for ${room.id}: ${stashEn}`);
    }
    if (room.mechanism) {
      const mechEn = localizeDynamicText(room.mechanism.label, 'en');
      assert.ok(!hasCjk(mechEn), `Mechanism leaked CJK for ${room.id}: ${mechEn}`);
    }
    for (const conn of room.connections) {
      const portalEn = localizeDynamicText(conn.label, 'en');
      assert.ok(!hasCjk(portalEn), `Portal leaked CJK for ${room.id} (${conn.label}): ${portalEn}`);
    }
  }
});

test('i18n: all 47 wall plaques localize in EN/JA/ZH with preserved codes, numbers, and direction markers', () => {
  const hasCjk = (s: string) => /[\u4e00-\u9fff]/.test(s);
  const tokenRe = /[0-9A-Za-z°·+\-]+/g;

  for (const room of Object.values(CAMPAIGN_ROOMS)) {
    const original = room.wallPlaqueText;
    const tokens = original.match(tokenRe) ?? [];

    for (const lang of SUPPORTED_LANGUAGES) {
      const plaque = getLocalizedPlaque(room.id, lang);
      assert.ok(plaque.trim().length > 0, `${lang} plaque empty for ${room.id}`);
      if (lang === 'en') {
        assert.ok(!hasCjk(plaque), `EN plaque leaked CJK for ${room.id}: ${plaque}`);
        for (const token of tokens) {
          assert.ok(
            plaque.includes(token),
            `EN plaque missing token ${token} for ${room.id}: ${plaque}`,
          );
        }
        for (const marker of ['△', '□', '○', '↑', '→', '／']) {
          if (original.includes(marker)) {
            assert.ok(
              plaque.includes(marker),
              `EN plaque missing marker ${marker} for ${room.id}: ${plaque}`,
            );
          }
        }
      }
      if (lang === 'ja') {
        for (const token of tokens) {
          assert.ok(
            plaque.includes(token),
            `JA plaque missing token ${token} for ${room.id}: ${plaque}`,
          );
        }
      }
    }

    // Caption "<plaque>——<role>" must route through the localized plaque table
    const caption = `${original}——${room.role}`;
    const enCaption = localizeDynamicText(caption, 'en');
    const jaCaption = localizeDynamicText(caption, 'ja');
    const hansCaption = localizeDynamicText(caption, 'zh-Hans');
    assert.ok(!hasCjk(enCaption), `EN caption leaked CJK for ${room.id}: ${enCaption}`);
    assert.ok(jaCaption !== caption, `JA caption did not localize for ${room.id}: ${jaCaption}`);
    assert.ok(hansCaption.length > 0);
    assert.ok(
      enCaption.includes(getLocalizedPlaque(room.id, 'en')),
      `EN caption missing plaque for ${room.id}`,
    );
  }
});

test('settings: sanitizeUserSettings preserves valid bounds and rejects malformed inputs consistently', () => {
  const valid = sanitizeUserSettings({
    bgmEnabled: false,
    sfxEnabled: true,
    bgmVolume: 0.35,
    sfxVolume: 0.9,
    lookSensitivity: 1.4,
    qualityTier: 'low',
    language: 'ja',
    autoPlaySpeed: 4,
    autoPlayCollectRelics: false,
  });
  assert.deepEqual(valid, {
    bgmEnabled: false,
    sfxEnabled: true,
    bgmVolume: 0.35,
    sfxVolume: 0.9,
    lookSensitivity: 1.4,
    qualityTier: 'low',
    language: 'ja',
    autoPlaySpeed: 4,
    autoPlayCollectRelics: false,
    fov: 64,
    headBobEnabled: true,
    crosshairStyle: 'archival',
    difficulty: 'standard',
    visualFilter: 'standard',
    highContrastReticle: false,
    acousticProfile: 'balanced',
  });

  const clamped = sanitizeUserSettings({
    bgmEnabled: 'yes' as never,
    sfxEnabled: null as never,
    bgmVolume: -3,
    sfxVolume: Number.NaN,
    lookSensitivity: 99,
    qualityTier: 'ultra' as never,
    language: 'de' as never,
    autoPlaySpeed: 3 as never,
    autoPlayCollectRelics: null as never,
  });
  assert.equal(clamped.bgmEnabled, DEFAULT_USER_SETTINGS.bgmEnabled);
  assert.equal(clamped.sfxEnabled, DEFAULT_USER_SETTINGS.sfxEnabled);
  assert.equal(clamped.bgmVolume, 0);
  assert.equal(clamped.sfxVolume, DEFAULT_USER_SETTINGS.sfxVolume);
  assert.equal(clamped.lookSensitivity, 2);
  assert.equal(clamped.qualityTier, DEFAULT_USER_SETTINGS.qualityTier);
  assert.equal(clamped.language, 'zh-Hant');
  assert.equal(clamped.autoPlaySpeed, 1);
  assert.equal(clamped.autoPlayCollectRelics, true);
});


