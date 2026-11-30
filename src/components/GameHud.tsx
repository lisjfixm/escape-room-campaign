import React, { useState } from 'react';
import { GameState, ItemId, RoomId } from '../game/types';
import { ITEM_META } from '../game/catalog';
import {
  CAMPAIGN_ITEMS_META,
  CAMPAIGN_ROOMS,
  getLevelMeta,
} from '../game/campaignData';
import { getCurrentObjective } from '../game/gameState';
import { EngineHoverInfo } from '../engine/PrisonEngine';
import {
  CampaignItemIconSvg,
  ChevronIcon,
  FlashlightIcon,
  ItemIconSvg,
  JournalIcon,
  MapIcon,
  PauseIcon,
  SoundIcon,
} from './Icons';
import { MobileControls, useIsMobileControlMode } from './MobileControls';

interface GameHudProps {
  state: GameState;
  hoverTarget: EngineHoverInfo | null;
  muted: boolean;
  dangerInfo: { inDanger: boolean; label: string; ratio: number };
  dockCollapsed: boolean;
  onToggleDock: () => void;
  onToggleMute: () => void;
  onToggleFlashlight: () => void;
  onOpenNotebook: (tab?: 'map' | 'clues' | 'collectibles') => void;
  onPause: () => void;
  onSelectItem: (itemId: ItemId | null) => void;
  onSelectCampaignItem: (itemId: string | null) => void;
  onCombineItems: (a: ItemId, b: ItemId) => void;
  onJumpRoom: (roomId: RoomId) => void;
  onLeaveCloset: () => void;
  onVirtualMove: (forward: number, strafe: number) => void;
  onInteractCenter: () => void;
  onInspectCenter: () => void;
  isInspecting: boolean;
}

