import test from 'node:test';
import assert from 'node:assert/strict';
import {
  AMBIENT_BED_SPECS,
  AUDIO_PRODUCTION_SPEC,
  buildExportableProductionBundle,
  DECAL_PLANE_MANIFEST,
  getProductionManifestSummary,
  MATERIAL_PBR_AUDIT,
  MUSIC_TRACK_SPECS,
  PER_CHAPTER_ROOM_CHECKLIST,
  PRODUCTION_ASSET_MANIFEST,
  SFX_ASSET_SPECS,
  UNRESOLVED_GAPS_AUDIT,
  WORLD_SCALE_SPEC,
} from './productionManifest';
import {
  AMBIENCE_PRESET_LIST,
  MUSIC_TRACK_LIST,
  SOUND_EFFECT_LIST,
} from '../engine/audio';

test('World scale spec matches 1m unit, 1.65m eye height, 2.05m door clearance, 0.5m grid, +Z/+Y', () => {
  assert.equal(WORLD_SCALE_SPEC.unitMeters, 1.0);
  assert.equal(WORLD_SCALE_SPEC.playerEyeHeightM, 1.65);
  assert.equal(WORLD_SCALE_SPEC.doorClearanceM, 2.05);
  assert.equal(WORLD_SCALE_SPEC.gridStepM, 0.5);
  assert.equal(WORLD_SCALE_SPEC.pivot, 'base_center');
  assert.equal(WORLD_SCALE_SPEC.forwardAxis, '+Z');
  assert.equal(WORLD_SCALE_SPEC.upAxis, '+Y');
  assert.equal(WORLD_SCALE_SPEC.noModernLogos, true);
  assert.equal(WORLD_SCALE_SPEC.noBakedMeshText, true);
});

test('Per-chapter checklist preserves all 47 rooms across exact 7 chapters with 0.5m grid alignment', () => {
  assert.equal(PER_CHAPTER_ROOM_CHECKLIST.length, 47);
  const uniqueIds = new Set(PER_CHAPTER_ROOM_CHECKLIST.map((r) => r.roomId));
  assert.equal(uniqueIds.size, 47);

  const chapters = new Set(PER_CHAPTER_ROOM_CHECKLIST.map((r) => r.chapter));
  assert.deepEqual(
    [...chapters].sort(),
    ['archive', 'harbor', 'police', 'prison', 'sewer', 'town', 'train'],
  );

  for (const r of PER_CHAPTER_ROOM_CHECKLIST) {
    assert.equal(r.doorClearanceM, 2.05);
    assert.equal(r.scopeConflict, null);
    for (const dim of r.gridSnappedDimensionsM) {
      assert.equal(Math.round(dim * 2) / 2, dim, `${r.roomId} dimension ${dim} must align to 0.5m grid`);
    }
    assert.ok(r.shellModules.length >= 4);
    assert.ok(r.assignedDecalIds.length >= 3);
  }
});

test('3D asset manifest enforces chapter_room_asset_variant naming, triangle budgets, LODs, and PBR+UV2', () => {
  const namingRe = /^(prison|sewer|town|police|train|harbor|archive)_[a-z0-9_]+_\d{2}$/;
  const assetNames = new Set(PRODUCTION_ASSET_MANIFEST.map((a) => a.assetName));

  // Verify all 7 canonical prompt naming examples are present
  const requiredExamples = [
    'prison_cell_bunk_bed_01',
    'sewer_valve_wheel_02',
    'town_pharmacy_shelf_03',
    'police_cabinet_file_04',
    'train_container_05',
    'harbor_cargo_net_06',
    'archive_desk_lamp_07',
  ];
  for (const name of requiredExamples) {
    assert.ok(assetNames.has(name), `Expected canonical asset ${name} in manifest`);
  }

  for (const asset of PRODUCTION_ASSET_MANIFEST) {
    assert.match(asset.assetName, namingRe, `Asset ${asset.assetName} violates naming convention`);
    assert.deepEqual(asset.textureSet.slots, ['baseColor', 'normal', 'roughness', 'metallic', 'ao']);
    assert.equal(asset.textureSet.uv2Lightmap, true);
    assert.ok(asset.materialSlots.length >= 1);
    assert.ok(asset.lodLevels.length >= 2);
    assert.ok(asset.orientationNote.includes('0.5m'));
    assert.ok(asset.wearDescription.length >= 10);

    if (asset.category === 'room_shell') {
      assert.ok(asset.triangleCount <= 8000);
      assert.equal(asset.textureSet.resolutionPx, 2048);
    } else if (asset.category === 'hero_clue') {
      assert.ok(asset.triangleCount <= 12000);
      assert.equal(asset.textureSet.resolutionPx, 2048);
    } else if (asset.category === 'prop' && asset.isDebris) {
      assert.ok(asset.triangleCount < 500, `Debris ${asset.assetName} must be <500 tris`);
      assert.equal(asset.textureSet.resolutionPx, 1024);
    } else if (asset.category === 'prop') {
      assert.ok(asset.triangleCount >= 2000 && asset.triangleCount <= 8000);
      assert.equal(asset.textureSet.resolutionPx, 1024);
    }
  }
});

