import React, { lazy, Suspense, useMemo, useState } from 'react';
import {
  AMBIENT_BED_SPECS,
  AmbientBedCanonicalId,
  AssetDeliverableCategory,
  AUDIO_PRODUCTION_SPEC,
  buildExportableProductionBundle,
  ChapterKey,
  DECAL_PLANE_MANIFEST,
  getProductionManifestSummary,
  MATERIAL_PBR_AUDIT,
  MUSIC_TRACK_SPECS,
  PER_CHAPTER_ROOM_CHECKLIST,
  PRODUCTION_ASSET_MANIFEST,
  ProductionAssetSpec,
  SFX_ASSET_SPECS,
  SfxCategoryKey,
  UNRESOLVED_GAPS_AUDIT,
  WORLD_SCALE_SPEC,
} from '../game/productionManifest';
import type { AmbiencePresetId, MusicTrackId } from '../engine/audio';
import {
  exportDrySfxWav,
  exportMasteredAmbientBedWav,
  exportMasteredMusicTrackWav,
} from '../engine/audioExporter';
import { LevelId, RoomId, SoundEffect } from '../game/types';
import { useI18n } from '../game/i18nContext';
import { computeRovingTabIndex } from '../game/uiFocus';
import { Cube3DIcon, ExportIcon, PlayTriangleIcon } from './Icons';
import { CornerBrackets } from './UiOrnament';

const ModularAssetPreviewModal = lazy(() =>
  import('./ModularAssetPreviewModal').then((m) => ({ default: m.ModularAssetPreviewModal })),
);

interface ProductionSpecPanelProps {
  onJumpRoom: (roomId: RoomId) => void;
  onAuditionMusicTrack?: (trackId: MusicTrackId) => void;
  onAuditionAmbienceBed?: (presetId: AmbiencePresetId) => void;
  onAuditionSfx?: (sfxId: SoundEffect) => void;
}

type SpecSubTab = 'rooms' | 'assets' | 'audio' | 'gaps';

const CHAPTER_LABELS: Record<'all' | ChapterKey, string> = {
  all: '全部 7 章（47 房）',
  prison: 'L1 廢棄監獄',
  sewer: 'L2 地下排水網',
  town: 'L3 廢棄小鎮',
  police: 'L4 警署大樓',
  train: 'L5 貨運列車',
  harbor: 'L6 碼頭倉庫',
  archive: 'HIDDEN 隱藏檔案室',
};

const ASSET_CATEGORY_LABELS: Record<'all' | AssetDeliverableCategory, string> = {
  all: '全部資產',
  room_shell: '房間外殼 (49)',
  structure_kit: '結構套件 (10)',
  prop: '場景道具與碎屑 (20)',
  hero_clue: '六大證物與關鍵物 (8)',
  hardware: '門鎖五金 (24)',
  material: 'PBR 材質庫 (36)',
  decal: '獨立貼花平面 (64)',
};

const SFX_CATEGORY_LABELS: Record<'all' | SfxCategoryKey, string> = {
  all: '全部 52 音效',
  footsteps: '腳步聲',
  doors_barriers: '門與阻隔物',
  locks_hardware: '鎖具與五金',
  metal_structure: '金屬與結構',
  water_weather: '水流與天候',
  transport: '運輸與機電',
  objects: '物件操作',
  ui_feedback: '介面與回饋',
};