export const GameHud: React.FC<GameHudProps> = ({
  state,
  hoverTarget,
  muted,
  dangerInfo,
  dockCollapsed,
  onToggleDock,
  onToggleMute,
  onToggleFlashlight,
  onOpenNotebook,
  onPause,
  onSelectItem,
  onSelectCampaignItem,
  onCombineItems,
  onJumpRoom,
  onLeaveCloset,
  onVirtualMove,
  onInteractCenter,
  onInspectCenter,
  isInspecting,
}) => {
  const [combineMode, setCombineMode] = useState(false);
  const isMobileMode = useIsMobileControlMode();
  const roomSpec = CAMPAIGN_ROOMS[state.currentRoom];
  const levelMeta = getLevelMeta(roomSpec.levelId);
  const objective = getCurrentObjective(state);
  const hasFlashlight = state.inventory.includes('flashlight');
  const totalCluesFound = state.discoveredClues.length + state.campaignClues.length;
  const totalItems = state.inventory.length + state.campaignItems.length;

  if (isInspecting) return null;

  const formatTime = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = Math.floor(sec % 60);
    return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  const handleInventoryClick = (itemId: ItemId) => {
    if (combineMode && state.selectedItem && state.selectedItem !== itemId) {
      onCombineItems(state.selectedItem, itemId);
      setCombineMode(false);
      return;
    }
    if (state.selectedItem === itemId) {
      onSelectItem(null);
      setCombineMode(false);
    } else {
      onSelectCampaignItem(null);
      onSelectItem(itemId);
    }
  };

  const handleCampaignItemClick = (itemId: string) => {
    setCombineMode(false);
    onSelectItem(null);
    onSelectCampaignItem(state.selectedCampaignItem === itemId ? null : itemId);
  };

  const selectedDescription = state.selectedItem
    ? {
        name: ITEM_META[state.selectedItem].name,
        description: ITEM_META[state.selectedItem].description,
      }
    : state.selectedCampaignItem && CAMPAIGN_ITEMS_META[state.selectedCampaignItem]
      ? {
          name: CAMPAIGN_ITEMS_META[state.selectedCampaignItem].name,
          description: CAMPAIGN_ITEMS_META[state.selectedCampaignItem].description,
        }
      : null;

  return (
    <div className="fixed inset-0 z-10 pointer-events-none select-none">
      {/* Peripheral Exposure Vignette when caught by patrol or watchtower spotlight */}
      {dangerInfo.inDanger && (
        <div
          className="fixed inset-0 pointer-events-none transition-opacity duration-150"
          style={{
            boxShadow: `inset 0 0 ${Math.round(90 + dangerInfo.ratio * 110)}px rgba(176, 48, 34, ${0.35 + dangerInfo.ratio * 0.45})`,
          }}
        />
      )}

      {/* TOP-LEFT COMPACT CHAPTER, ROOM & OBJECTIVE CLUSTER */}
      <div className="fixed top-3 left-3 sm:top-4 sm:left-5 flex flex-col gap-0.5 sm:gap-1 max-w-[calc(100vw-164px)] sm:max-w-lg bg-[#121614]/88 border border-[#3a3f3b] px-2.5 py-2 sm:px-4 sm:py-2.5">
        <div className="flex items-center gap-1.5 sm:gap-2 text-[11px] sm:text-xs text-[#9b968a] min-w-0">
          <span className="font-mono-tabular text-[#c8965d] shrink-0">
            {levelMeta.shortName} {String(roomSpec.indexInLevel).padStart(2, '0')}/
            {String(levelMeta.roomIds.length).padStart(2, '0')}
          </span>
          <span aria-hidden="true" className="hidden sm:inline">·</span>
          <span className="font-display-serif text-xs sm:text-sm font-semibold text-[#e6e1d5] tracking-wider truncate">
            {roomSpec.name}
          </span>
          {roomSpec.isBranch && (
            <span className="hidden sm:inline text-[10px] text-[#d6ab62] border border-[#6e5a36] px-1 py-0 shrink-0">
              支線
            </span>
          )}
          <span aria-hidden="true" className="hidden sm:inline">·</span>
          <span className="font-mono-tabular text-[#a5a196] hidden sm:inline shrink-0">
            {formatTime(state.elapsedSeconds)}
          </span>
          <span aria-hidden="true" className="hidden md:inline">·</span>
          <span className="font-mono-tabular text-[#cfb174] hidden md:inline shrink-0">
            收集 {state.collectibles.length}/6
          </span>
        </div>
        <div className="text-[11px] sm:text-xs text-[#cbc6b9] leading-snug line-clamp-2 sm:line-clamp-none">
          {objective}
        </div>
      </div>

      {/* TOP-RIGHT SQUARE UTILITY CONTROLS */}
      <div className="fixed top-3 right-3 sm:top-4 sm:right-5 flex items-center gap-1.5 sm:gap-2 pointer-events-auto">
        {hasFlashlight && (
          <button
            type="button"
            tabIndex={-1}
            aria-label="切換手電筒"
            title="手電筒 [F]"
            onPointerDown={(e) => e.stopPropagation()}
            onClick={(e) => {
              e.currentTarget.blur();
              onToggleFlashlight();
            }}
            className={`w-9 h-9 sm:w-10 sm:h-10 flex items-center justify-center border transition-colors cursor-pointer ${
              state.flashlightOn
                ? 'bg-[#6e532b] border-[#cfa862] text-[#f7ebd0]'
                : 'bg-[#141816]/90 border-[#3c413d] text-[#c2beb2] hover:bg-[#222825]'
            }`}
          >
            <FlashlightIcon />
          </button>
        )}

        <button
          type="button"
          tabIndex={-1}
          aria-label="開啟戰役地圖與線索筆記"
          title="戰役地圖、線索與收集品 [J]"
          onPointerDown={(e) => e.stopPropagation()}
          onClick={(e) => {
            e.currentTarget.blur();
            onOpenNotebook('map');
          }}
          className="h-9 sm:h-10 px-2 sm:px-3 flex items-center gap-1 sm:gap-1.5 bg-[#141816]/90 hover:bg-[#222825] border border-[#3c413d] text-[#d0ccc0] text-xs cursor-pointer transition-colors whitespace-nowrap"
        >
          <JournalIcon />
          <span className="hidden sm:inline">地圖與筆記</span>
          <span className="font-mono-tabular text-[#b89760]">{totalCluesFound}</span>
        </button>

        <button
          type="button"
          tabIndex={-1}
          aria-label={muted ? '開啟音效' : '靜音'}
          title="音效 [M]"
          onPointerDown={(e) => e.stopPropagation()}
          onClick={(e) => {
            e.currentTarget.blur();
            onToggleMute();
          }}
          className="w-9 h-9 sm:w-10 sm:h-10 flex items-center justify-center bg-[#141816]/90 hover:bg-[#222825] border border-[#3c413d] text-[#c8c4b8] cursor-pointer transition-colors"
        >
          <SoundIcon muted={muted} />
        </button>

        <button
          type="button"
          tabIndex={-1}
          aria-label="暫停遊戲"
          title="暫停 [P]"
          onPointerDown={(e) => e.stopPropagation()}
          onClick={(e) => {
            e.currentTarget.blur();
            onPause();
          }}
          className="w-9 h-9 sm:w-10 sm:h-10 flex items-center justify-center bg-[#141816]/90 hover:bg-[#222825] border border-[#3c413d] text-[#c8c4b8] cursor-pointer transition-colors"
        >
          <PauseIcon />
        </button>
      </div>

      {/* EXACT SCREEN-CENTER CROSSHAIR + CONTEXTUAL INTERACTION LABEL */}
      <div className="fixed left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 pointer-events-none flex flex-col items-center">
        <svg viewBox="0 0 24 24" className="w-5 h-5" aria-hidden="true">
          <circle
            cx="12"
            cy="12"
            r={hoverTarget ? '4.2' : '2.2'}
            fill="none"
            stroke={hoverTarget ? '#e3b86d' : 'rgba(220,218,210,0.65)'}
            strokeWidth="1.6"
          />
          <circle
            cx="12"
            cy="12"
            r="1"
            fill={hoverTarget ? '#e3b86d' : 'rgba(220,218,210,0.85)'}
          />
        </svg>
        {hoverTarget && !state.activeModal && (
          <div className="mt-3 flex flex-col items-center gap-1">
            <div className="px-2.5 sm:px-3 py-1 bg-[#111513]/92 border border-[#735c3c] text-[11px] sm:text-xs text-[#ece5d5] whitespace-nowrap shadow-md">
              <span className="font-mono-tabular text-[#d9ad64] mr-1.5">
                {hoverTarget.kind === 'inspect'
                  ? isMobileMode
                    ? '[點擊檢視] '
                    : '[點擊 / E] 檢視 '
                  : isMobileMode
                    ? '[點擊] '
                    : '[點擊 / E] '}
              </span>
              <span>{hoverTarget.label}</span>
            </div>
            {hoverTarget.kind === 'dual' && !isMobileMode && (
              <div className="px-2 py-0.5 bg-[#121614]/88 border border-[#444a45] text-[10px] text-[#beb9ab] whitespace-nowrap">
                <span className="font-mono-tabular text-[#c8a364] mr-1">[V]</span>
                <span>近距查看細節</span>
              </div>
            )}
          </div>
        )}
      </div>

      {/* DANGER / CLOSET HIDING BANNER */}
      {(dangerInfo.inDanger && dangerInfo.label) || state.isHidingInCloset ? (
        <div className="fixed top-[84px] sm:top-20 left-1/2 -translate-x-1/2 w-[min(420px,calc(100vw-24px))] flex justify-center pointer-events-auto">
          {dangerInfo.inDanger && dangerInfo.label ? (
            <div className="px-3.5 py-2 bg-[#471813]/95 border border-[#b84435] text-xs text-[#f8dcd8] tracking-wide text-center">
              {dangerInfo.label}
            </div>
          ) : (
            <div className="flex items-center gap-3 px-3.5 py-2 bg-[#161c19]/94 border border-[#526158] text-xs text-[#d6dfd8]">
              <span>正躲藏於木壁櫥內（巡邏光束無法察覺）</span>
              <button
                type="button"
                onPointerDown={(e) => e.stopPropagation()}
                onClick={(e) => {
                  e.currentTarget.blur();
                  onLeaveCloset();
                }}
                className="px-2.5 py-1 bg-[#34403a] hover:bg-[#42524a] text-[#e8ece9] cursor-pointer shrink-0"
              >
                走出壁櫥
              </button>
            </div>
          )}
        </div>
      ) : null}

      {/* NARRATIVE FEEDBACK LINE */}
      {state.lastMessage && (
        <div
          className={`fixed left-1/2 -translate-x-1/2 transition-all duration-200 px-3 sm:px-4 py-1.5 bg-[#121614]/90 border border-[#3a3f3b] text-[11px] sm:text-xs text-[#dfd9ca] text-center ${
            isMobileMode
              ? 'top-[86px] w-[min(460px,calc(100vw-24px))]'
              : dockCollapsed
                ? 'bottom-12 max-w-2xl'
                : 'bottom-[120px] max-w-2xl'
          }`}
        >
          {state.lastMessage}
        </div>
      )}

      {/* MOBILE VIRTUAL THUMBSTICK + CONTEXTUAL INTERACT BUTTON */}
      {isMobileMode && (
        <MobileControls
          hoverTarget={hoverTarget}
          dockCollapsed={dockCollapsed}
          hasSelectedItem={state.selectedItem !== null || state.selectedCampaignItem !== null}
          disabled={state.activeModal !== null}
          isHidingInCloset={state.isHidingInCloset}
          onVirtualMove={onVirtualMove}
          onInteractCenter={onInteractCenter}
          onInspectCenter={onInspectCenter}
          onLeaveCloset={onLeaveCloset}
        />
      )}

      {/* COLLAPSIBLE BOTTOM CONTROL & INVENTORY DOCK */}
      <div
        onPointerDown={(e) => e.stopPropagation()}
        className={`fixed left-1/2 -translate-x-1/2 bottom-0 w-[min(980px,100vw)] sm:w-[min(980px,96vw)] transition-transform duration-200 pointer-events-auto ${
          dockCollapsed ? 'translate-y-[calc(100%-28px)] sm:translate-y-[calc(100%-30px)]' : 'translate-y-0'
        }`}
      >
        {/* Collapse / Expand Toggle Tab */}
        <div className="flex justify-center">
          <button
            type="button"
            tabIndex={-1}
            onClick={(e) => {
              e.currentTarget.blur();
              onToggleDock();
            }}
            className="px-3.5 sm:px-4 h-[28px] sm:h-[30px] flex items-center gap-1.5 bg-[#151917]/95 hover:bg-[#202623] border border-b-0 border-[#424743] text-[11px] text-[#b4afa2] cursor-pointer"
          >
            <ChevronIcon up={dockCollapsed} />
            <span className="hidden sm:inline">
              {dockCollapsed ? '展開道具與章節欄 [H]' : '收合介面 [H]'}
            </span>
            <span className="sm:hidden">
              {dockCollapsed ? '展開道具欄' : '收合道具欄'}
            </span>
          </button>
        </div>

        {/* Main Bottom Dock Surface */}
        <div className="bg-[#131715]/96 border border-b-0 border-[#3f4440] px-2.5 sm:px-3.5 py-2 sm:py-2.5 flex flex-col gap-1.5 sm:gap-2">
          <div className="flex items-center justify-between gap-2 sm:gap-3">
            {/* Inventory Slots (L1 + Campaign items unified) */}
            <div
              className="flex items-center gap-1.5 overflow-x-auto flex-nowrap no-scrollbar flex-1 min-w-0"
              role="region"
              aria-label="道具欄"
            >
              {totalItems === 0 ? (
                <span className="text-[11px] sm:text-xs text-[#7d7a70] py-1.5 sm:py-2 px-1 truncate">
                  尚無道具——點擊場景儲物點或機關探索
                </span>
              ) : (
                <>
                  {state.inventory.map((itemId, idx) => {
                    const meta = ITEM_META[itemId];
                    const isSel = state.selectedItem === itemId;
                    return (
                      <button
                        key={itemId}
                        type="button"
                        tabIndex={-1}
                        onClick={(e) => {
                          e.currentTarget.blur();
                          handleInventoryClick(itemId);
                        }}
                        title={`${meta.name}：${meta.description}`}
                        className={`h-10 sm:h-11 px-2 sm:px-2.5 shrink-0 flex items-center gap-1.5 sm:gap-2 border text-xs transition-colors cursor-pointer whitespace-nowrap ${
                          isSel
                            ? 'bg-[#3d3122] border-[#cca059] text-[#f4ead5]'
                            : 'bg-[#1b201d] border-[#393f3b] text-[#ccc7ba] hover:bg-[#252b27]'
                        }`}
                      >
                        <span className="hidden sm:inline font-mono-tabular text-[10px] text-[#8a867b]">
                          {idx + 1}
                        </span>
                        <ItemIconSvg itemId={itemId} className="w-4 h-4 sm:w-5 sm:h-5 shrink-0" />
                        <span>{meta.name}</span>
                      </button>
                    );
                  })}

                  {state.campaignItems.map((cItemId) => {
                    const meta = CAMPAIGN_ITEMS_META[cItemId];
                    if (!meta) return null;
                    const isSel = state.selectedCampaignItem === cItemId;
                    return (
                      <button
                        key={cItemId}
                        type="button"
                        tabIndex={-1}
                        onClick={(e) => {
                          e.currentTarget.blur();
                          handleCampaignItemClick(cItemId);
                        }}
                        title={`${meta.name}：${meta.description}`}
                        className={`h-10 sm:h-11 px-2 sm:px-2.5 shrink-0 flex items-center gap-1.5 sm:gap-2 border text-xs transition-colors cursor-pointer whitespace-nowrap ${
                          isSel
                            ? 'bg-[#3d3122] border-[#cca059] text-[#f4ead5]'
                            : 'bg-[#1c2320] border-[#425049] text-[#d2d0c4] hover:bg-[#26302b]'
                        }`}
                      >
                        <CampaignItemIconSvg itemId={cItemId} className="w-4 h-4 sm:w-5 sm:h-5 shrink-0" />
                        <span>{meta.name}</span>
                      </button>
                    );
                  })}
                </>
              )}
            </div>

            {/* Combine Action + Current Chapter Room Strip (Desktop) */}
            <div className="flex items-center gap-2 shrink-0">
              {state.selectedItem && ITEM_META[state.selectedItem].combinableWith && (
                <button
                  type="button"
                  tabIndex={-1}
                  onClick={(e) => {
                    e.currentTarget.blur();
                    setCombineMode((v) => !v);
                  }}
                  className={`h-9 px-2.5 sm:px-3 border text-xs cursor-pointer transition-colors whitespace-nowrap ${
                    combineMode
                      ? 'bg-[#8f4c2f] border-[#d69168] text-[#fff6ea]'
                      : 'bg-[#262b27] border-[#5d5646] text-[#e0d4bc] hover:bg-[#333934]'
                  }`}
                >
                  {combineMode ? '點選目標組合' : '組合道具'}
                </button>
              )}

              {/* Current chapter room strip (6-9 rooms max; compact & clean) */}
              <div className="hidden lg:flex items-center gap-1 border-l border-[#343936] pl-2">
                {levelMeta.roomIds.map((rId) => {
                  const visited = state.visitedRooms.includes(rId);
                  const active = state.currentRoom === rId;
                  const meta = CAMPAIGN_ROOMS[rId];
                  return (
                    <button
                      key={rId}
                      type="button"
                      tabIndex={-1}
                      disabled={!visited && !active}
                      onClick={(e) => {
                        e.currentTarget.blur();
                        if (visited && !active) onJumpRoom(rId);
                      }}
                      title={visited ? `前往 ${meta.name}` : `${meta.name}（尚未抵達）`}
                      className={`h-8 px-1.5 text-[11px] font-mono-tabular border transition-colors whitespace-nowrap ${
                        active
                          ? 'bg-[#4f3d28] border-[#c49752] text-[#f5ebd6]'
                          : visited
                            ? 'bg-[#1b201e] border-[#3d4440] text-[#b8b4a8] hover:bg-[#272e2b] cursor-pointer'
                            : 'bg-[#121514] border-[#262a28] text-[#525653] cursor-not-allowed'
                      }`}
                    >
                      {meta.shortName}
                    </button>
                  );
                })}
                <button
                  type="button"
                  tabIndex={-1}
                  onClick={(e) => {
                    e.currentTarget.blur();
                    onOpenNotebook('map');
                  }}
                  title="開啟七章四十七房戰役全圖"
                  className="h-8 px-2 flex items-center gap-1 bg-[#1e2421] hover:bg-[#2a322e] border border-[#4a524d] text-[11px] text-[#d6c294] cursor-pointer whitespace-nowrap"
                >
                  <MapIcon />
                  <span>全圖</span>
                </button>
              </div>
            </div>
          </div>

          {/* Selected item concise description */}
          {selectedDescription && (
            <div className="text-[11px] text-[#b4ae9f] border-t border-[#292e2b] pt-1.5 flex items-center justify-between gap-3">
              <span className="truncate sm:whitespace-normal">
                <strong className="text-[#e0c898] font-medium mr-1.5">
                  {selectedDescription.name}
                </strong>
                {selectedDescription.description}
              </span>
              {combineMode && (
                <span className="text-[#e0a268] shrink-0">點擊另一件相關道具</span>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