test('36 aged PBR materials, 64 separate-plane decals, and 24 door hardware variants are fully accounted for', () => {
  assert.equal(MATERIAL_PBR_AUDIT.length, 36);
  for (const mat of MATERIAL_PBR_AUDIT) {
    assert.equal(mat.agedCompliant, true, `Material ${mat.id} failed aged roughness calibration`);
    if (!mat.isBrassOrWetMetal) {
      assert.ok(mat.roughness >= 0.72, `Matte aged material ${mat.id} roughness too glossy: ${mat.roughness}`);
    }
  }

  assert.equal(DECAL_PLANE_MANIFEST.length, 64);
  for (const d of DECAL_PLANE_MANIFEST) {
    assert.equal(d.polygonOffset, true);
    assert.equal(d.noBakedText, true);
  }

  const hardwareAssets = PRODUCTION_ASSET_MANIFEST.filter((a) => a.category === 'hardware');
  assert.equal(hardwareAssets.length, 24);
});

test('Audio production spec matches 10 tracks, 12 ambient beds, 52 SFX, and loop/Ogg Vorbis mastering rules', () => {
  assert.equal(MUSIC_TRACK_SPECS.length, 10);
  assert.equal(MUSIC_TRACK_LIST.length, 10);
  assert.deepEqual(
    MUSIC_TRACK_SPECS.map((t) => t.id),
    MUSIC_TRACK_LIST,
  );

  for (const track of MUSIC_TRACK_SPECS) {
    assert.equal(track.sampleRateHz, 44100);
    assert.equal(track.channels, 'stereo');
    assert.equal(track.codec, 'Ogg Vorbis');
    assert.ok(track.bitrateKbps >= 128 && track.bitrateKbps <= 160);
    if (track.loopable) {
      assert.ok(track.seamCrossfadeMs !== null && track.seamCrossfadeMs >= 150 && track.seamCrossfadeMs <= 250);
      assert.ok(track.headFadeInMs !== null && track.headFadeInMs >= 30 && track.headFadeInMs <= 80);
    } else {
      assert.ok(track.id === 'ending_normal' || track.id === 'ending_true');
      assert.ok(track.tailFadeOutSec !== null && track.tailFadeOutSec >= 1.5 && track.tailFadeOutSec <= 2.5);
    }
  }

  assert.equal(AMBIENT_BED_SPECS.length, 12);
  for (const bed of AMBIENT_BED_SPECS) {
    assert.ok(bed.durationSec >= 60 && bed.durationSec <= 90);
    assert.equal(bed.loopable, true);
    assert.ok(AMBIENCE_PRESET_LIST.includes(bed.runtimePresetId));
  }

  assert.equal(SFX_ASSET_SPECS.length, 52);
  const sfxRuntimeIds = new Set(SFX_ASSET_SPECS.map((s) => s.runtimeSfxId));
  assert.equal(sfxRuntimeIds.size, 52);
  for (const sfxId of SOUND_EFFECT_LIST) {
    assert.ok(sfxRuntimeIds.has(sfxId), `Runtime SFX ${sfxId} missing from audio production manifest`);
  }

  assert.equal(AUDIO_PRODUCTION_SPEC.masterFormat.loopCuttingBrief.preserveTempoPitchKey, true);
});

test('Campaign scale continuity (146 clues, 201 items, 437 variants, 106 niches) & JSON bundle export', () => {
  const summary = getProductionManifestSummary();
  assert.equal(summary.totalRooms, 47);
  assert.equal(summary.totalClues, 146);
  assert.equal(summary.clueLayerCounts['顯性'], 26);
  assert.equal(summary.clueLayerCounts['環境'], 59);
  assert.equal(summary.clueLayerCounts['隱藏'], 31);
  assert.equal(summary.clueLayerCounts['敘事'], 30);
  assert.equal(summary.totalItems, 201);
  assert.equal(summary.totalStateVariants, 437);
  assert.equal(summary.totalHiddenNiches, 106);
  assert.equal(summary.totalStaticsPlanned, 1235);
  assert.equal(summary.totalInteractablesPlanned, 424);
  assert.equal(summary.totalInspectPointsPlanned, 632);
  assert.ok(UNRESOLVED_GAPS_AUDIT.length >= 4);

  const bundle = buildExportableProductionBundle();
  const serialized = JSON.stringify(bundle);
  assert.ok(serialized.length > 10000);
});
