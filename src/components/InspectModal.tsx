import React, { Suspense, useEffect, useRef, useState } from 'react';
import { ActiveModal, GameState, RoomId, SoundEffect } from '../game/types';
import { CLUE_META } from '../game/catalog';
import {
  ALL_CAMPAIGN_CLUES,
  CAMPAIGN_ROOMS,
  COLLECTIBLE_ORDER,
  COLLECTIBLES_META,
} from '../game/campaignData';
import { ALL_V7_AMBIENT_ITEMS, ALL_V7_CLUES } from '../game/v7Reinforcement';
import { useI18n } from '../game/i18nContext';
import { BookmarkIcon, CheckSealIcon, MedalIcon, NotePadIcon, RelicIconSvg, TimelineIcon } from './Icons';
import { ACHIEVEMENTS, AchievementCategory, getAchievementText } from '../game/achievements';
import type { FieldBookmark } from '../game/fieldBookmarks';
import {
  BestSplitsMap,
  ChapterSplitEntry,
  computeCampaignRank,
  formatSplitTime,
} from '../game/speedrunTracker';
import { DeductionBoardView } from './DeductionBoardView';
import { CaseTimelineView } from './CaseTimelineView';
import { EvidenceMatrixView } from './EvidenceMatrixView';
import {
  addFieldNote,
  clearFieldNotes,
  deleteFieldNote,
  FieldNote,
  loadFieldNotes,
  MAX_FIELD_NOTE_LENGTH,
  MAX_FIELD_NOTES,
  togglePinFieldNote,
} from '../game/fieldNotes';
import { buildCampaignAuditReport } from '../game/roomAudit';
import { BrassRule, BrassScrew, CornerBrackets, KeyCap, RelicSocketStrip } from './UiOrnament';
import { useModalFocusTrap } from './useModalFocusTrap';
import { computeRovingTabIndex } from '../game/uiFocus';
import {
  ClueChapterScope,
  ClueLayerFilter,
  filterDiscoveredClues,
} from '../game/clueFilter';

import type { AmbiencePresetId, MusicTrackId } from '../engine/audio';

const VintageCampaignMap = React.lazy(() =>
  import('./VintageCampaignMap').then((m) => ({ default: m.VintageCampaignMap })),
);
const ProductionSpecPanel = React.lazy(() =>
  import('./ProductionSpecPanel').then((m) => ({ default: m.ProductionSpecPanel })),
);

interface InspectModalProps {
  modal: ActiveModal;
  state: GameState;
  onClose: () => void;
  onSubmitCode: (target: 'key_locker' | 'gate_keypad', code: string) => void;
  onSubmitCampaignCode: (roomId: RoomId, code: string) => void;
  onJumpRoom: (roomId: RoomId) => void;
  onAuditionMusicTrack?: (trackId: MusicTrackId) => void;
  onAuditionAmbienceBed?: (presetId: AmbiencePresetId) => void;
  onAuditionSfx?: (sfxId: SoundEffect) => void;
  onPlayUiSfx?: (sfxId: SoundEffect) => void;
  unlockedAchievements?: string[];
  fieldBookmarks?: FieldBookmark[];
  onDeleteBookmark?: (id: string) => void;
  chapterSplits?: ChapterSplitEntry[];
  bestSplits?: BestSplitsMap;
  hintsUsed?: number;
  onVisitDeduction?: () => void;
  onVisitTimeline?: () => void;
  onVisitMatrix?: () => void;
  onCreateNote?: () => void;
  onOpenChapter?: (levelId: import('../game/types').LevelId) => void;
}