export const ProductionSpecPanel: React.FC<ProductionSpecPanelProps> = ({
  onJumpRoom,
  onAuditionMusicTrack,
  onAuditionAmbienceBed,
  onAuditionSfx,
}) => {
  const { t, levelText, roomText, localizeText } = useI18n();
  const [subTab, setSubTab] = useState<SpecSubTab>('rooms');
  const [chapterFilter, setChapterFilter] = useState<'all' | ChapterKey>('all');
  const [assetCategory, setAssetCategory] = useState<'all' | AssetDeliverableCategory>('all');
  const [sfxCategory, setSfxCategory] = useState<'all' | SfxCategoryKey>('all');
  const [activeAuditionId, setActiveAuditionId] = useState<string | null>(null);
  const [exportNotice, setExportNotice] = useState<string | null>(null);
  const [previewAsset, setPreviewAsset] = useState<ProductionAssetSpec | null>(null);
  const [renderingAudioId, setRenderingAudioId] = useState<string | null>(null);

  const chapterKeyToLevelId: Record<ChapterKey, LevelId> = {
    prison: 'L1',
    sewer: 'L2',
    town: 'L3',
    police: 'L4',
    train: 'L5',
    harbor: 'L6',
    archive: 'HIDDEN',
  };

  const getChapterChipLabel = (ck: 'all' | ChapterKey): string => {
    if (ck === 'all') return t('map.overviewBtn');
    const lid = chapterKeyToLevelId[ck];
    return `${lid} ${levelText(lid).cartoucheTitle}`;
  };

  const summary = useMemo(() => getProductionManifestSummary(), []);

  const filteredRooms = useMemo(() => {
    if (chapterFilter === 'all') return PER_CHAPTER_ROOM_CHECKLIST;
    return PER_CHAPTER_ROOM_CHECKLIST.filter((r) => r.chapter === chapterFilter);
  }, [chapterFilter]);

  const filteredAssets = useMemo(() => {
    if (assetCategory === 'material' || assetCategory === 'decal') return [];
    const base =
      assetCategory === 'all'
        ? PRODUCTION_ASSET_MANIFEST
        : PRODUCTION_ASSET_MANIFEST.filter((a) => a.category === assetCategory);
    if (chapterFilter === 'all') return base;
    return base.filter((a) => a.chapter === chapterFilter);
  }, [assetCategory, chapterFilter]);

  const filteredSfx = useMemo(() => {
    if (sfxCategory === 'all') return SFX_ASSET_SPECS;
    return SFX_ASSET_SPECS.filter((s) => s.category === sfxCategory);
  }, [sfxCategory]);

  const handleExportJson = () => {
    try {
      const payload = buildExportableProductionBundle();
      const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'escape-room-campaign-production-manifest.json';
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      setExportNotice('已匯出跨引擎 JSON 製作規格書（47 房・資產・音訊・缺口清單）。');
    } catch {
      setExportNotice('匯出失敗，請檢查瀏覽器下載權限。');
    }
  };

  const handleExportTrackWav = async (trackId: MusicTrackId) => {
    if (renderingAudioId) return;
    setRenderingAudioId(`track:${trackId}`);
    try {
      const res = await exportMasteredMusicTrackWav(trackId);
      setExportNotice(
        `已匯出 44.1 kHz 立體聲母帶 ${res.filename}（${res.durationSec}s，${Math.round(res.bytes / 1024)} KB）。`,
      );
    } catch {
      setExportNotice('配樂母帶離線算繪失敗，請確認瀏覽器支援 OfflineAudioContext。');
    } finally {
      setRenderingAudioId(null);
    }
  };

  const handleExportBedWav = async (bedId: AmbientBedCanonicalId) => {
    if (renderingAudioId) return;
    setRenderingAudioId(`bed:${bedId}`);
    try {
      const res = await exportMasteredAmbientBedWav(bedId);
      setExportNotice(
        `已匯出無縫循環底噪 ${res.filename}（${res.durationSec}s 等功率交叉淡化，${Math.round(res.bytes / 1024)} KB）。`,
      );
    } catch {
      setExportNotice('底噪離線算繪失敗，請重試。');
    } finally {
      setRenderingAudioId(null);
    }
  };

  const handleExportSfxWav = async (sfxId: SoundEffect) => {
    if (renderingAudioId) return;
    setRenderingAudioId(`sfx:${sfxId}`);
    try {
      const res = await exportDrySfxWav(sfxId);
      setExportNotice(
        `已匯出乾聲短音效 ${res.filename}（${res.durationSec}s，${Math.round(res.bytes / 1024)} KB）。`,
      );
    } catch {
      setExportNotice('短音效離線算繪失敗，請重試。');
    } finally {
      setRenderingAudioId(null);
    }
  };

  return (
    <div className="flex flex-col gap-4" data-testid="production-spec-panel" id="spec-subtab-panel">
      {/* Top World-Scale & Data Continuity Strip */}
      <div className="relative p-3.5 sm:p-4 archival-plate flex flex-col gap-3">
        <CornerBrackets size={9} color="#9e7f48" inset={3} />
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <div className="font-display-serif text-sm font-semibold text-[#f1e4c6]">
              {t('prod.heading')}
            </div>
            <p className="text-[11px] text-[#aba69a] mt-0.5 font-mono-tabular">
              1 unit = {WORLD_SCALE_SPEC.unitMeters}m · Eye {WORLD_SCALE_SPEC.playerEyeHeightM}m · Door{' '}
              {WORLD_SCALE_SPEC.doorClearanceM}m · Grid {WORLD_SCALE_SPEC.gridStepM}m · +Z / +Y
            </p>
          </div>
          <button
            type="button"
            data-testid="export-manifest-json-btn"
            onClick={handleExportJson}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[44px] archival-btn-brass text-xs text-[#f8ecd2] cursor-pointer shrink-0"
          >
            <ExportIcon className="w-4 h-4" />
            <span>{t('prod.exportJson')}</span>
          </button>
        </div>

        {/* Scale Parity KPI Strip */}
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 gap-2 text-[11px] font-mono-tabular">
          <div className="px-2.5 py-1.5 archival-well">
            <div className="text-[#969186]">{t('prod.kpiScale')}</div>
            <div className="text-[#eee5d0] font-semibold">{summary.totalRooms} / 7</div>
          </div>
          <div className="px-2.5 py-1.5 archival-well">
            <div className="text-[#969186]">{t('prod.kpiClues')}</div>
            <div className="text-[#eee5d0] font-semibold">
              {summary.totalClues} ({summary.clueLayerCounts['顯性']}/{summary.clueLayerCounts['環境']}/
              {summary.clueLayerCounts['隱藏']}/{summary.clueLayerCounts['敘事']})
            </div>
          </div>
          <div className="px-2.5 py-1.5 archival-well">
            <div className="text-[#969186]">{t('prod.kpiItems')}</div>
            <div className="text-[#eee5d0] font-semibold">
              {summary.totalItems} / {summary.totalStateVariants} / {summary.totalHiddenNiches}
            </div>
          </div>
          <div className="px-2.5 py-1.5 archival-well">
            <div className="text-[#969186]">{t('prod.kpiDensity')}</div>
            <div className="text-[#eee5d0] font-semibold">
              {summary.totalStaticsPlanned} / {summary.totalInteractablesPlanned} / {summary.totalInspectPointsPlanned}
            </div>
          </div>
          <div className="px-2.5 py-1.5 archival-well">
            <div className="text-[#969186]">{t('prod.kpiMaterials')}</div>
            <div className="text-[#eee5d0] font-semibold">
              {summary.materialPbrCount} / {summary.decalPlaneCount} / {summary.hardwareAssetCount}
            </div>
          </div>
          <div className="px-2.5 py-1.5 archival-well">
            <div className="text-[#969186]">{t('prod.kpiAudio')}</div>
            <div className="text-[#eee5d0] font-semibold">
              {summary.musicTrackCount} / {summary.ambientBedCount} / {summary.sfxCount}
            </div>
          </div>
        </div>

        {exportNotice && (
          <div
            data-testid="production-export-notice"
            role="status"
            aria-live="polite"
            className="text-xs text-[#e6c37a] bg-[#211d15] border border-[#6e5a34] px-3 py-1.5"
          >
            {localizeText(exportNotice)}
          </div>
        )}
      </div>

      {/* Sub-navigation Tabs */}
      <div
        role="tablist"
        aria-label={t('prod.heading')}
        className="flex flex-wrap gap-1.5 border-b border-[#323834] pb-2.5"
      >
        {(() => {
          const specTabs = [
            { id: 'rooms' as const, label: t('prod.subRooms') },
            { id: 'assets' as const, label: t('prod.subAssets') },
            { id: 'audio' as const, label: t('prod.subAudio') },
            { id: 'gaps' as const, label: `${t('prod.subGaps')} (${UNRESOLVED_GAPS_AUDIT.length})` },
          ];
          return specTabs.map((tabItem, idx) => {
            const active = subTab === tabItem.id;
            return (
              <button
                key={tabItem.id}
                id={`spec-subtab-btn-${tabItem.id}`}
                type="button"
                role="tab"
                aria-selected={active}
                aria-controls="spec-subtab-panel"
                tabIndex={active ? 0 : -1}
                data-testid={`spec-subtab-${tabItem.id}`}
                onClick={() => setSubTab(tabItem.id)}
                onKeyDown={(e) => {
                  const nextIdx = computeRovingTabIndex(specTabs.length, idx, e.key);
                  if (nextIdx !== null) {
                    e.preventDefault();
                    const next = specTabs[nextIdx];
                    setSubTab(next.id);
                    document.getElementById(`spec-subtab-btn-${next.id}`)?.focus();
                  }
                }}
                className={`min-h-[40px] px-3.5 text-xs cursor-pointer transition-colors ${
                  active
                    ? 'archival-btn-brass text-[#faf1dc] font-medium'
                    : 'archival-btn text-[#b8b3a6]'
                }`}
              >
                {tabItem.label}
              </button>
            );
          });
        })()}
      </div>

      {/* SUBTAB 1: Per-Chapter 47-Room Checklist */}
      {subTab === 'rooms' && (
        <div className="flex flex-col gap-3">
          <div className="flex flex-wrap gap-1.5" role="group" aria-label={t('prod.subRooms')}>
            {(Object.keys(CHAPTER_LABELS) as Array<'all' | ChapterKey>).map((ck) => (
              <button
                key={ck}
                type="button"
                aria-pressed={chapterFilter === ck}
                onClick={() => setChapterFilter(ck)}
                className={`min-h-[36px] px-2.5 text-xs border cursor-pointer transition-colors ${
                  chapterFilter === ck
                    ? 'bg-[#2a3930] border-[#79a686] text-[#edf6ef] font-medium'
                    : 'archival-btn text-[#ada89b]'
                }`}
              >
                {getChapterChipLabel(ck)}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
            {filteredRooms.map((room) => (
              <div
                key={room.roomId}
                className="p-3.5 archival-well flex flex-col gap-1.5"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="flex flex-wrap items-center gap-1.5 text-[11px] text-[#c2b28f] font-mono-tabular">
                      <span>{room.levelId}</span>
                      <span>·</span>
                      <span>{room.roomId}</span>
                      {room.isBranch && (
                        <span className="px-1.5 py-0.5 bg-[#362b1b] border border-[#806538] text-[#e8c682] text-[10px]">
                          支線房
                        </span>
                      )}
                      {room.heroCollectibleId && (
                        <span className="px-1.5 py-0.5 bg-[#3b2f17] border border-[#cfa25a] text-[#f5d790] text-[10px]">
                          含證物
                        </span>
                      )}
                    </div>
                    <div className="font-display-serif text-sm font-semibold text-[#f3ead8] mt-0.5">
                      {roomText(room.roomId).name}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => onJumpRoom(room.roomId)}
                    className="px-2.5 py-1.5 min-h-[36px] archival-btn text-[11px] text-[#e6ede8] cursor-pointer shrink-0"
                  >
                    {t('modal.gotoRoomBtn', { room: roomText(room.roomId).mapLabel })}
                  </button>
                </div>

                <div className="text-[11px] text-[#c2bdb0] font-mono-tabular">
                  0.5m 網格尺寸：{room.gridSnappedDimensionsM[0]}m × {room.gridSnappedDimensionsM[1]}m ×{' '}
                  {room.gridSnappedDimensionsM[2]}m · 門洞淨高 {room.doorClearanceM}m
                </div>
                <div className="text-[11px] text-[#aba69a]">
                  線索 {room.clueCount} · 暗格 {room.hiddenCompartmentCount} · 陳設 {room.staticTargetCount} · 互動{' '}
                  {room.interactableTargetCount} · 檢視 {room.inspectTargetCount}
                </div>
                <div className="text-[11px] text-[#9b968a] font-mono-tabular">
                  配樂：{room.musicTrackId} ｜ 底噪：{room.ambientBedId} ｜ 五金：{room.hardwareVariantId}
                </div>
                <div className="text-[10px] text-[#8d897e] font-mono-tabular truncate">
                  貼花：{room.assignedDecalIds.join(', ')}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* SUBTAB 2: Engine-Agnostic 3D Asset, Material & Decal Manifest */}
      {subTab === 'assets' && (
        <div className="flex flex-col gap-3">
          <div className="flex flex-wrap gap-1.5" role="group" aria-label={t('prod.subAssets')}>
            {(Object.keys(ASSET_CATEGORY_LABELS) as Array<'all' | AssetDeliverableCategory>).map((cat) => (
              <button
                key={cat}
                type="button"
                aria-pressed={assetCategory === cat}
                data-testid={`asset-cat-${cat}`}
                onClick={() => setAssetCategory(cat)}
                className={`min-h-[36px] px-2.5 text-xs cursor-pointer transition-colors ${
                  assetCategory === cat
                    ? 'archival-btn-brass text-[#faf1dc] font-medium'
                    : 'archival-btn text-[#ada89b]'
                }`}
              >
                {ASSET_CATEGORY_LABELS[cat]}
              </button>
            ))}
          </div>

          {assetCategory !== 'material' && assetCategory !== 'decal' && (
            <div className="flex flex-wrap gap-1.5" role="group" aria-label={t('prod.subRooms')}>
              {(Object.keys(CHAPTER_LABELS) as Array<'all' | ChapterKey>).map((ck) => (
                <button
                  key={ck}
                  type="button"
                  aria-pressed={chapterFilter === ck}
                  onClick={() => setChapterFilter(ck)}
                  className={`min-h-[32px] px-2 text-[11px] border cursor-pointer transition-colors ${
                    chapterFilter === ck
                      ? 'bg-[#2a3930] border-[#79a686] text-[#edf6ef]'
                      : 'archival-btn text-[#a7a296]'
                  }`}
                >
                  {getChapterChipLabel(ck)}
                </button>
              ))}
            </div>
          )}

          {assetCategory === 'material' ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
              {MATERIAL_PBR_AUDIT.map((m) => (
                <div key={m.id} className="p-3 bg-[#1b201e] border border-[#353b37] flex flex-col gap-1">
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="font-semibold text-[#f0e8d6]">
                      {m.id} · {m.nameZh}
                    </span>
                    <span className="font-mono-tabular text-[11px] text-[#d9b26a]">
                      R={m.roughness} / M={m.metalness}
                    </span>
                  </div>
                  <div className="text-[11px] text-[#aba69a]">
                    類別：{m.category} · 通道：BaseColor / Normal / Roughness / Metallic / AO（UV2）
                  </div>
                  <p className="text-[11px] text-[#c7c2b4] leading-relaxed">{m.wearNote}</p>
                </div>
              ))}
            </div>
          ) : assetCategory === 'decal' ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
              {DECAL_PLANE_MANIFEST.map((d) => (
                <div key={d.id} className="p-3 bg-[#1b201e] border border-[#353b37] flex flex-col gap-1">
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="font-mono-tabular text-[#e3bc72]">{d.assetName}</span>
                    <span className="text-[11px] text-[#aba69a]">2 tris · 1024px</span>
                  </div>
                  <div className="text-xs font-medium text-[#ece5d5]">
                    {d.id} · {d.nameZh}（{d.kind}）
                  </div>
                  <p className="text-[11px] text-[#b8b3a6]">{d.wearNote}</p>
                </div>
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
              {filteredAssets.map((asset) => (
                <div
                  key={asset.assetName}
                  className="p-3.5 archival-well flex flex-col gap-1.5"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="font-mono-tabular text-xs text-[#e0b86c]">{asset.assetName}</div>
                      <div className="font-display-serif text-sm font-semibold text-[#f3ead8]">
                        {asset.displayNameZh}
                      </div>
                    </div>
                    <span className="font-mono-tabular text-[11px] px-2 py-0.5 bg-[#121614] border border-[#3e4640] text-[#dfd8c8] shrink-0">
                      {asset.triangleCount.toLocaleString()} tris
                    </span>
                  </div>
                  <div className="text-[11px] text-[#aba69a] font-mono-tabular">
                    章節：{asset.chapter} ｜ 類別：{asset.subCategory} ｜ 材質槽：{asset.materialSlots.join(', ')}
                  </div>
                  <div className="text-[11px] text-[#b4afa2] font-mono-tabular">
                    貼圖：{asset.textureSet.resolutionPx}px（5 通道 PBR + UV2）｜ LOD：
                    {asset.lodLevels.map((l) => `${l.level}:${l.maxTriangles}`).join(' / ')}
                  </div>
                  <div className="text-[10px] text-[#989388]">{asset.orientationNote}</div>
                  <p className="text-[11px] text-[#cfc9bc] leading-relaxed">{asset.wearDescription}</p>
                  <div className="pt-2 mt-auto border-t border-[#2c312e] flex items-center justify-between gap-2">
                    <span className="text-[10px] text-[#8f998f] font-mono-tabular">
                      支援 LOD0/1/2 與 UV2 實測
                    </span>
                    <button
                      type="button"
                      data-testid={`preview-asset-${asset.assetName}`}
                      onClick={() => setPreviewAsset(asset)}
                      className="inline-flex items-center gap-1.5 px-2.5 py-1 min-h-[36px] archival-btn-brass text-[11px] text-[#f6ead0] cursor-pointer"
                    >
                      <Cube3DIcon className="w-3.5 h-3.5" />
                      <span>3D 預覽 / GLB</span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* SUBTAB 3: Audio Production Spec (10 Tracks, 12 Ambient Beds, 52 SFX) with Live WebAudio Audition */}
      {subTab === 'audio' && (
        <div className="flex flex-col gap-4">
          <div className="p-3 bg-[#1a1f1d] border border-[#3a423d] text-xs text-[#cfc9bc] flex flex-col gap-1">
            <div className="font-semibold text-[#e5d2a8]">
              編碼與無縫循環規範（{AUDIO_PRODUCTION_SPEC.masterFormat.sampleRateHz / 1000} kHz 立體聲 ·{' '}
              {AUDIO_PRODUCTION_SPEC.masterFormat.musicCodec}{' '}
              {AUDIO_PRODUCTION_SPEC.masterFormat.musicBitrateRangeKbps[0]}–
              {AUDIO_PRODUCTION_SPEC.masterFormat.musicBitrateRangeKbps[1]} kbps）
            </div>
            <p className="text-[11px] text-[#b6b1a4]">
              {AUDIO_PRODUCTION_SPEC.masterFormat.toneConstraints} 循環曲採 A–B 等功率交叉淡化 150–250ms＋前端淡入
              30–80ms；雙結局曲為非循環並套用 1.5–2.5 秒尾段淡出，裁切期間不變速不變調。
            </p>
          </div>

          {/* 10 Music Tracks */}
          <div>
            <h3 className="text-xs font-semibold text-[#e6d7b7] mb-2">
              配樂曲目（10 首：標題 1 + 章節 7 + 雙結局 2）
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
              {MUSIC_TRACK_SPECS.map((track) => {
                const isAuditioning = activeAuditionId === `track:${track.id}`;
                return (
                  <div
                    key={track.id}
                    className={`p-3 border flex flex-col gap-1.5 ${
                      isAuditioning ? 'bg-[#282319] border-[#cfa25a]' : 'bg-[#1b201e] border-[#353b37]'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="font-mono-tabular text-[11px] text-[#d9b26a]">
                          {track.id} · {track.keySignature} · {track.loopable ? '無縫循環' : '非循環淡出'}
                        </div>
                        <div className="text-xs font-semibold text-[#f0e8d6] mt-0.5">{track.titleZh}</div>
                      </div>
                      <div className="flex items-center gap-1.5 shrink-0">
                        {onAuditionMusicTrack && (
                          <button
                            type="button"
                            data-testid={`audition-track-${track.id}`}
                            aria-pressed={isAuditioning}
                            onClick={() => {
                              setActiveAuditionId(`track:${track.id}`);
                              onAuditionMusicTrack(track.id);
                            }}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 min-h-[36px] bg-[#362c1e] hover:bg-[#493b27] border border-[#9c7b45] text-[11px] text-[#f4e7cb] cursor-pointer"
                          >
                            <PlayTriangleIcon className="w-3.5 h-3.5" />
                            <span>試聽</span>
                          </button>
                        )}
                        <button
                          type="button"
                          data-testid={`export-track-wav-${track.id}`}
                          disabled={renderingAudioId !== null}
                          onClick={() => handleExportTrackWav(track.id)}
                          className="px-2.5 py-1.5 min-h-[36px] bg-[#222825] hover:bg-[#2f3833] border border-[#4f5953] text-[11px] text-[#dfd9ca] cursor-pointer disabled:opacity-50"
                        >
                          {renderingAudioId === `track:${track.id}` ? '算繪中…' : '匯出 WAV'}
                        </button>
                      </div>
                    </div>
                    <p className="text-[11px] text-[#cac4b6] leading-relaxed">{track.instrumentationNotes}</p>
                    <div className="text-[10px] text-[#9b968a] font-mono-tabular">
                      {track.codec} {track.bitrateKbps}kbps · {track.loopSeamNote}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* 12 Ambient Beds */}
          <div>
            <h3 className="text-xs font-semibold text-[#e6d7b7] mb-2">
              環境底噪層（12 組 · 各 60–90 秒無旋律無縫循環）
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
              {AMBIENT_BED_SPECS.map((bed) => {
                const isAuditioning = activeAuditionId === `bed:${bed.id}`;
                return (
                  <div
                    key={bed.id}
                    className={`p-2.5 border flex flex-col gap-1 ${
                      isAuditioning ? 'bg-[#202a24] border-[#7aa384]' : 'bg-[#1a1e1c] border-[#333935]'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="font-mono-tabular text-[10px] text-[#9ec4a7]">
                          {bed.id} · {bed.durationSec}s
                        </div>
                        <div className="text-xs font-medium text-[#eee6d4]">{bed.titleZh}</div>
                      </div>
                      <div className="flex items-center gap-1 shrink-0">
                        {onAuditionAmbienceBed && (
                          <button
                            type="button"
                            data-testid={`audition-bed-${bed.id}`}
                            aria-pressed={isAuditioning}
                            onClick={() => {
                              setActiveAuditionId(`bed:${bed.id}`);
                              onAuditionAmbienceBed(bed.runtimePresetId);
                            }}
                            className="px-2 py-1 min-h-[34px] bg-[#243129] hover:bg-[#304237] border border-[#567360] text-[11px] text-[#e0ede4] cursor-pointer"
                          >
                            試聽
                          </button>
                        )}
                        <button
                          type="button"
                          data-testid={`export-bed-wav-${bed.id}`}
                          disabled={renderingAudioId !== null}
                          onClick={() => handleExportBedWav(bed.id)}
                          className="px-2 py-1 min-h-[34px] bg-[#202522] hover:bg-[#2d3530] border border-[#49524c] text-[11px] text-[#d6d0c2] cursor-pointer disabled:opacity-50"
                        >
                          {renderingAudioId === `bed:${bed.id}` ? '…' : 'WAV'}
                        </button>
                      </div>
                    </div>
                    <p className="text-[11px] text-[#b4afa2]">{bed.description}</p>
                  </div>
                );
              })}
            </div>
          </div>

          {/* 52 Short Interaction SFX */}
          <div>
            <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
              <h3 className="text-xs font-semibold text-[#e6d7b7]">
                互動短音效（52 組 · 乾聲附微弱空間尾音）
              </h3>
              <div className="flex flex-wrap gap-1">
                {(Object.keys(SFX_CATEGORY_LABELS) as Array<'all' | SfxCategoryKey>).map((ck) => (
                  <button
                    key={ck}
                    type="button"
                    aria-pressed={sfxCategory === ck}
                    onClick={() => setSfxCategory(ck)}
                    className={`min-h-[32px] px-2 text-[11px] border cursor-pointer ${
                      sfxCategory === ck
                        ? 'bg-[#4b3a24] border-[#cfa25a] text-[#f5ebd6]'
                        : 'bg-[#171b19] border-[#323834] text-[#a7a296] hover:bg-[#222825]'
                    }`}
                  >
                    {SFX_CATEGORY_LABELS[ck]}
                  </button>
                ))}
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
              {filteredSfx.map((sfx) => (
                <div
                  key={sfx.runtimeSfxId}
                  className="px-2.5 py-2 bg-[#1a1e1c] border border-[#323834] flex items-center justify-between gap-2"
                >
                  <div className="min-w-0">
                    <div className="font-mono-tabular text-[10px] text-[#b8aa8c] truncate">
                      #{String(sfx.index).padStart(2, '0')} {sfx.runtimeSfxId} · {sfx.durationMs}ms
                    </div>
                    <div className="text-xs text-[#ece5d5] truncate">{sfx.titleZh}</div>
                    <div className="text-[10px] text-[#8f8a7f] truncate">
                      {sfx.categoryZh} · {sfx.tailNote}
                    </div>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    {onAuditionSfx && (
                      <button
                        type="button"
                        aria-pressed={activeAuditionId === `sfx:${sfx.runtimeSfxId}`}
                        onClick={() => {
                          setActiveAuditionId(`sfx:${sfx.runtimeSfxId}`);
                          onAuditionSfx(sfx.runtimeSfxId);
                        }}
                        className="px-2 py-1 min-h-[34px] bg-[#272c29] hover:bg-[#353d38] border border-[#4f5752] text-[11px] text-[#e5dfd0] cursor-pointer"
                      >
                        播放
                      </button>
                    )}
                    <button
                      type="button"
                      data-testid={`export-sfx-wav-${sfx.runtimeSfxId}`}
                      disabled={renderingAudioId !== null}
                      onClick={() => handleExportSfxWav(sfx.runtimeSfxId)}
                      className="px-2 py-1 min-h-[34px] bg-[#1f2421] hover:bg-[#2c332f] border border-[#454d48] text-[11px] text-[#cfc9bc] cursor-pointer disabled:opacity-50"
                    >
                      {renderingAudioId === `sfx:${sfx.runtimeSfxId}` ? '…' : 'WAV'}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* SUBTAB 4: Explicit Unresolved Gaps & Scope Alignment Register */}
      {subTab === 'gaps' && (
        <div className="flex flex-col gap-2.5">
          {UNRESOLVED_GAPS_AUDIT.map((gap) => (
            <div
              key={gap.id}
              className="p-3.5 bg-[#1c201e] border border-[#3a403c] flex flex-col gap-1.5"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="text-[10px] px-1.5 py-0.5 bg-[#292d2a] border border-[#4c534e] text-[#d5d0c4]">
                    {gap.area}
                  </span>
                  <span className="text-xs font-semibold text-[#f0e8d6]">{gap.titleZh}</span>
                </div>
                <span
                  className={`text-[10px] px-2 py-0.5 border font-medium ${
                    gap.severity === '待外部製作'
                      ? 'bg-[#3b2c1a] border-[#a88246] text-[#f3d497]'
                      : gap.severity === '已於原型緩解'
                        ? 'bg-[#1f3026] border-[#5f8d6e] text-[#c8e8d2]'
                        : 'bg-[#232b30] border-[#5d7b8c] text-[#cbe0ed]'
                  }`}
                >
                  {gap.severity}
                </span>
              </div>
              <p className="text-xs text-[#cfc9bc] leading-relaxed">{gap.detailZh}</p>
              <div className="text-[11px] text-[#c4b18a] pt-1 border-t border-[#2d322f]">
                後續移交動作：{gap.handoffActionZh}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Lazy-Loaded Interactive 3D Asset & LOD0/1/2 + GLB Export Modal */}
      {previewAsset && (
        <Suspense
          fallback={
            <div className="fixed inset-0 z-50 bg-black/75 flex items-center justify-center text-xs text-[#e5decb]">
              正在初始化 3D 資產檢視器……
            </div>
          }
        >
          <ModularAssetPreviewModal asset={previewAsset} onClose={() => setPreviewAsset(null)} />
        </Suspense>
      )}
    </div>
  );
};
