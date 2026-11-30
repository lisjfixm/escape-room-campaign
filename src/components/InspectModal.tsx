import React, { Suspense, useEffect, useState } from 'react';
import { ActiveModal, GameState, RoomId } from '../game/types';
import { CLUE_META } from '../game/catalog';
import {
  ALL_CAMPAIGN_CLUES,
  CAMPAIGN_ROOMS,
  COLLECTIBLE_ORDER,
  COLLECTIBLES_META,
  getLevelMeta,
} from '../game/campaignData';
import { ALL_V7_AMBIENT_ITEMS, ALL_V7_CLUES } from '../game/v7Reinforcement';
import { RelicIconSvg } from './Icons';

const VintageCampaignMap = React.lazy(() =>
  import('./VintageCampaignMap').then((m) => ({ default: m.VintageCampaignMap })),
);

interface InspectModalProps {
  modal: ActiveModal;
  state: GameState;
  onClose: () => void;
  onSubmitCode: (target: 'key_locker' | 'gate_keypad', code: string) => void;
  onSubmitCampaignCode: (roomId: RoomId, code: string) => void;
  onJumpRoom: (roomId: RoomId) => void;
}

export const InspectModal: React.FC<InspectModalProps> = ({
  modal,
  state,
  onClose,
  onSubmitCode,
  onSubmitCampaignCode,
  onJumpRoom,
}) => {
  const [digits, setDigits] = useState('');
  const [activeTab, setActiveTab] = useState<'map' | 'clues' | 'collectibles'>('map');
  const [clueLayerFilter, setClueLayerFilter] = useState<'全部' | '顯性' | '環境' | '隱藏' | '敘事'>('全部');

  useEffect(() => {
    if (modal?.type === 'notebook' && modal.tab) {
      setActiveTab(modal.tab);
    }
    if (modal?.type === 'keypad' || modal?.type === 'campaign_keypad') {
      setDigits('');
    }
  }, [modal]);

  if (!modal) return null;

  // --- 1. L1 Clue Inspection Dialog ---
  if (modal.type === 'clue') {
    const clue = CLUE_META[modal.clueId];
    return (
      <div
        className="fixed inset-0 z-40 flex items-center justify-center bg-black/78 p-4"
        role="dialog"
        aria-modal="true"
        aria-label={clue.title}
      >
        <div className="w-full max-w-lg max-h-[88dvh] overflow-y-auto prison-scroll bg-[#1d1c18] border border-[#6b604a] text-[#e6dfd0] p-4 sm:p-6 shadow-2xl">
          <div className="flex items-start justify-between gap-3 sm:gap-4 border-b border-[#3f3a2f] pb-3">
            <div>
              <div className="flex items-center gap-2 text-xs text-[#b5a98d]">
                <span className="text-[#cfa25a] border border-[#5f4f32] px-1.5 py-0.5 text-[10px]">
                  {clue.layer}
                </span>
                <span>{clue.source}</span>
              </div>
              <h2 className="font-display-serif text-lg sm:text-xl font-bold text-[#f0e9d8] mt-1">
                {clue.title}
              </h2>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="px-3 py-2 min-h-[44px] bg-[#2a2923] hover:bg-[#3a3830] border border-[#544d3e] text-xs text-[#d6cfc0] cursor-pointer shrink-0"
            >
              關閉 <span className="hidden sm:inline">[Esc]</span>
            </button>
          </div>

          <div className="mt-4 bg-[#c9be9e] text-[#262119] p-4 sm:p-5 border border-[#7c7054] leading-relaxed text-sm">
            <p>{clue.body}</p>
            {clue.highlight && (
              <div className="mt-4 pt-3 border-t border-[#8a7d5e] font-semibold text-[#5c261a]">
                {clue.highlight}
              </div>
            )}
          </div>

          <div className="mt-5 flex justify-end">
            <button
              type="button"
              onClick={onClose}
              className="w-full sm:w-auto px-5 py-2.5 min-h-[44px] bg-[#7a452b] hover:bg-[#915436] text-[#f5efe4] border border-[#b57b59] text-sm cursor-pointer"
            >
              收起並記於筆記
            </button>
          </div>
        </div>
      </div>
    );
  }

  // --- 2. Campaign & V7 Reinforced Clue Inspection Dialog (All 47 rooms) ---
  if (modal.type === 'campaign_clue') {
    const clue = ALL_V7_CLUES[modal.clueId] || ALL_CAMPAIGN_CLUES[modal.clueId];
    if (!clue) return null;
    const room = CAMPAIGN_ROOMS[clue.roomId];
    const lvl = getLevelMeta(room.levelId);
    return (
      <div
        className="fixed inset-0 z-40 flex items-center justify-center bg-black/78 p-4"
        role="dialog"
        aria-modal="true"
        aria-label={clue.title}
      >
        <div className="w-full max-w-lg max-h-[88dvh] overflow-y-auto prison-scroll bg-[#1d1c18] border border-[#6b604a] text-[#e6dfd0] p-4 sm:p-6 shadow-2xl">
          <div className="flex items-start justify-between gap-3 sm:gap-4 border-b border-[#3f3a2f] pb-3">
            <div>
              <div className="flex flex-wrap items-center gap-2 text-xs text-[#b5a98d]">
                <span className="text-[#e0b86c] border border-[#6c5936] px-1.5 py-0.5 text-[10px]">
                  {clue.layer}線索
                </span>
                <span>{lvl.shortName}・{room.name}</span>
                <span aria-hidden="true">·</span>
                <span>{clue.source}</span>
              </div>
              <h2 className="font-display-serif text-lg sm:text-xl font-bold text-[#f0e9d8] mt-1">
                {clue.title}
              </h2>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="px-3 py-2 min-h-[44px] bg-[#2a2923] hover:bg-[#3a3830] border border-[#544d3e] text-xs text-[#d6cfc0] cursor-pointer shrink-0"
            >
              關閉 <span className="hidden sm:inline">[Esc]</span>
            </button>
          </div>

          <div className="mt-4 bg-[#c9be9e] text-[#262119] p-4 sm:p-5 border border-[#7c7054] leading-relaxed text-sm">
            <p>{clue.body}</p>
            {clue.highlight && (
              <div className="mt-4 pt-3 border-t border-[#8a7d5e] font-semibold text-[#5c261a]">
                {clue.highlight}
              </div>
            )}
          </div>

          <div className="mt-5 flex justify-end">
            <button
              type="button"
              onClick={onClose}
              className="w-full sm:w-auto px-5 py-2.5 min-h-[44px] bg-[#7a452b] hover:bg-[#915436] text-[#f5efe4] border border-[#b57b59] text-sm cursor-pointer"
            >
              收起並記於筆記
            </button>
          </div>
        </div>
      </div>
    );
  }

  // --- 3. 4-Digit Keypad Dialog (L1 & Campaign Keypads) ---
  if (modal.type === 'keypad' || modal.type === 'campaign_keypad') {
    const isCampaign = modal.type === 'campaign_keypad';
    const title = isCampaign
      ? modal.title
      : modal.target === 'gate_keypad'
        ? '大門氧化黃銅密碼盤'
        : '警衛值班室鑰匙櫃密碼鎖';
    const hint = isCampaign
      ? modal.hint
      : modal.target === 'gate_keypad'
        ? '對照大門警衛亭登記簿與牢房南牆刻痕（△ □ ○）推算四位數密碼。'
        : '結合走廊樓梯門觀察孔前兩碼與值班室檔案抽屜後兩碼。';

    const pressKey = (k: string) => {
      if (k === 'CLR') {
        setDigits('');
      } else if (k === 'DEL') {
        setDigits((d) => d.slice(0, -1));
      } else if (digits.length < 4) {
        setDigits((d) => d + k);
      }
    };

    const handleConfirm = () => {
      if (isCampaign) {
        onSubmitCampaignCode(modal.roomId, digits);
      } else {
        onSubmitCode(modal.target, digits);
      }
      setDigits('');
    };

    return (
      <div
        className="fixed inset-0 z-40 flex items-center justify-center bg-black/80 p-4"
        role="dialog"
        aria-modal="true"
        aria-label={title}
      >
        <div className="w-full max-w-sm max-h-[88dvh] overflow-y-auto prison-scroll bg-[#191b19] border border-[#6e5e41] p-4 sm:p-6 text-[#e8e2d4] shadow-2xl">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h2 className="font-display-serif text-base sm:text-lg font-bold">{title}</h2>
              <p className="text-xs text-[#b5afa0] mt-1 leading-relaxed">{hint}</p>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="px-3 py-2 min-h-[44px] bg-[#282b29] hover:bg-[#353a37] border border-[#4a4f4b] text-xs cursor-pointer shrink-0"
            >
              關閉
            </button>
          </div>

          <div className="mt-4 bg-[#0d100e] border border-[#474b47] px-4 py-3 flex items-center justify-between">
            <span className="text-xs text-[#9aa19c]">輸入四碼</span>
            <span className="font-mono-tabular text-2xl tracking-[0.4em] text-[#c8e3c5]">
              {digits.padEnd(4, '_')}
            </span>
          </div>

          <div className="mt-4 grid grid-cols-3 gap-2">
            {['1', '2', '3', '4', '5', '6', '7', '8', '9', 'CLR', '0', 'DEL'].map((k) => (
              <button
                key={k}
                type="button"
                onClick={() => pressKey(k)}
                className="h-12 min-h-[48px] bg-[#363125] hover:bg-[#4c4432] active:bg-[#29251c] border border-[#7d6c47] font-mono-tabular text-base font-semibold text-[#ede2c4] cursor-pointer transition-colors"
              >
                {k === 'CLR' ? '清除' : k === 'DEL' ? '退格' : k}
              </button>
            ))}
          </div>

          <div className="mt-4 flex gap-2">
            <button
              type="button"
              onClick={handleConfirm}
              disabled={digits.length !== 4}
              className={`flex-1 py-3 min-h-[46px] text-sm font-medium border transition-colors ${
                digits.length === 4
                  ? 'bg-[#6e4c26] hover:bg-[#875e30] border-[#c49d56] text-[#faf2df] cursor-pointer'
                  : 'bg-[#222523] border-[#383c39] text-[#7c817d] cursor-not-allowed'
              }`}
            >
              確認解鎖
            </button>
          </div>
        </div>
      </div>
    );
  }

  // --- 4. Campaign Map, Clue Notebook & Collectibles Dialog ---
  const totalCluesCount = Object.keys(CLUE_META).length + Object.keys(ALL_V7_CLUES).length;
  const foundCluesCount = state.discoveredClues.length + state.campaignClues.length;
  const collectedAmbientIds = state.ambientItems ?? [];
  const openedNicheCount = state.openedNiches?.length ?? 0;

  const filteredL1Clues = state.discoveredClues.filter((cid) => {
    const c = CLUE_META[cid];
    return c && (clueLayerFilter === '全部' || c.layer === clueLayerFilter);
  });
  const filteredCampaignClues = state.campaignClues.filter((cid) => {
    const c = ALL_V7_CLUES[cid] || ALL_CAMPAIGN_CLUES[cid];
    return c && (clueLayerFilter === '全部' || c.layer === clueLayerFilter);
  });

  return (
    <div
      className="fixed inset-0 z-40 flex items-center justify-center bg-black/82 p-3 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label="戰役地圖、線索筆記與隱藏收集品"
    >
      <div
        className={`w-full max-h-[92dvh] flex flex-col bg-[#151816] border border-[#4e534d] text-[#e5e0d4] shadow-2xl transition-[max-width] duration-150 ${
          activeTab === 'map' ? 'max-w-6xl' : 'max-w-4xl'
        }`}
      >
        {/* Header */}
        <div className="flex items-center justify-between gap-3 px-4 sm:px-6 py-3.5 border-b border-[#333834]">
          <div>
            <h2 className="font-display-serif text-base sm:text-lg font-bold">
              七章四十七房戰役檔案與區域全圖
            </h2>
            <p className="text-xs text-[#aba69a] mt-0.5 font-mono-tabular">
              已探索 {state.visitedRooms.length} / 47 房 · 線索 {foundCluesCount} / {totalCluesCount} · 暗格 {openedNicheCount} · 隱藏收集品 {state.collectibles.length} / 6
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="px-3.5 py-2 min-h-[44px] bg-[#252a27] hover:bg-[#323835] border border-[#494f4b] text-xs cursor-pointer shrink-0"
          >
            關閉 <span className="hidden sm:inline">[Esc]</span>
          </button>
        </div>

        {/* 3 Navigation Tabs */}
        <div className="flex border-b border-[#303531] bg-[#111412] px-4 sm:px-6 gap-1 overflow-x-auto no-scrollbar">
          {[
            { id: 'map' as const, label: '戰役地圖（7章・47房）' },
            { id: 'clues' as const, label: `線索筆記（${foundCluesCount}）` },
            { id: 'collectibles' as const, label: `隱藏收集品（${state.collectibles.length}/6）` },
          ].map((tab) => {
            const selected = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`px-3 sm:px-4 min-h-[44px] text-xs sm:text-sm border-b-2 transition-colors cursor-pointer whitespace-nowrap ${
                  selected
                    ? 'border-[#cfa25a] text-[#f5ebd6] font-medium'
                    : 'border-transparent text-[#a39f94] hover:text-[#dfd9ca]'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Tab Body */}
        <div className="p-3.5 sm:p-5 overflow-y-auto prison-scroll flex flex-col gap-4">
          {activeTab === 'map' && (
            <Suspense
              fallback={
                <div className="p-10 text-center text-xs text-[#b5afa0] bg-[#191d1b] border border-[#323834]">
                  正在展開復古檔案全圖……
                </div>
              }
            >
              <VintageCampaignMap
                state={state}
                onJumpRoom={(rId) => {
                  onJumpRoom(rId);
                  onClose();
                }}
              />
            </Suspense>
          )}

          {activeTab === 'clues' && (
            <div className="flex flex-col gap-3">
              {/* 4-Layer Clue Filter */}
              <div className="flex flex-wrap items-center gap-1.5">
                {(['全部', '顯性', '環境', '隱藏', '敘事'] as const).map((layer) => {
                  const active = clueLayerFilter === layer;
                  return (
                    <button
                      key={layer}
                      type="button"
                      onClick={() => setClueLayerFilter(layer)}
                      className={`min-h-[36px] px-3 text-xs border cursor-pointer transition-colors ${
                        active
                          ? 'bg-[#4f3d28] border-[#cfa25a] text-[#f5ebd6]'
                          : 'bg-[#1b201e] border-[#383e3a] text-[#b4afa2] hover:bg-[#242b28]'
                      }`}
                    >
                      {layer === '全部' ? '全部線索' : `${layer}層`}
                    </button>
                  );
                })}
              </div>

              {foundCluesCount === 0 ? (
                <div className="p-6 bg-[#1c201e] border border-[#323734] text-xs text-[#a5a094]">
                  尚未收錄任何現場線索。探索場景中的紙條、刻痕、牆面暗格、登記簿或檔案即可自動記錄於此。
                </div>
              ) : (
                <>
                  {filteredL1Clues.map((cid) => {
                    const clue = CLUE_META[cid];
                    return (
                      <div
                        key={cid}
                        className="p-4 bg-[#1e211e] border border-[#3c413c] flex flex-col gap-1.5"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#b5afa0]">
                          <div className="flex items-center gap-2">
                            <span className="text-[10px] text-[#e0b86c] border border-[#615032] px-1.5 py-0.5">
                              {clue.layer}
                            </span>
                            <span className="font-semibold text-[#eee5d0]">{clue.title}</span>
                          </div>
                          <span>第一關 · {clue.source}</span>
                        </div>
                        <p className="text-xs text-[#d0cbc0] leading-relaxed">{clue.body}</p>
                        {clue.highlight && (
                          <div className="text-xs text-[#e0b56c] mt-1">{clue.highlight}</div>
                        )}
                      </div>
                    );
                  })}

                  {filteredCampaignClues.map((cid) => {
                    const clue = ALL_V7_CLUES[cid] || ALL_CAMPAIGN_CLUES[cid];
                    if (!clue) return null;
                    const room = CAMPAIGN_ROOMS[clue.roomId];
                    const lvl = getLevelMeta(room.levelId);
                    return (
                      <div
                        key={cid}
                        className="p-4 bg-[#1d2220] border border-[#3e4641] flex flex-col gap-1.5"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#b5afa0]">
                          <div className="flex items-center gap-2">
                            <span className="text-[10px] text-[#e0b86c] border border-[#615032] px-1.5 py-0.5">
                              {clue.layer}
                            </span>
                            <span className="font-semibold text-[#eee5d0]">{clue.title}</span>
                          </div>
                          <span>
                            {lvl.shortName}・{room.name} · {clue.source}
                          </span>
                        </div>
                        <p className="text-xs text-[#d0cbc0] leading-relaxed">{clue.body}</p>
                        {clue.highlight && (
                          <div className="text-xs text-[#e0b56c] mt-1">{clue.highlight}</div>
                        )}
                      </div>
                    );
                  })}
                </>
              )}

              {/* Collected Ambient Environment Pickups Log */}
              {collectedAmbientIds.length > 0 && (
                <div className="mt-2 pt-3 border-t border-[#323834]">
                  <h3 className="text-xs font-semibold text-[#d6be8c] tracking-wider mb-2">
                    現場拾獲陳設小物（{collectedAmbientIds.length} 件）
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {collectedAmbientIds.map((aid) => {
                      const item = ALL_V7_AMBIENT_ITEMS[aid];
                      if (!item) return null;
                      const room = CAMPAIGN_ROOMS[item.roomId];
                      return (
                        <div
                          key={aid}
                          className="p-2.5 bg-[#191e1c] border border-[#343b37] text-xs"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-medium text-[#e6dfd0]">{item.name}</span>
                            <span className="text-[10px] text-[#9e9a8f]">{room?.name}</span>
                          </div>
                          <p className="text-[11px] text-[#b4afa2] mt-1">{item.description}</p>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          )}

          {activeTab === 'collectibles' && (
            <div className="flex flex-col gap-4">
              <div className="flex flex-wrap items-center justify-between gap-3 p-3.5 bg-[#1b1913] border border-[#5e4f31]">
                <div className="text-xs text-[#ddd4be] leading-relaxed">
                  六枚關鍵證物分別隱藏於第一關至第六關的支線與密室。集齊後可前往
                  <strong className="text-[#ebc574] mx-1">隱藏檔案室</strong>
                  安放於六座黃銅展台，解鎖 1984 封鎖事件的【真結局】。
                </div>
                <button
                  type="button"
                  onClick={() => {
                    onJumpRoom('room_99_archive');
                    onClose();
                  }}
                  className="px-3.5 min-h-[44px] bg-[#5e4522] hover:bg-[#75572b] border border-[#c79d52] text-xs text-[#faf0d9] cursor-pointer shrink-0"
                >
                  前往隱藏檔案室
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {COLLECTIBLE_ORDER.map((cid) => {
                  const meta = COLLECTIBLES_META[cid];
                  const owned = state.collectibles.includes(cid);
                  const placed = state.placedCollectibles.includes(cid);
                  const originRoom = CAMPAIGN_ROOMS[meta.roomId];
                  const lvl = getLevelMeta(meta.levelId);

                  return (
                    <div
                      key={cid}
                      className={`p-4 border flex flex-col gap-2 ${
                        placed
                          ? 'bg-[#201f17] border-[#b89448]'
                          : owned
                            ? 'bg-[#1d221f] border-[#69756d]'
                            : 'bg-[#141715] border-[#2c312e]'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-center gap-2.5">
                          <div className="w-10 h-10 flex items-center justify-center bg-[#121513] border border-[#4a4332] shrink-0">
                            <RelicIconSvg shape={meta.relicShape} className="w-6 h-6" />
                          </div>
                          <div>
                            <div className="text-[11px] font-mono-tabular text-[#c9a96d]">
                              證物 #0{meta.index} · {lvl.shortName}
                            </div>
                            <h3 className="font-display-serif text-sm font-bold text-[#efe8d8]">
                              {owned ? meta.name : '尚未尋獲的封存證物'}
                            </h3>
                          </div>
                        </div>
                        <span
                          className={`text-[10px] px-1.5 py-0.5 border shrink-0 ${
                            placed
                              ? 'text-[#f0cf81] border-[#a8863d]'
                              : owned
                                ? 'text-[#a3d9a8] border-[#49754d]'
                                : 'text-[#9a968b] border-[#3f4541]'
                          }`}
                        >
                          {placed ? '已歸位展台' : owned ? '已取得' : '未尋獲'}
                        </span>
                      </div>

                      <div className="text-xs text-[#c2bcb0] leading-relaxed">
                        {owned
                          ? meta.description
                          : `藏匿位置：${lvl.name} — ${originRoom.name}（${originRoom.role}）。`}
                      </div>

                      {owned && (
                        <div className="mt-1 pt-2 border-t border-[#323834] text-xs text-[#dfc38a] leading-relaxed">
                          {meta.loreText}
                        </div>
                      )}

                      {!owned && (
                        <div className="mt-1 flex justify-end">
                          <button
                            type="button"
                            onClick={() => {
                              onJumpRoom(meta.roomId);
                              onClose();
                            }}
                            className="px-3 min-h-[38px] bg-[#222825] hover:bg-[#2d3531] border border-[#444d48] text-[11px] text-[#d6d1c4] cursor-pointer"
                          >
                            前往 {originRoom.name}
                          </button>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