export const InspectModal: React.FC<InspectModalProps> = ({
  modal,
  state,
  onClose,
  onSubmitCode,
  onSubmitCampaignCode,
  onJumpRoom,
  onAuditionMusicTrack,
  onAuditionAmbienceBed,
  onAuditionSfx,
  onPlayUiSfx,
  unlockedAchievements = [],
  fieldBookmarks = [],
  onDeleteBookmark,
  chapterSplits = [],
  bestSplits = {},
  hintsUsed = 0,
  onVisitDeduction,
  onVisitTimeline,
  onVisitMatrix,
  onCreateNote,
  onOpenChapter,
}) => {
  const {
    t,
    lang: language,
    levelText,
    roomText,
    collectibleText,
    l1ClueText,
    layerLabel,
    localizeText,
  } = useI18n();
  const [digits, setDigits] = useState('');
  const [keypadErrorMsg, setKeypadErrorMsg] = useState<string | null>(null);
  const [keypadShakeKey, setKeypadShakeKey] = useState(0);
  const submittedSeqRef = useRef<number | null>(null);
  const [activeTab, setActiveTab] = useState<'map' | 'clues' | 'collectibles' | 'audit' | 'deduction' | 'timeline' | 'matrix' | 'notes' | 'achievements' | 'production'>('map');
  const [fieldNotes, setFieldNotes] = useState<FieldNote[]>(() => loadFieldNotes());
  const [noteDraft, setNoteDraft] = useState('');
  const [achCategory, setAchCategory] = useState<'all' | AchievementCategory>('all');
  const [clueLayerFilter, setClueLayerFilter] = useState<ClueLayerFilter>('全部');
  const [clueChapterScope, setClueChapterScope] = useState<ClueChapterScope>('all');
  const dialogRef = useRef<HTMLDivElement | null>(null);

  useModalFocusTrap(dialogRef, Boolean(modal), modal?.type ?? null);

  useEffect(() => {
    if (modal?.type === 'notebook' && modal.tab) {
      setActiveTab(modal.tab);
      if (modal.tab === 'deduction') onVisitDeduction?.();
      if (modal.tab === 'timeline') onVisitTimeline?.();
      if (modal.tab === 'matrix') onVisitMatrix?.();
    }
    if (modal?.type === 'keypad' || modal?.type === 'campaign_keypad') {
      setDigits('');
      setKeypadErrorMsg(null);
      submittedSeqRef.current = null;
    }
  }, [modal]);

  // Detect rejected 4-digit keypad attempt (modal stayed open after messageSeq advanced)
  useEffect(() => {
    if (!modal || (modal.type !== 'keypad' && modal.type !== 'campaign_keypad')) return;
    if (
      submittedSeqRef.current !== null &&
      state.messageSeq > submittedSeqRef.current
    ) {
      submittedSeqRef.current = null;
      setKeypadErrorMsg(state.lastMessage);
      setKeypadShakeKey((k) => k + 1);
      const timer = window.setTimeout(() => setKeypadErrorMsg(null), 2200);
      return () => window.clearTimeout(timer);
    }
  }, [modal, state.messageSeq, state.lastMessage]);

  useEffect(() => {
    if (!modal || (modal.type !== 'keypad' && modal.type !== 'campaign_keypad')) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      if (/^[0-9]$/.test(e.key)) {
        e.preventDefault();
        e.stopPropagation();
        onPlayUiSfx?.('keypad_press');
        setDigits((d) => (d.length < 4 ? d + e.key : d));
      } else if (e.key === 'Backspace') {
        e.preventDefault();
        e.stopPropagation();
        onPlayUiSfx?.('keypad_press');
        setDigits((d) => d.slice(0, -1));
      } else if (e.key === 'Delete' || e.key === 'c' || e.key === 'C') {
        e.preventDefault();
        e.stopPropagation();
        onPlayUiSfx?.('keypad_press');
        setDigits('');
      } else if (e.key === 'Enter' && digits.length === 4) {
        e.preventDefault();
        e.stopPropagation();
        submittedSeqRef.current = state.messageSeq;
        if (modal.type === 'campaign_keypad') {
          onSubmitCampaignCode(modal.roomId, digits);
        } else {
          onSubmitCode(modal.target, digits);
        }
        setDigits('');
      }
    };
    window.addEventListener('keydown', onKeyDown, true);
    return () => window.removeEventListener('keydown', onKeyDown, true);
  }, [modal, digits, state.messageSeq, onSubmitCode, onSubmitCampaignCode, onPlayUiSfx]);

  if (!modal || modal.type === 'chapters') return null;

  // --- 1. L1 Clue Evidence Dossier Dialog ---
  if (modal.type === 'clue') {
    const rawClue = CLUE_META[modal.clueId];
    const clue = l1ClueText(modal.clueId);
    return (
      <div
        className="fixed inset-0 z-40 flex items-center justify-center bg-black/82 p-4"
      >
        <div
          ref={dialogRef}
          tabIndex={-1}
          role="dialog"
          aria-modal="true"
          aria-label={clue.title}
          className="relative w-full max-w-lg max-h-[88dvh] overflow-y-auto prison-scroll archival-plate-brass text-[#ece5d5] p-5 sm:p-6 focus:outline-none"
        >
          <CornerBrackets size={11} color="#cfa359" rivets inset={4} />

          <div className="flex items-start justify-between gap-3 sm:gap-4 border-b border-[#463d2d] pb-3.5">
            <div>
              <div className="flex flex-wrap items-center gap-2 text-xs text-[#c2b596]">
                <span className="font-mono-tabular text-[#e2b86b] tracking-wide">
                  {layerLabel(rawClue.layer)}
                </span>
                <span aria-hidden="true" className="text-[#78684b]">·</span>
                <span>{clue.source}</span>
              </div>
              <h2 className="font-display-serif text-lg sm:text-xl font-bold text-[#f6efe0] mt-1">
                {clue.title}
              </h2>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="px-3 py-2 min-h-[44px] archival-btn text-xs text-[#e0d9c8] cursor-pointer shrink-0 flex items-center gap-1.5"
            >
              <span>{t('modal.close')}</span>
              <span className="hidden sm:inline-flex">
                <KeyCap>ESC</KeyCap>
              </span>
            </button>
          </div>

          {/* Ruled Aged-Parchment Evidence Sheet */}
          <div className="mt-4 archival-paper text-[#241e16] p-5 sm:p-6 prose-archival text-[14.5px] sm:text-[15.5px]">
            <div
              aria-hidden="true"
              className="flex items-center justify-between text-[10px] font-mono-tabular tracking-[0.2em] text-[#6d5a3b] border-b border-[#9a8660]/70 pb-2 mb-3.5"
            >
              <span>EVIDENCE RECORD</span>
              <span>FILE · L1</span>
            </div>
            <p>{clue.body}</p>
            {clue.highlight && (
              <div className="mt-4 px-3.5 py-2.5 border border-[#8c3627]/70 bg-[#b9a57e]/45 font-semibold text-[#641f14]">
                {clue.highlight}
              </div>
            )}
          </div>

          <div className="mt-5 flex justify-end">
            <button
              type="button"
              onClick={onClose}
              className="w-full sm:w-auto px-6 py-2.5 min-h-[46px] archival-cta text-[#fbf5e8] text-sm font-medium tracking-cta cursor-pointer"
            >
              {t('modal.saveClueBtn')}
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
    const locLvl = levelText(room.levelId);
    const locRoom = roomText(clue.roomId);
    const locTitle = localizeText(clue.title);
    const locSource = localizeText(clue.source);
    const locBody = localizeText(clue.body);
    const locHighlight = clue.highlight ? localizeText(clue.highlight) : undefined;
    return (
      <div
        className="fixed inset-0 z-40 flex items-center justify-center bg-black/82 p-4"
      >
        <div
          ref={dialogRef}
          tabIndex={-1}
          role="dialog"
          aria-modal="true"
          aria-label={locTitle}
          className="relative w-full max-w-lg max-h-[88dvh] overflow-y-auto prison-scroll archival-plate-brass text-[#ece5d5] p-5 sm:p-6 focus:outline-none"
        >
          <CornerBrackets size={11} color="#cfa359" rivets inset={4} />

          <div className="flex items-start justify-between gap-3 sm:gap-4 border-b border-[#463d2d] pb-3.5">
            <div>
              <div className="flex flex-wrap items-center gap-2 text-xs text-[#c2b596]">
                <span className="font-mono-tabular text-[#e2b86b] tracking-wide">
                  {layerLabel(clue.layer)}
                  {t('modal.clueSuffix')}
                </span>
                <span aria-hidden="true" className="text-[#78684b]">·</span>
                <span>
                  {locLvl.shortName} · {locRoom.name}
                </span>
                <span aria-hidden="true" className="text-[#78684b]">·</span>
                <span>{locSource}</span>
              </div>
              <h2 className="font-display-serif text-lg sm:text-xl font-bold text-[#f6efe0] mt-1">
                {locTitle}
              </h2>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="px-3 py-2 min-h-[44px] archival-btn text-xs text-[#e0d9c8] cursor-pointer shrink-0 flex items-center gap-1.5"
            >
              <span>{t('modal.close')}</span>
              <span className="hidden sm:inline-flex">
                <KeyCap>ESC</KeyCap>
              </span>
            </button>
          </div>

          <div className="mt-4 archival-paper text-[#241e16] p-5 sm:p-6 prose-archival text-[14.5px] sm:text-[15.5px]">
            <div
              aria-hidden="true"
              className="flex items-center justify-between text-[10px] font-mono-tabular tracking-[0.2em] text-[#6d5a3b] border-b border-[#9a8660]/70 pb-2 mb-3.5"
            >
              <span>FIELD ARCHIVE</span>
              <span>{room.levelId} · #{String(room.indexInLevel).padStart(2, '0')}</span>
            </div>
            <p>{locBody}</p>
            {locHighlight && (
              <div className="mt-4 px-3.5 py-2.5 border border-[#8c3627]/70 bg-[#b9a57e]/45 font-semibold text-[#641f14]">
                {locHighlight}
              </div>
            )}
          </div>

          <div className="mt-5 flex justify-end">
            <button
              type="button"
              onClick={onClose}
              className="w-full sm:w-auto px-6 py-2.5 min-h-[46px] archival-cta text-[#fbf5e8] text-sm font-medium tracking-cta cursor-pointer"
            >
              {t('modal.saveClueBtn')}
            </button>
          </div>
        </div>
      </div>
    );
  }

  // --- 3. 4-Digit Mechanical Brass Security Keypad Dialog (L1 & Campaign) ---
  if (modal.type === 'keypad' || modal.type === 'campaign_keypad') {
    const isCampaign = modal.type === 'campaign_keypad';
    const title = isCampaign
      ? localizeText(modal.title)
      : modal.target === 'gate_keypad'
        ? t('modal.keypadGateTitle')
        : t('modal.keypadLockerTitle');
    const hint = isCampaign
      ? localizeText(modal.hint)
      : modal.target === 'gate_keypad'
        ? t('modal.keypadGateHint')
        : t('modal.keypadLockerHint');

    const pressKey = (k: string) => {
      onPlayUiSfx?.('keypad_press');
      setKeypadErrorMsg(null);
      if (k === 'CLR') {
        setDigits('');
      } else if (k === 'DEL') {
        setDigits((d) => d.slice(0, -1));
      } else if (digits.length < 4) {
        setDigits((d) => d + k);
      }
    };

    const handleConfirm = () => {
      submittedSeqRef.current = state.messageSeq;
      if (isCampaign) {
        onSubmitCampaignCode(modal.roomId, digits);
      } else {
        onSubmitCode(modal.target, digits);
      }
      setDigits('');
    };

    const readyToSubmit = digits.length === 4;

    return (
      <div
        className="fixed inset-0 z-40 flex items-center justify-center bg-black/82 p-4"
      >
        <div
          ref={dialogRef}
          tabIndex={-1}
          role="dialog"
          aria-modal="true"
          aria-label={title}
          className="relative w-full max-w-sm max-h-[88dvh] overflow-y-auto prison-scroll archival-plate-brass p-5 sm:p-6 text-[#eee8da] focus:outline-none"
        >
          {/* 4 Slotted Brass Fastener Screws */}
          <BrassScrew className="w-3 h-3 absolute top-2.5 left-2.5" angle={24} />
          <BrassScrew className="w-3 h-3 absolute top-2.5 right-2.5" angle={-40} />
          <BrassScrew className="w-3 h-3 absolute bottom-2.5 left-2.5" angle={-18} />
          <BrassScrew className="w-3 h-3 absolute bottom-2.5 right-2.5" angle={55} />

          <div className="flex items-start justify-between gap-3 pt-1">
            <div>
              <h2 className="font-display-serif text-base sm:text-lg font-bold text-[#f6efe0]">
                {title}
              </h2>
              <p className="text-xs text-[#bfb8a8] mt-1 prose-archival">{hint}</p>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="px-3 py-2 min-h-[44px] archival-btn text-xs text-[#ded7c6] cursor-pointer shrink-0"
            >
              {t('modal.close')}
            </button>
          </div>

          <BrassRule compact className="my-3.5" />

          {/* Recessed Phosphor 4-Cell Security Display */}
          <div
            key={keypadShakeKey}
            data-testid="keypad-lcd"
            aria-describedby="keypad-error-msg"
            className={`archival-lcd p-3.5 flex flex-col gap-2 ${
              keypadErrorMsg ? 'border-[#9e3e32] animate-archival-shake' : ''
            }`}
          >
            <div className="flex items-center justify-between text-[11px] gap-2">
              <span
                id="keypad-error-msg"
                className={`tracking-wide truncate ${
                  keypadErrorMsg ? 'text-[#e89585] font-medium' : 'text-[#96a399]'
                }`}
              >
                {keypadErrorMsg ? localizeText(keypadErrorMsg) : t('modal.keypadInputPrompt')}
              </span>
              <span className="inline-flex items-center gap-1.5 font-mono-tabular text-[10px] text-[#9eb5a1] shrink-0">
                <svg viewBox="0 0 10 10" className="w-2.5 h-2.5" aria-hidden="true">
                  <circle
                    cx="5"
                    cy="5"
                    r="3.8"
                    fill={
                      keypadErrorMsg
                        ? '#d94d3d'
                        : readyToSubmit
                          ? '#74d189'
                          : '#c99345'
                    }
                    stroke={
                      keypadErrorMsg
                        ? '#ffb4a8'
                        : readyToSubmit
                          ? '#c8f5d1'
                          : '#f0cf8c'
                    }
                    strokeWidth="0.9"
                  />
                </svg>
                <span>{digits.length}/4</span>
              </span>
            </div>
            <div
              role="status"
              aria-live="polite"
              aria-atomic="true"
              className="grid grid-cols-4 gap-2"
            >
              {[0, 1, 2, 3].map((slot) => {
                const char = digits[slot];
                return (
                  <div
                    key={slot}
                    className={`h-12 flex items-center justify-center font-mono-tabular text-2xl font-semibold border ${
                      keypadErrorMsg
                        ? 'bg-[#1c100f] border-[#8c3b30] text-[#e89585]'
                        : char
                          ? 'bg-[#101c14] border-[#5f8d68] text-[#d6f5d2] shadow-[inset_0_0_12px_rgba(124,214,142,0.16)]'
                          : 'bg-[#090d0b] border-[#29322c] text-[#455248]'
                    }`}
                  >
                    {char ?? '_'}
                  </div>
                );
              })}
            </div>
          </div>

          {/* 3x4 Mechanical Brass-Capped Keypad Grid */}
          <div className="mt-4 grid grid-cols-3 gap-2">
            {['1', '2', '3', '4', '5', '6', '7', '8', '9', 'CLR', '0', 'DEL'].map((k) => {
              const isControl = k === 'CLR' || k === 'DEL';
              return (
                <button
                  key={k}
                  type="button"
                  onClick={() => pressKey(k)}
                  className={`h-12 min-h-[48px] font-mono-tabular cursor-pointer ${
                    isControl
                      ? 'archival-btn text-xs font-medium tracking-wide text-[#d4cbb8]'
                      : 'archival-key-cap text-base font-semibold text-[#f5ebd2]'
                  }`}
                >
                  {k === 'CLR' ? t('modal.keypadClear') : k === 'DEL' ? t('modal.keypadDel') : k}
                </button>
              );
            })}
          </div>

          <div className="mt-4 pb-1 flex gap-2">
            <button
              type="button"
              onClick={handleConfirm}
              disabled={!readyToSubmit}
              className={`flex-1 py-3 min-h-[48px] text-sm font-medium tracking-cta transition-all ${
                readyToSubmit
                  ? 'archival-cta text-[#fbf5e8] cursor-pointer'
                  : 'archival-well text-[#6f7570] cursor-not-allowed'
              }`}
            >
              {t('modal.keypadConfirm')}
            </button>
          </div>
        </div>
      </div>
    );
  }

  // --- 4. Campaign Map, Clue Notebook & 6-Relic Vault Archive Dialog ---
  const totalCluesCount = Object.keys(CLUE_META).length + Object.keys(ALL_V7_CLUES).length;
  const foundCluesCount = state.discoveredClues.length + state.campaignClues.length;
  const collectedAmbientIds = state.ambientItems ?? [];
  const openedNicheCount = state.openedNiches?.length ?? 0;

  const currentLevelId = CAMPAIGN_ROOMS[state.currentRoom]?.levelId ?? 'L1';
  const { l1Clues: filteredL1Clues, campaignClues: filteredCampaignClues } =
    filterDiscoveredClues({
      discoveredL1: state.discoveredClues,
      discoveredCampaign: state.campaignClues,
      layerFilter: clueLayerFilter,
      chapterScope: clueChapterScope,
      currentLevelId,
    });
  const filteredTotalClues = filteredL1Clues.length + filteredCampaignClues.length;

  return (
    <div
      className="fixed inset-0 z-40 flex items-center justify-center bg-black/84 p-3 sm:p-4"
    >
      <div
        ref={dialogRef}
        tabIndex={-1}
        role="dialog"
        aria-modal="true"
        aria-label={t('modal.notebookAria')}
        className={`relative w-full max-h-[92dvh] flex flex-col archival-plate text-[#eae4d6] transition-[max-width] duration-150 focus:outline-none ${
          activeTab === 'map' || activeTab === 'production' ? 'max-w-6xl' : 'max-w-4xl'
        }`}
      >
        <CornerBrackets size={12} color="#b89254" rivets inset={3} />

        {/* Archival Binder Header */}
        <div className="flex items-center justify-between gap-3 px-4 sm:px-6 py-4 border-b border-[#343a36]">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-3">
              <h2 className="font-display-serif text-base sm:text-xl font-bold text-[#f6efe0]">
                {t('modal.notebookTitle')}
              </h2>
              <RelicSocketStrip foundCount={state.collectibles.length} className="hidden sm:inline-flex" />
            </div>
            <p className="text-xs text-[#b5afa0] mt-1 font-mono-tabular">
              {t('modal.notebookStats', {
                rooms: state.visitedRooms.length,
                clues: foundCluesCount,
                totalClues: totalCluesCount,
                niches: openedNicheCount,
                relics: state.collectibles.length,
              })}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="px-3.5 py-2 min-h-[44px] archival-btn text-xs text-[#e2dcd0] cursor-pointer shrink-0 flex items-center gap-1.5"
          >
            <span>{t('modal.close')}</span>
            <span className="hidden sm:inline-flex">
              <KeyCap>ESC</KeyCap>
            </span>
          </button>
        </div>

        {/* 4 Engraved Index Tabs */}
        <div
          role="tablist"
          aria-label={t('modal.notebookTitle')}
          className="flex shrink-0 border-b border-[#323834] bg-[#101412] px-4 sm:px-6 gap-1 overflow-x-auto no-scrollbar"
        >
          {(() => {
            const notebookTabs = [
              { id: 'map' as const, label: t('modal.tabMap') },
              { id: 'clues' as const, label: t('modal.tabClues', { count: foundCluesCount }) },
              {
                id: 'collectibles' as const,
                label: t('modal.tabCollectibles', { count: state.collectibles.length }),
              },
              {
                id: 'deduction' as const,
                label:
                  language === 'en'
                    ? 'Deduction Board'
                    : language === 'ja'
                      ? '推演ボード'
                      : language === 'zh-Hans'
                        ? '案件推演板'
                        : '案件推演板',
              },
              {
                id: 'timeline' as const,
                label:
                  language === 'en'
                    ? '1984 Timeline'
                    : language === 'ja'
                      ? '1984年表'
                      : language === 'zh-Hans'
                        ? '1984 时间轴'
                        : '1984 時間軸',
              },
              {
                id: 'matrix' as const,
                label:
                  language === 'en'
                    ? 'Evidence Matrix'
                    : language === 'ja'
                      ? '人物マトリクス'
                      : language === 'zh-Hans'
                        ? '人物矩阵'
                        : '人物矩陣',
              },
              {
                id: 'notes' as const,
                label:
                  language === 'en'
                    ? `Scratchpad (${fieldNotes.length})`
                    : language === 'ja'
                      ? `調査メモ (${fieldNotes.length})`
                      : language === 'zh-Hans'
                        ? `调查便笺 (${fieldNotes.length})`
                        : `調查便箋 (${fieldNotes.length})`,
              },
              {
                id: 'audit' as const,
                label:
                  language === 'en'
                    ? '47-Room Audit'
                    : language === 'ja'
                      ? '47室監査'
                      : language === 'zh-Hans'
                        ? '47 房审计'
                        : '47 房審計',
              },
              {
                id: 'achievements' as const,
                label:
                  language === 'en'
                    ? `Medals (${unlockedAchievements.length}/${ACHIEVEMENTS.length})`
                    : language === 'ja'
                      ? `勲章 (${unlockedAchievements.length}/${ACHIEVEMENTS.length})`
                      : language === 'zh-Hans'
                        ? `成就 (${unlockedAchievements.length}/${ACHIEVEMENTS.length})`
                        : `成就 (${unlockedAchievements.length}/${ACHIEVEMENTS.length})`,
              },
              { id: 'production' as const, label: t('modal.tabProduction') },
            ];
            return notebookTabs.map((tab, idx) => {
              const selected = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  id={`notebook-tab-${tab.id}`}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  aria-controls="notebook-tabpanel"
                  tabIndex={selected ? 0 : -1}
                  data-testid={`modal-tab-${tab.id}`}
                  onClick={() => {
                    if (activeTab !== tab.id) {
                      onPlayUiSfx?.('paper_note');
                      setActiveTab(tab.id);
                      if (tab.id === 'deduction') onVisitDeduction?.();
                      if (tab.id === 'timeline') onVisitTimeline?.();
                      if (tab.id === 'matrix') onVisitMatrix?.();
                    }
                  }}
                  onKeyDown={(e) => {
                    const nextIdx = computeRovingTabIndex(notebookTabs.length, idx, e.key);
                    if (nextIdx !== null) {
                      e.preventDefault();
                      const nextTab = notebookTabs[nextIdx];
                      onPlayUiSfx?.('paper_note');
                      setActiveTab(nextTab.id);
                      document.getElementById(`notebook-tab-${nextTab.id}`)?.focus();
                    }
                  }}
                  className={`relative shrink-0 px-3.5 sm:px-4 min-h-[44px] text-xs sm:text-sm border-b-2 transition-colors cursor-pointer whitespace-nowrap ${
                    selected
                      ? 'border-[#ddb162] text-[#faf1dc] font-medium bg-[#1a201d]'
                      : 'border-transparent text-[#a39f94] hover:text-[#e6dfd0] hover:bg-[#161b18]'
                  }`}
                >
                  {tab.label}
                </button>
              );
            });
          })()}
        </div>

        {/* Tab Body */}
        <div
          id="notebook-tabpanel"
          role="tabpanel"
          aria-labelledby={`notebook-tab-${activeTab}`}
          className="p-3.5 sm:p-5 overflow-y-auto prison-scroll flex flex-col gap-4"
        >
          {activeTab === 'map' && (
            <Suspense
              fallback={
                <div className="p-10 text-center text-xs text-[#b5afa0] archival-well">
                  {t('modal.loadingMap')}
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
            <div className="flex flex-col gap-3.5">
              {/* 4-Layer Segmented Clue Filter + Chapter Scope Switch */}
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div
                  className="inline-flex flex-wrap items-center archival-well p-1 gap-1"
                  role="group"
                  aria-label={t('modal.clueLayerFilterAria')}
                >
                  {(['全部', '顯性', '環境', '隱藏', '敘事'] as const).map((layer) => {
                    const active = clueLayerFilter === layer;
                    const label =
                      layer === '全部'
                        ? t('modal.filterAll')
                        : `${layerLabel(layer)}${t('modal.layerTagSuffix')}`;
                    return (
                      <button
                        key={layer}
                        type="button"
                        aria-pressed={active}
                        onClick={() => setClueLayerFilter(layer)}
                        className={`min-h-[44px] sm:min-h-[34px] px-3 text-xs border cursor-pointer transition-colors ${
                          active
                            ? 'archival-btn-brass text-[#faf1dc] font-medium'
                            : 'border-transparent text-[#b4afa2] hover:bg-[#1e2421] hover:text-[#e8e1d2]'
                        }`}
                      >
                        {label}
                      </button>
                    );
                  })}
                </div>

                <div
                  className="inline-flex items-center archival-well p-1 gap-1"
                  role="group"
                  aria-label={t('modal.clueScopeFilterAria')}
                >
                  {([
                    { id: 'all' as const, label: t('modal.filterAllChapters') },
                    {
                      id: 'current' as const,
                      label: `${t('modal.filterCurrentChapter')} (${levelText(currentLevelId).shortName})`,
                    },
                  ]).map((scope) => {
                    const active = clueChapterScope === scope.id;
                    return (
                      <button
                        key={scope.id}
                        type="button"
                        data-testid={`clue-scope-${scope.id}`}
                        aria-pressed={active}
                        onClick={() => setClueChapterScope(scope.id)}
                        className={`min-h-[44px] sm:min-h-[34px] px-3 text-xs border cursor-pointer transition-colors whitespace-nowrap ${
                          active
                            ? 'archival-btn-brass text-[#faf1dc] font-medium'
                            : 'border-transparent text-[#b4afa2] hover:bg-[#1e2421] hover:text-[#e8e1d2]'
                        }`}
                      >
                        {scope.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              {foundCluesCount === 0 ? (
                <div className="p-8 archival-well text-center text-xs text-[#aba69a] prose-archival">
                  {t('modal.cluesEmpty')}
                </div>
              ) : filteredTotalClues === 0 ? (
                <div
                  data-testid="clues-filter-empty"
                  className="p-8 archival-well text-center text-xs text-[#aba69a] prose-archival"
                >
                  {t('modal.cluesFilterEmpty')}
                </div>
              ) : (
                <div className="flex flex-col gap-2.5">
                  {filteredL1Clues.map((cid) => {
                    const rawClue = CLUE_META[cid];
                    const clue = l1ClueText(cid);
                    return (
                      <div
                        key={cid}
                        className="relative p-4 bg-[#1a1f1c] border border-[#3e443e] flex flex-col gap-2"
                      >
                        <CornerBrackets size={6} color="#8c754b" inset={2} />
                        <div className="flex flex-wrap items-baseline justify-between gap-2 text-xs text-[#b5afa0]">
                          <div className="flex flex-wrap items-baseline gap-2">
                            <span className="font-mono-tabular text-[11px] text-[#e0b86c]">
                              {layerLabel(rawClue.layer)}
                            </span>
                            <span aria-hidden="true" className="text-[#5e5645]">·</span>
                            <span className="font-display-serif text-sm font-semibold text-[#f3ecdc]">
                              {clue.title}
                            </span>
                          </div>
                          <span className="text-[11px] text-[#9e998b]">
                            {t('modal.level1Short')} · {clue.source}
                          </span>
                        </div>
                        <p className="text-xs sm:text-[13px] text-[#d6d0c2] prose-archival">{clue.body}</p>
                        {clue.highlight && (
                          <div className="text-xs text-[#e5be70] pt-2 border-t border-[#2f3530] font-medium">
                            {clue.highlight}
                          </div>
                        )}
                      </div>
                    );
                  })}

                  {filteredCampaignClues.map((cid) => {
                    const clue = ALL_V7_CLUES[cid] || ALL_CAMPAIGN_CLUES[cid];
                    if (!clue) return null;
                    const room = CAMPAIGN_ROOMS[clue.roomId];
                    const locLvl = levelText(room.levelId);
                    const locRoom = roomText(clue.roomId);
                    return (
                      <div
                        key={cid}
                        className="relative p-4 bg-[#1a201d] border border-[#404842] flex flex-col gap-2"
                      >
                        <CornerBrackets size={6} color="#8c754b" inset={2} />
                        <div className="flex flex-wrap items-baseline justify-between gap-2 text-xs text-[#b5afa0]">
                          <div className="flex flex-wrap items-baseline gap-2">
                            <span className="font-mono-tabular text-[11px] text-[#e0b86c]">
                              {layerLabel(clue.layer)}
                            </span>
                            <span aria-hidden="true" className="text-[#5e5645]">·</span>
                            <span className="font-display-serif text-sm font-semibold text-[#f3ecdc]">
                              {localizeText(clue.title)}
                            </span>
                          </div>
                          <span className="text-[11px] text-[#9e998b]">
                            {locLvl.shortName} · {locRoom.name} · {localizeText(clue.source)}
                          </span>
                        </div>
                        <p className="text-xs sm:text-[13px] text-[#d6d0c2] prose-archival">
                          {localizeText(clue.body)}
                        </p>
                        {clue.highlight && (
                          <div className="text-xs text-[#e5be70] pt-2 border-t border-[#2f3530] font-medium">
                            {localizeText(clue.highlight)}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}

              {/* Collected Ambient Environment Pickups Log */}
              {collectedAmbientIds.length > 0 && (
                <div className="mt-2 pt-4 border-t border-[#323834]">
                  <h3 className="text-xs font-semibold text-[#dfc38a] tracking-kicker mb-2.5">
                    {t('modal.ambientHeading', { count: collectedAmbientIds.length })}
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {collectedAmbientIds.map((aid) => {
                      const item = ALL_V7_AMBIENT_ITEMS[aid];
                      if (!item) return null;
                      const locRoom = CAMPAIGN_ROOMS[item.roomId]
                        ? roomText(item.roomId).name
                        : item.roomId;
                      return (
                        <div
                          key={aid}
                          className="p-3 archival-well text-xs"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-medium text-[#ece5d5]">
                              {localizeText(item.name)}
                            </span>
                            <span className="text-[10px] text-[#9e9a8f]">{locRoom}</span>
                          </div>
                          <p className="text-[11px] text-[#b8b3a4] mt-1 prose-archival">
                            {localizeText(item.description)}
                          </p>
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
              <div className="relative flex flex-wrap items-center justify-between gap-4 p-4 archival-plate-brass">
                <CornerBrackets size={8} color="#d6ad63" inset={2} />
                <div className="flex-1 min-w-[260px] text-xs sm:text-[13px] text-[#e2dac6] prose-archival">
                  {t('modal.collectiblesIntroPrefix')}
                  <strong className="text-[#f2cc78] mx-1">
                    {t('modal.collectiblesIntroArchive')}
                  </strong>
                  {t('modal.collectiblesIntroSuffix')}
                </div>
                <button
                  type="button"
                  onClick={() => {
                    onJumpRoom('room_99_archive');
                    onClose();
                  }}
                  className="px-4 min-h-[44px] archival-btn-brass text-xs text-[#fbf2dc] font-medium tracking-wide cursor-pointer shrink-0"
                >
                  {t('modal.gotoArchiveBtn')}
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                {COLLECTIBLE_ORDER.map((cid) => {
                  const meta = COLLECTIBLES_META[cid];
                  const locRelic = collectibleText(cid);
                  const owned = state.collectibles.includes(cid);
                  const placed = state.placedCollectibles.includes(cid);
                  const locRoom = roomText(meta.roomId);
                  const locLvl = levelText(meta.levelId);

                  return (
                    <div
                      key={cid}
                      className={`relative p-4 border flex flex-col gap-2.5 ${
                        placed
                          ? 'archival-plate-brass'
                          : owned
                            ? 'bg-gradient-to-b from-[#1e2420] to-[#151a17] border-[#6b786e]'
                            : 'bg-[#121614] border-[#2c322e]'
                      }`}
                    >
                      <CornerBrackets
                        size={7}
                        color={placed ? '#e5be70' : owned ? '#8fa394' : '#4a514c'}
                        inset={2}
                      />

                      <div className="flex items-start justify-between gap-3">
                        <div className="flex items-center gap-3">
                          <div
                            className={`relative w-12 h-12 flex items-center justify-center archival-well shrink-0 ${
                              placed ? 'border-[#c49c4d]' : owned ? 'border-[#647367]' : ''
                            }`}
                          >
                            <RelicIconSvg
                              shape={meta.relicShape}
                              className={`w-7 h-7 ${owned ? 'opacity-100' : 'opacity-45'}`}
                            />
                          </div>
                          <div>
                            <div className="text-[11px] font-mono-tabular text-[#d4b06a]">
                              {t('modal.relicNumber', {
                                index: meta.index,
                                level: locLvl.shortName,
                              })}
                            </div>
                            <h3 className="font-display-serif text-sm sm:text-[15px] font-bold text-[#f4eee0] mt-0.5">
                              {owned ? locRelic.name : t('modal.relicUnknown')}
                            </h3>
                          </div>
                        </div>
                        <span
                          className={`font-mono-tabular text-[11px] shrink-0 ${
                            placed
                              ? 'text-[#f2d080]'
                              : owned
                                ? 'text-[#9fd6a4]'
                                : 'text-[#8c887d]'
                          }`}
                        >
                          {placed
                            ? t('modal.relicPlaced')
                            : owned
                              ? t('modal.relicOwned')
                              : t('modal.relicMissing')}
                        </span>
                      </div>

                      <div className="text-xs text-[#cac3b4] prose-archival">
                        {owned
                          ? locRelic.description
                          : t('modal.relicLocation', {
                              level: locLvl.name,
                              room: locRoom.name,
                              role: locRoom.role,
                            })}
                      </div>

                      {owned && (
                        <div className="mt-0.5 pt-2.5 border-t border-[#393d35] text-xs text-[#e5c88c] prose-archival">
                          {locRelic.loreText}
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
                            className="px-3.5 min-h-[44px] sm:min-h-[38px] archival-btn text-[11px] text-[#ded9cc] cursor-pointer"
                          >
                            {t('modal.gotoRoomBtn', { room: locRoom.name })}
                          </button>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {activeTab === 'deduction' && (
            <DeductionBoardView
              gameState={state}
              onJumpToRoom={(roomId) => {
                onJumpRoom(roomId);
                onClose();
              }}
            />
          )}

          {activeTab === 'audit' && (() => {
            const report = buildCampaignAuditReport(state);
            return (
              <div className="flex flex-col gap-4" data-testid="notebook-audit-panel">
                <div className="archival-well p-3.5 flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <div className="text-[11px] font-mono-tabular uppercase tracking-wider text-[#d8b166]">
                      {language === 'en' ? 'CAMPAIGN MASTERY SCORE' : '全戰役精通完成度'}
                    </div>
                    <div className="font-display-serif text-xl font-bold text-[#faf2df] mt-0.5">
                      {report.masteryPct}%
                    </div>
                  </div>
                  <div className="flex flex-wrap gap-3 font-mono-tabular text-xs text-[#cfc8b8]">
                    <span>{report.totalVisited}/{report.totalRooms} {language === 'en' ? 'Rooms' : '房'}</span>
                    <span>{report.totalCluesFound}/{report.totalClues} {language === 'en' ? 'Clues' : '線索'}</span>
                    <span>{report.totalNichesOpened}/{report.totalNiches} {language === 'en' ? 'Niches' : '暗格'}</span>
                    <span>{state.collectibles.length}/6 {language === 'en' ? 'Relics' : '證物'}</span>
                  </div>
                </div>

                {/* Field Investigation Bookmarks */}
                <div className="archival-well p-3 flex flex-col gap-2">
                  <div className="flex items-center justify-between gap-2">
                    {/* v1.3.0 Mastery Rank & Speedrun Splits */}
                  {(() => {
                    const rankRes = computeCampaignRank({
                      elapsedSeconds: state.elapsedSeconds,
                      masteryPct: report.masteryPct,
                      relicsCount: state.collectibles.length,
                      hintsUsed,
                    });
                    return (
                      <div className="bg-[#121614] border border-[#303833] p-3.5 flex flex-col gap-2">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="flex items-center gap-2">
                            <span className="text-xs font-semibold text-[#eee6d6]">
                              {language === 'en'
                                ? 'Projected Investigation Rank & Chapter Splits'
                                : language === 'ja'
                                  ? '評価ランク＆チャプター区間タイム'
                                  : language === 'zh-Hans'
                                    ? '当前战役评级与速通分段记录'
                                    : '當前戰役評級與速通分段紀錄'}
                            </span>
                            <span className="px-2 py-0.5 border border-[#cfa358] bg-[#2a2216] font-mono-tabular text-xs font-bold text-[#f3cf82]">
                              RANK {rankRes.rank} ({rankRes.score})
                            </span>
                          </div>
                          <span className="text-[11px] font-mono-tabular text-[#9b968a]">
                            {language === 'en' ? 'F4 Split HUD' : language === 'ja' ? 'F4 タイマー表示' : 'F4 切換計時微條'}
                          </span>
                        </div>
                        {chapterSplits.length > 0 && (
                          <div className="flex flex-wrap gap-1.5">
                            {chapterSplits.map((sp) => {
                              const pb = bestSplits[sp.levelId];
                              return (
                                <div
                                  key={sp.levelId}
                                  className="px-2.5 py-1 bg-[#171c19] border border-[#2d3530] text-[11px] font-mono-tabular text-[#d9d2c2] flex items-center gap-1.5"
                                >
                                  <span className="text-[#d1a95e] font-semibold">{sp.levelId}</span>
                                  <span>{formatSplitTime(sp.arrivedAtSec)}</span>
                                  {pb !== undefined && (
                                    <span className="text-[10px] text-[#7ec496]">PB {formatSplitTime(pb)}</span>
                                  )}
                                </div>
                              );
                            })}
                          </div>
                        )}
                      </div>
                    );
                  })()}

<div className="flex items-center gap-1.5 text-xs font-semibold text-[#e8c273]">
                      <BookmarkIcon className="w-3.5 h-3.5" />
                      <span>
                        {language === 'en'
                          ? `Pinned Field Bookmarks (${fieldBookmarks.length}/6)`
                          : language === 'ja'
                            ? `現場調査ブックマーク (${fieldBookmarks.length}/6)`
                            : `現場調查書籤 (${fieldBookmarks.length}/6)`}
                      </span>
                    </div>
                    <span className="font-mono-tabular text-[10px] text-[#9e988a]">
                      {language === 'en' ? 'Press B in-game to pin' : '探索中按 B 鍵快速標記'}
                    </span>
                  </div>
                  {fieldBookmarks.length === 0 ? (
                    <p className="text-[11px] text-[#8d887c]">
                      {language === 'en'
                        ? 'No field bookmarks pinned yet. Press B while exploring to save a room & compass bearing.'
                        : '尚未標記任何現場書籤。探索期間按 B 鍵即可記錄目前房間與羅盤方位，隨時一鍵返回。'}
                    </p>
                  ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                      {fieldBookmarks.map((bm) => {
                        const rLoc = roomText(bm.roomId);
                        return (
                          <div
                            key={bm.id}
                            className="px-2.5 py-2 bg-[#121614] border border-[#303834] flex items-center justify-between gap-2 text-[11px]"
                          >
                            <div className="min-w-0">
                              <div className="text-[#f0e9d9] font-medium truncate">
                                {rLoc.name} · {String(bm.bearingDeg).padStart(3, '0')}°
                              </div>
                              {bm.note && (
                                <div className="text-[10px] text-[#9b968a] truncate">{bm.note}</div>
                              )}
                            </div>
                            <div className="flex items-center gap-1 shrink-0">
                              <button
                                type="button"
                                onClick={() => {
                                  onJumpRoom(bm.roomId);
                                  onClose();
                                }}
                                className="px-2 py-1 archival-btn text-[10px] text-[#e6dfd0] cursor-pointer"
                              >
                                {language === 'en' ? 'Go' : '前往'}
                              </button>
                              {onDeleteBookmark && (
                                <button
                                  type="button"
                                  onClick={() => onDeleteBookmark(bm.id)}
                                  className="px-1.5 py-1 bg-[#2b1a18] hover:bg-[#3f231f] border border-[#6e3d36] text-[10px] text-[#e8b8b0] cursor-pointer"
                                >
                                  ×
                                </button>
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {report.chapters.map((ch) => {
                    const locLvl = levelText(ch.levelId);
                    const chRooms = Object.values(report.rooms).filter((r) => r.levelId === ch.levelId);
                    return (
                      <div key={ch.levelId} className="archival-well p-3 flex flex-col gap-2">
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-display-serif text-sm font-semibold text-[#f3ecdd]">
                            {locLvl.shortName} · {locLvl.name}
                          </span>
                          <span className="font-mono-tabular text-xs text-[#e3b868]">
                            {ch.completionPct}%
                          </span>
                        </div>
                        <div className="w-full h-1.5 bg-[#1e2421] overflow-hidden">
                          <div
                            className="h-full bg-[#cfa255] origin-left"
                            style={{ transform: `scaleX(${ch.completionPct / 100})` }}
                          />
                        </div>
                        <div className="flex flex-col gap-1 mt-1">
                          {chRooms.map((r) => {
                            const rLoc = roomText(r.roomId);
                            return (
                              <div
                                key={r.roomId}
                                className="flex items-center justify-between gap-2 text-[11px] py-1 border-t border-[#252c28]"
                              >
                                <div className="flex items-center gap-1.5 min-w-0">
                                  {r.isFullyCleared ? (
                                    <CheckSealIcon className="w-3.5 h-3.5 text-[#8fd4a4] shrink-0" />
                                  ) : (
                                    <span className={`w-2 h-2 rounded-full shrink-0 ${r.visited ? 'bg-[#d9ac5e]' : 'bg-[#3c433e]'}`} />
                                  )}
                                  <span className={`truncate ${r.visited ? 'text-[#e8e2d4]' : 'text-[#7c786e]'}`}>
                                    {rLoc.name}
                                  </span>
                                </div>
                                <div className="flex items-center gap-2 shrink-0 font-mono-tabular text-[10px] text-[#b3ad9e]">
                                  <span>{r.cluesFound}/{r.cluesTotal}</span>
                                  <span>{r.nichesOpened}/{r.nichesTotal}</span>
                                  {r.visited && r.roomId !== state.currentRoom && (
                                    <button
                                      type="button"
                                      onClick={() => {
                                        onJumpRoom(r.roomId);
                                        onClose();
                                      }}
                                      className="px-1.5 py-0.5 archival-btn text-[10px] text-[#e6dfd0] cursor-pointer"
                                    >
                                      {language === 'en' ? 'Go' : '前往'}
                                    </button>
                                  )}
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })()}

          {activeTab === 'timeline' && (
            <div data-testid="notebook-timeline-panel">
              <CaseTimelineView
                state={state}
                language={language}
                onJumpToChapter={(lvl) => {
                  onOpenChapter?.(lvl);
                }}
              />
            </div>
          )}

          {activeTab === 'matrix' && (
            <div data-testid="notebook-matrix-panel">
              <EvidenceMatrixView
                state={state}
                language={language}
                onJumpToChapter={(lvl) => {
                  onOpenChapter?.(lvl);
                }}
              />
            </div>
          )}

          {activeTab === 'notes' && (() => {
            const curRoomLabel = roomText(state.currentRoom).name;
            const handleSubmitNote = (e: React.FormEvent) => {
              e.preventDefault();
              const res = addFieldNote(fieldNotes, noteDraft, curRoomLabel);
              if (res.added) {
                setFieldNotes(res.notes);
                setNoteDraft('');
                onPlayUiSfx?.('paper_note');
                onCreateNote?.();
              }
            };
            return (
              <div className="flex flex-col gap-3.5" data-testid="notebook-notes-panel">
                <div className="archival-well p-3 flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <NotePadIcon className="w-4 h-4 text-[#e5be70]" />
                    <span className="text-sm font-semibold text-[#f3ecdd]">
                      {language === 'en'
                        ? 'Detective Field Scratchpad'
                        : language === 'ja'
                          ? '現場調査メモ帳'
                          : language === 'zh-Hans'
                            ? '侦探调查便笺'
                            : '偵探調查便箋'}
                    </span>
                  </div>
                  <div className="flex items-center gap-2 text-[11px] font-mono-tabular text-[#b8b1a1]">
                    <span>
                      {fieldNotes.length}/{MAX_FIELD_NOTES}
                    </span>
                    {fieldNotes.length > 0 && (
                      <button
                        type="button"
                        onClick={() => setFieldNotes(clearFieldNotes())}
                        className="px-2 py-0.5 border border-[#4a3530] bg-[#211514] text-[#e09d8f] hover:bg-[#311d1b] cursor-pointer"
                      >
                        {language === 'en' ? 'Clear All' : language === 'ja' ? '全消去' : '清空全部'}
                      </button>
                    )}
                  </div>
                </div>

                <form onSubmit={handleSubmitNote} className="flex flex-col sm:flex-row gap-2">
                  <input
                    type="text"
                    data-testid="field-note-input"
                    value={noteDraft}
                    maxLength={MAX_FIELD_NOTE_LENGTH}
                    onChange={(e) => setNoteDraft(e.target.value)}
                    onKeyDown={(e) => {
                      e.stopPropagation();
                      e.nativeEvent.stopImmediatePropagation();
                    }}
                    placeholder={
                      language === 'en'
                        ? `Jot down codes, clues, or leads in ${curRoomLabel}...`
                        : language === 'ja'
                          ? `${curRoomLabel} の暗証番号や暗号メモを記録...`
                          : language === 'zh-Hans'
                            ? `记录在「${curRoomLabel}」发现的密码、暗码或推理...`
                            : `記錄在「${curRoomLabel}」發現的密碼、暗碼或推理...`
                    }
                    className="flex-1 px-3 py-2.5 bg-[#0e1210] border border-[#3d443f] focus:border-[#d5a95c] focus:outline-none text-xs sm:text-sm text-[#f4eee0] placeholder:text-[#7c786e]"
                  />
                  <button
                    type="submit"
                    data-testid="field-note-add-btn"
                    disabled={noteDraft.trim().length === 0}
                    className="px-4 py-2.5 archival-btn-brass text-xs font-medium text-[#faf1dc] cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed shrink-0"
                  >
                    {language === 'en' ? 'Add Note' : language === 'ja' ? '記録する' : language === 'zh-Hans' ? '新增便笺' : '新增便箋'}
                  </button>
                </form>

                {fieldNotes.length === 0 ? (
                  <div className="p-8 text-center text-xs text-[#9b968a] border border-dashed border-[#343b36] bg-[#101412]/70">
                    <TimelineIcon className="w-5 h-5 mx-auto mb-2 text-[#6b726d]" />
                    {language === 'en'
                      ? 'No field notes yet. Save door codes, UV cipher clues, or suspect leads here.'
                      : language === 'ja'
                        ? 'まだメモがありません。暗証番号や紫外線暗号をここに記録できます。'
                        : language === 'zh-Hans'
                          ? '尚未记录便笺。随时在此记下门锁密码、紫外墙面暗码或推演线索。'
                          : '尚未記錄便箋。隨時在此記下門鎖密碼、紫外牆面暗碼或推演線索。'}
                  </div>
                ) : (
                  <div className="flex flex-col gap-2">
                    {fieldNotes.map((note) => (
                      <div
                        key={note.id}
                        data-testid="field-note-card"
                        className={`p-3 border flex items-start justify-between gap-3 ${
                          note.pinned
                            ? 'bg-[#1c221d] border-[#cfa358]/80 text-[#f7f0e1]'
                            : 'bg-[#131715] border-[#2c332f] text-[#e0dad0]'
                        }`}
                      >
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-2 text-[10px] font-mono-tabular text-[#b8a57e] mb-1">
                            {note.roomLabel && (
                              <span className="px-1.5 py-0.5 bg-[#0e1210] border border-[#3a423d]">
                                {note.roomLabel}
                              </span>
                            )}
                            {note.pinned && (
                              <span className="px-1.5 py-0.5 bg-[#332714] border border-[#cfa358]/60 text-[#f3cf82]">
                                {language === 'en' ? 'PINNED' : '置頂'}
                              </span>
                            )}
                          </div>
                          <p className="text-xs sm:text-sm leading-relaxed break-words">{note.text}</p>
                        </div>
                        <div className="flex items-center gap-1.5 shrink-0">
                          <button
                            type="button"
                            onClick={() => setFieldNotes(togglePinFieldNote(fieldNotes, note.id))}
                            className="px-2 py-1 text-[11px] archival-btn text-[#d8c89e] cursor-pointer"
                          >
                            {note.pinned
                              ? language === 'en' ? 'Unpin' : '取消置頂'
                              : language === 'en' ? 'Pin' : '置頂'}
                          </button>
                          <button
                            type="button"
                            onClick={() => setFieldNotes(deleteFieldNote(fieldNotes, note.id))}
                            className="px-2 py-1 text-[11px] border border-[#4a3530] bg-[#1e1413] text-[#d8988a] hover:bg-[#2d1c1a] cursor-pointer"
                          >
                            {language === 'en' ? 'Del' : '刪除'}
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            );
          })()}

          {activeTab === 'achievements' && (() => {
            const unlockedSet = new Set(unlockedAchievements);
            return (
              <div className="flex flex-col gap-3" data-testid="notebook-achievements-panel">
                <div className="archival-well p-3 flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2 text-sm font-semibold text-[#f3ecdd]">
                    <MedalIcon className="w-4 h-4 text-[#e5be70]" />
                    <span>
                      {language === 'en'
                        ? `Unlocked ${unlockedAchievements.length} / ${ACHIEVEMENTS.length} Campaign Medals`
                        : `已解鎖 ${unlockedAchievements.length} / ${ACHIEVEMENTS.length} 枚戰役勳章`}
                    </span>
                  </div>
                  <span className="font-mono-tabular text-xs text-[#e3b868]">
                    {Math.round((unlockedAchievements.length / ACHIEVEMENTS.length) * 100)}%
                  </span>
                </div>

                <div className="flex flex-wrap items-center gap-1.5">
                  {(
                    [
                      ['all', language === 'en' ? 'All' : '全部'],
                      ['exploration', language === 'en' ? 'Exploration' : '探索'],
                      ['investigation', language === 'en' ? 'Investigation' : '鑑識'],
                      ['stealth', language === 'en' ? 'Stealth' : '潛行'],
                      ['mastery', language === 'en' ? 'Mastery' : '精通'],
                      ['endings', language === 'en' ? 'Endings' : '結局'],
                    ] as const
                  ).map(([catId, catLabel]) => (
                    <button
                      key={catId}
                      type="button"
                      onClick={() => setAchCategory(catId)}
                      className={`px-2.5 py-1 text-[11px] border cursor-pointer transition-colors ${
                        achCategory === catId
                          ? 'archival-btn-brass text-[#faf1dc]'
                          : 'bg-[#121614] border-[#2c332f] text-[#9c978a] hover:text-[#e6dfd0]'
                      }`}
                    >
                      {catLabel}
                    </button>
                  ))}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {ACHIEVEMENTS.filter((a) => achCategory === 'all' || a.category === achCategory).map((ach) => {
                    const isUnlocked = unlockedSet.has(ach.id);
                    const loc = getAchievementText(ach, language);
                    const tierColor =
                      ach.tier === 'gold'
                        ? 'text-[#f2cf7e]'
                        : ach.tier === 'silver'
                          ? 'text-[#cfd8df]'
                          : 'text-[#d9a273]';
                    return (
                      <div
                        key={ach.id}
                        className={`p-3 border flex items-start gap-3 ${
                          isUnlocked
                            ? 'bg-gradient-to-b from-[#242c27] to-[#171d1a] border-[#b89254]/80 text-[#f3ecdd]'
                            : 'bg-[#121614] border-[#282e2b] text-[#7e7a6f]'
                        }`}
                      >
                        <MedalIcon className={`w-5 h-5 mt-0.5 shrink-0 ${isUnlocked ? tierColor : 'opacity-35'}`} />
                        <div className="min-w-0">
                          <div className="text-xs font-semibold truncate">{loc.title}</div>
                          <div className="text-[11px] opacity-85 mt-0.5 leading-snug">{loc.description}</div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })()}

          {activeTab === 'production' && (
            <Suspense
              fallback={
                <div className="p-10 text-center text-xs text-[#b5afa0] archival-well">
                  {t('modal.loadingProduction')}
                </div>
              }
            >
              <ProductionSpecPanel
                onJumpRoom={(rId) => {
                  onJumpRoom(rId);
                  onClose();
                }}
                onAuditionMusicTrack={onAuditionMusicTrack}
                onAuditionAmbienceBed={onAuditionAmbienceBed}
                onAuditionSfx={onAuditionSfx}
              />
            </Suspense>
          )}
        </div>
      </div>
    </div>
  );
};
