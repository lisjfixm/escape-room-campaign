/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */
import React, { Suspense, useCallback, useEffect, useRef, useState } from 'react';
import {
  combineItems,
  createInitialState,
  interactWithObject,
  submitKeypadCode,
} from './game/gameState';
import {
  clearSavedCampaignProgress,
  enterCampaignRoom,
  loadSavedCampaignPatch,
  saveCampaignProgress,
  selectCampaignChapter,
  submitCampaignKeypad,
} from './game/campaignState';
import { GameState, ItemId, LevelId, RoomId } from './game/types';
import { CAMPAIGN_ROOMS, getLevelMeta } from './game/campaignData';
import {
  getProgressiveHint,
  HintTier,
  ProgressiveHintResult,
} from './game/hintEngine';
import {
  loadUserSettings,
  saveUserSettings,
  UserSettings,
} from './game/settings';
import type { EngineHoverInfo, InspectViewState, PrisonEngine } from './engine/PrisonEngine';
import { PrisonAudioEngine } from './engine/audio';
import {
  getLocalizedLevel,
  getLocalizedRoom,
  localizeDynamicText,
  t as translate,
} from './game/i18n';
import { planNextAutoPlayStep } from './game/autoPlayPlanner';
import { I18nProvider } from './game/i18nContext';
import { ChapterArrivalSpec, resolveChapterArrival } from './game/chapterArrival';
import { TitleOverlay } from './components/TitleOverlay';
import { GameHud } from './components/GameHud';
import { ChapterArrivalBanner } from './components/ChapterArrivalBanner';
import { LoadingEscapementSvg, RetryIcon } from './components/Icons';
import { BrassRule, CornerBrackets } from './components/UiOrnament';

const InspectModal = React.lazy(() =>
  import('./components/InspectModal').then((m) => ({ default: m.InspectModal })),
);
const InspectOverlay = React.lazy(() =>
  import('./components/InspectOverlay').then((m) => ({ default: m.InspectOverlay })),
);
const StatusModal = React.lazy(() =>
  import('./components/StatusModal').then((m) => ({ default: m.StatusModal })),
);
const ChapterSelectModal = React.lazy(() =>
  import('./components/ChapterSelectModal').then((m) => ({ default: m.ChapterSelectModal })),
);

function shouldAutostart(): boolean {
  if (typeof window === 'undefined') return false;
  const params = new URLSearchParams(window.location.search);
  return params.get('autostart') === '1';
}

export default function App() {
  const [gameState, setGameState] = useState<GameState>(() =>
    createInitialState(shouldAutostart()),
  );
  const [hasSavedProgress, setHasSavedProgress] = useState<boolean>(
    () => loadSavedCampaignPatch() !== null,
  );
  const [settings, setSettings] = useState<UserSettings>(() => loadUserSettings());
  const [hoverTarget, setHoverTarget] = useState<EngineHoverInfo | null>(null);
  const [inspectView, setInspectView] = useState<InspectViewState | null>(null);
  const [activeHint, setActiveHint] = useState<ProgressiveHintResult | null>(null);
  const [dockCollapsed, setDockCollapsed] = useState(false);
  const [dangerInfo, setDangerInfo] = useState({ inDanger: false, label: '', ratio: 0 });
  const [loadingInfo, setLoadingInfo] = useState<{
    loading: boolean;
    label: string;
    error: string | null;
  }>({ loading: false, label: '', error: null });
  const [autoPlayEnabled, setAutoPlayEnabled] = useState(false);
  const [autoPlayStepKey, setAutoPlayStepKey] = useState<string | null>(null);
  const [chapterArrival, setChapterArrival] = useState<{
    spec: ChapterArrivalSpec;
    exiting: boolean;
  } | null>(null);
  const [headingDeg, setHeadingDeg] = useState(0);
  const autoPlaySpeed = settings.autoPlaySpeed;
  const autoPlayCollectRelics = settings.autoPlayCollectRelics;

  const mountRef = useRef<HTMLDivElement | null>(null);
  const engineRef = useRef<PrisonEngine | null>(null);
  const audioRef = useRef<PrisonAudioEngine | null>(null);
  const stateRef = useRef<GameState>(gameState);
  stateRef.current = gameState;
  const inspectRef = useRef<InspectViewState | null>(inspectView);
  inspectRef.current = inspectView;
  const settingsRef = useRef<UserSettings>(settings);
  settingsRef.current = settings;
  const autoPlayEnabledRef = useRef(autoPlayEnabled);
  autoPlayEnabledRef.current = autoPlayEnabled;
  const lastAutoSeqRef = useRef(-1);
  const lastAutoRoomRef = useRef<RoomId | null>(null);
  const prevArrivalPhaseRef = useRef<GameState['phase'] | null>(null);
  const prevArrivalLevelRef = useRef<LevelId | null>(null);
  const arrivalTimersRef = useRef<{ fade?: number; clear?: number }>({});

  // Sync user settings to localStorage, audio engine, 3D engine, and document lang/title
  useEffect(() => {
    saveUserSettings(settings);
    audioRef.current?.applySettings(settings);
    engineRef.current?.applySettings(settings);
    if (typeof document !== 'undefined') {
      document.documentElement.lang = settings.language;
      document.title = translate(settings.language, 'app.pageTitle');
    }
    setActiveHint((prev) =>
      prev ? getProgressiveHint(stateRef.current, prev.tier, settings.language) : null,
    );
  }, [settings]);

  const updateSettings = useCallback((patch: Partial<UserSettings>) => {
    setSettings((prev) => ({ ...prev, ...patch }));
  }, []);

  // Trigger non-blocking Chapter Arrival Plate on entering a new chapter
  const currentChapterId: LevelId = CAMPAIGN_ROOMS[gameState.currentRoom]?.levelId ?? 'L1';
  useEffect(() => {
    const reducedMotion =
      typeof window !== 'undefined' &&
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const spec = resolveChapterArrival({
      prevPhase: prevArrivalPhaseRef.current,
      nextPhase: gameState.phase,
      prevLevel: prevArrivalLevelRef.current,
      nextLevel: currentChapterId,
      reducedMotion,
    });

    prevArrivalPhaseRef.current = gameState.phase;
    prevArrivalLevelRef.current = currentChapterId;

    if (gameState.phase !== 'playing') {
      setChapterArrival(null);
      return;
    }

    if (spec) {
      setChapterArrival({ spec, exiting: false });
    }
  }, [gameState.phase, currentChapterId]);

  // Start the fade/dismiss timers only after the room finishes loading so slow devices still see the full card
  const arrivalSpec = chapterArrival?.spec ?? null;
  useEffect(() => {
    if (arrivalTimersRef.current.fade) window.clearTimeout(arrivalTimersRef.current.fade);
    if (arrivalTimersRef.current.clear) window.clearTimeout(arrivalTimersRef.current.clear);

    if (!arrivalSpec || loadingInfo.loading || gameState.phase !== 'playing') {
      return;
    }

    arrivalTimersRef.current.fade = window.setTimeout(() => {
      setChapterArrival((cur) =>
        cur && cur.spec === arrivalSpec ? { ...cur, exiting: true } : cur,
      );
    }, Math.max(250, arrivalSpec.durationMs - arrivalSpec.fadeMs));

    arrivalTimersRef.current.clear = window.setTimeout(() => {
      setChapterArrival((cur) => (cur && cur.spec === arrivalSpec ? null : cur));
    }, arrivalSpec.durationMs);

    return () => {
      if (arrivalTimersRef.current.fade) window.clearTimeout(arrivalTimersRef.current.fade);
      if (arrivalTimersRef.current.clear) window.clearTimeout(arrivalTimersRef.current.clear);
    };
  }, [arrivalSpec, loadingInfo.loading, gameState.phase]);

  // Sync body[data-state], WebGL engine, and 4-layer 10-track chapter/ending audio context
  useEffect(() => {
    document.body.dataset.state = gameState.phase;
    const roomMeta = CAMPAIGN_ROOMS[gameState.currentRoom];
    if (audioRef.current) {
      const shouldPauseAudio =
        gameState.phase === 'paused' ||
        (gameState.phase === 'gameover' && gameState.endingType === null);
      audioRef.current.setPaused(shouldPauseAudio);

      if (gameState.phase === 'title') {
        audioRef.current.setMusicTrack('title', false);
      } else if (gameState.phase === 'gameover' && gameState.endingType === 'normal') {
        audioRef.current.setMusicTrack('ending_normal', false);
      } else if (gameState.phase === 'gameover' && gameState.endingType === 'true') {
        audioRef.current.setMusicTrack('ending_true', false);
      } else if (roomMeta) {
        const waterDrained =
          roomMeta.levelId === 'L2' &&
          (gameState.campaignObjects[`${gameState.currentRoom}__mech`] === 'active' ||
            gameState.campaignObjects['room_12_pump__mech'] === 'active');
        const tensionBoost =
          gameState.endingType === 'true'
            ? 0.9
            : gameState.currentRoom === 'room_57_gate'
              ? 0.85
              : dangerInfo.inDanger
                ? 0.65
                : 0;
        audioRef.current.setRoomContext(roomMeta.levelId, gameState.currentRoom, {
          tensionBoost,
          waterDrained,
        });
      }
    }
    if (engineRef.current) {
      engineRef.current.syncState(gameState);
    }
  }, [gameState, dangerInfo.inDanger]);

  // Reset active progressive hint whenever player enters a new room or advances puzzle state
  useEffect(() => {
    setActiveHint(null);
  }, [
    gameState.currentRoom,
    gameState.inventory.length,
    gameState.campaignItems.length,
    gameState.campaignObjects,
    gameState.objects,
  ]);

  // Persist campaign progress (schema backward-compatible with v0.5 save key)
  useEffect(() => {
    if (gameState.phase === 'playing') {
      saveCampaignProgress(gameState);
      setHasSavedProgress(true);
    }
  }, [
    gameState.phase,
    gameState.currentRoom,
    gameState.visitedRooms,
    gameState.inventory,
    gameState.campaignItems,
    gameState.ambientItems,
    gameState.openedNiches,
    gameState.discoveredClues,
    gameState.campaignClues,
    gameState.collectibles,
    gameState.placedCollectibles,
    gameState.campaignObjects,
    gameState.objects,
    gameState.clearedLevels,
  ]);

  const handleInteract = useCallback((objectId: string) => {
    setGameState((prev) => {
      if (prev.phase !== 'playing' || prev.activeModal) return prev;
      const result = interactWithObject(prev, objectId);
      if (result.sound && audioRef.current) {
        audioRef.current.play(result.sound);
      }
      return result.state;
    });
  }, []);

  // Dynamically import Three.js PrisonEngine on mount to keep initial screen JS lean (<300KB gzip)
  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;
    let cancelled = false;

    const audio = new PrisonAudioEngine();
    audio.applySettings(settingsRef.current);
    audioRef.current = audio;

    // Queue initial track without autoplaying; AudioContext initializes only on first user gesture
    const initialState = stateRef.current;
    if (initialState.phase === 'title') {
      audio.setMusicTrack('title', false);
    } else {
      const initialRoom = CAMPAIGN_ROOMS[initialState.currentRoom];
      if (initialRoom) {
        audio.setRoomContext(initialRoom.levelId, initialState.currentRoom);
      }
    }

    const handleFirstGesture = () => {
      if (cancelled) return;
      audio.unlockFromGesture();
      window.removeEventListener('pointerdown', handleFirstGesture);
      window.removeEventListener('keydown', handleFirstGesture);
    };
    window.addEventListener('pointerdown', handleFirstGesture, { passive: true });
    window.addEventListener('keydown', handleFirstGesture, { passive: true });

    setLoadingInfo({
      loading: true,
      label: translate(settingsRef.current.language, 'app.loadingInit'),
      error: null,
    });

    import('./engine/PrisonEngine')
      .then(({ PrisonEngine: EngineClass }) => {
        if (cancelled || !mountRef.current) return;
        const engine = new EngineClass(mountRef.current, stateRef.current, {
          onInteract: (objectId) => handleInteract(objectId),
          onAutopilotArrived: (objectId) => {
            if (!autoPlayEnabledRef.current) return;
            handleInteract(objectId);
          },
          onHoverChange: (hover) => setHoverTarget(hover),
          onHeadingChange: (bearingDeg) => setHeadingDeg(bearingDeg),
          onInspectChange: (inspect) => {
            const prevInspect = inspectRef.current;
            setInspectView(inspect);
            if (inspect && (!prevInspect || prevInspect.spec.id !== inspect.spec.id)) {
              audio.play('paper');
              const clueId = inspect.spec.recordClueId;
              if (clueId) {
                setGameState((prev) => {
                  if (prev.discoveredClues.includes(clueId)) return prev;
                  return {
                    ...prev,
                    discoveredClues: [...prev.discoveredClues, clueId],
                  };
                });
              }
            }
          },
          onStepSound: (roomId) => {
            const co = stateRef.current.campaignObjects;
            const waterDrained =
              co['room_12_pump__mech'] === 'active' ||
              (Boolean(CAMPAIGN_ROOMS[roomId]?.mechanism?.lowersWater) &&
                co[`${roomId}__mech`] === 'active');
            audio.playFootstepForRoom(roomId, { waterDrained });
          },
          onDangerState: (inDanger, label, ratio) => setDangerInfo({ inDanger, label, ratio }),
          onCaughtByLight: (roomId) => {
            audio.play('alarm');
            const lang = settingsRef.current.language;
            setGameState((prev) => ({
              ...prev,
              alertsTriggered: prev.alertsTriggered + 1,
              lastMessage: translate(
                lang,
                roomId === 'room_02_corridor' ? 'app.caughtCorridor' : 'app.caughtYard',
              ),
              messageSeq: prev.messageSeq + 1,
            }));
          },
          onTickSecond: (sec) => {
            setGameState((prev) =>
              prev.phase === 'playing'
                ? { ...prev, elapsedSeconds: prev.elapsedSeconds + sec }
                : prev,
            );
          },
          onLoadingChange: (loading, label, error) => {
            setLoadingInfo({ loading, label, error });
          },
          onSeamlessRoomTransition: (targetRoom, entryPortalId, isLevelExit, fromRoom) => {
            setDangerInfo({ inDanger: false, label: '', ratio: 0 });
            setHoverTarget(null);
            if (isLevelExit) {
              audio.play('door_heavy');
            } else {
              const co = stateRef.current.campaignObjects;
              const waterDrained =
                co['room_12_pump__mech'] === 'active' ||
                (Boolean(CAMPAIGN_ROOMS[targetRoom]?.mechanism?.lowersWater) &&
                  co[`${targetRoom}__mech`] === 'active');
              audio.playFootstepForRoom(targetRoom, { waterDrained });
            }
            setGameState((prev) => {
              if (prev.phase !== 'playing' || prev.currentRoom === targetRoom) return prev;
              const fromMeta = CAMPAIGN_ROOMS[fromRoom];
              const destMeta = CAMPAIGN_ROOMS[targetRoom];
              const clearedLevels =
                isLevelExit && fromMeta && !prev.clearedLevels.includes(fromMeta.levelId)
                  ? [...prev.clearedLevels, fromMeta.levelId]
                  : prev.clearedLevels;
              const destLvl = destMeta ? getLevelMeta(destMeta.levelId) : null;
              const msg =
                isLevelExit && destLvl && destMeta
                  ? `已進入【${destLvl.name}】——${destMeta.name}。`
                  : destMeta
                    ? `進入「${destMeta.name}」。`
                    : undefined;
              return enterCampaignRoom(
                { ...prev, clearedLevels },
                targetRoom,
                entryPortalId,
                msg,
              );
            });
          },
        }, settingsRef.current);
        engineRef.current = engine;
      })
      .catch((err) => {
        if (cancelled) return;
        const lang = settingsRef.current.language;
        setLoadingInfo({
          loading: true,
          label: translate(lang, 'app.loadingFailed'),
          error:
            err instanceof Error
              ? err.message
              : translate(lang, 'app.loadingFailedDetail'),
        });
      });

    return () => {
      cancelled = true;
      window.removeEventListener('pointerdown', handleFirstGesture);
      window.removeEventListener('keydown', handleFirstGesture);
      engineRef.current?.dispose();
      engineRef.current = null;
      audio.dispose();
      audioRef.current = null;
    };
  }, [handleInteract]);

  // Handlers
  const startGame = useCallback(() => {
    document.body.dataset.state = 'playing';
    audioRef.current?.startAmbience();
    audioRef.current?.play('metal_open');
    setDangerInfo({ inDanger: false, label: '', ratio: 0 });
    setGameState((prev) =>
      prev.phase === 'gameover'
        ? createInitialState(true)
        : { ...prev, phase: 'playing', activeModal: null },
    );
  }, []);

  const continueSavedGame = useCallback(() => {
    const patch = loadSavedCampaignPatch();
    if (!patch) {
      startGame();
      return;
    }
    document.body.dataset.state = 'playing';
    audioRef.current?.startAmbience();
    audioRef.current?.play('metal_open');
    setDangerInfo({ inDanger: false, label: '', ratio: 0 });
    setHoverTarget(null);
    setInspectView(null);
    const base = createInitialState(true);
    const targetRoom = (patch.currentRoom as RoomId) || 'room_01_cell';
    const lang = settingsRef.current.language;
    const roomLabel = CAMPAIGN_ROOMS[targetRoom]
      ? getLocalizedRoom(targetRoom, lang).name
      : targetRoom;
    setGameState({
      ...base,
      ...patch,
      objects: { ...base.objects, ...(patch.objects ?? {}) },
      ambientItems: Array.isArray(patch.ambientItems) ? patch.ambientItems : [],
      openedNiches: Array.isArray(patch.openedNiches) ? patch.openedNiches : [],
      phase: 'playing',
      activeModal: null,
      lastMessage: translate(lang, 'app.loadedProgress', { room: roomLabel }),
      messageSeq: base.messageSeq + 1,
    });
  }, [startGame]);

  const restartGame = useCallback(() => {
    clearSavedCampaignProgress();
    setHasSavedProgress(false);
    document.body.dataset.state = 'playing';
    audioRef.current?.startAmbience();
    audioRef.current?.play('metal_open');
    setDangerInfo({ inDanger: false, label: '', ratio: 0 });
    setHoverTarget(null);
    setInspectView(null);
    setActiveHint(null);
    setGameState(createInitialState(true));
  }, []);

  const returnTitle = useCallback(() => {
    document.body.dataset.state = 'title';
    setAutoPlayEnabled(false);
    setAutoPlayStepKey(null);
    engineRef.current?.setAutopilotTarget(null);
    setDangerInfo({ inDanger: false, label: '', ratio: 0 });
    setHoverTarget(null);
    setInspectView(null);
    setActiveHint(null);
    setGameState(createInitialState(false));
  }, []);

  const toggleAutoPlay = useCallback(() => {
    audioRef.current?.unlockFromGesture();
    setAutoPlayEnabled((prev) => {
      const next = !prev;
      if (!next) {
        engineRef.current?.setAutopilotTarget(null);
        setAutoPlayStepKey(null);
      }
      return next;
    });
  }, []);

  const startAutoPlay = useCallback(() => {
    setAutoPlayEnabled(true);
    if (stateRef.current.phase === 'title' || stateRef.current.phase === 'gameover') {
      startGame();
    }
  }, [startGame]);

  const toggleBgm = useCallback(() => {
    audioRef.current?.unlockFromGesture();
    setSettings((prev) => ({ ...prev, bgmEnabled: !prev.bgmEnabled }));
  }, []);

  const toggleSfx = useCallback(() => {
    audioRef.current?.unlockFromGesture();
    setSettings((prev) => ({ ...prev, sfxEnabled: !prev.sfxEnabled }));
  }, []);

  const handleRequestHint = useCallback(() => {
    setActiveHint((prev) => {
      const nextTier: HintTier = !prev ? 1 : prev.tier === 1 ? 2 : 3;
      return getProgressiveHint(stateRef.current, nextTier, settingsRef.current.language);
    });
    audioRef.current?.play('paper');
  }, []);

  const toggleFlashlight = useCallback(() => {
    setGameState((prev) => {
      if (!prev.inventory.includes('flashlight')) return prev;
      audioRef.current?.play('switch');
      return { ...prev, flashlightOn: !prev.flashlightOn };
    });
  }, []);

  const handleCombine = useCallback((a: ItemId, b: ItemId) => {
    setGameState((prev) => {
      const res = combineItems(prev, a, b);
      if (res.sound) audioRef.current?.play(res.sound);
      return res.state;
    });
  }, []);

  const handleSubmitCode = useCallback(
    (target: 'key_locker' | 'gate_keypad', code: string) => {
      setGameState((prev) => {
        const res = submitKeypadCode(prev, target, code);
        if (res.sound) audioRef.current?.play(res.sound);
        return res.state;
      });
    },
    [],
  );

  const handleSubmitCampaignCode = useCallback((roomId: RoomId, code: string) => {
    setGameState((prev) => {
      const res = submitCampaignKeypad(prev, roomId, code);
      if (res.sound) audioRef.current?.play(res.sound);
      return res.state;
    });
  }, []);

  const handleJumpRoom = useCallback((roomId: RoomId) => {
    if (!CAMPAIGN_ROOMS[roomId]) return;
    document.body.dataset.state = 'playing';
    audioRef.current?.startAmbience();
    const co = stateRef.current.campaignObjects;
    const waterDrained =
      co['room_12_pump__mech'] === 'active' ||
      (Boolean(CAMPAIGN_ROOMS[roomId]?.mechanism?.lowersWater) &&
        co[`${roomId}__mech`] === 'active');
    audioRef.current?.playFootstepForRoom(roomId, { waterDrained });
    setDangerInfo({ inDanger: false, label: '', ratio: 0 });
    setInspectView(null);
    setGameState((prev) => {
      const lang = settingsRef.current.language;
      const room = CAMPAIGN_ROOMS[roomId];
      const locRoom = getLocalizedRoom(roomId, lang);
      const locLvl = getLocalizedLevel(room.levelId, lang);
      return enterCampaignRoom(
        {
          ...prev,
          phase: 'playing',
          victorySnapshot: null,
          endingType: null,
        },
        roomId,
        null,
        translate(lang, 'app.jumpRoomMsg', {
          level: locLvl.shortName,
          room: locRoom.name,
          role: locRoom.role,
        }),
      );
    });
  }, []);

  const handleContinueNextLevel = useCallback((nextRoom: RoomId) => {
    if (!CAMPAIGN_ROOMS[nextRoom]) return;
    document.body.dataset.state = 'playing';
    audioRef.current?.startAmbience();
    audioRef.current?.play('metal_open');
    setDangerInfo({ inDanger: false, label: '', ratio: 0 });
    setInspectView(null);
    setGameState((prev) => {
      const lang = settingsRef.current.language;
      const room = CAMPAIGN_ROOMS[nextRoom];
      const locRoom = getLocalizedRoom(nextRoom, lang);
      const locLvl = getLocalizedLevel(room.levelId, lang);
      return enterCampaignRoom(
        {
          ...prev,
          phase: 'playing',
          victorySnapshot: null,
          endingType: null,
        },
        nextRoom,
        null,
        translate(lang, 'app.enterLevelMsg', {
          level: locLvl.name,
          room: locRoom.name,
        }),
      );
    });
  }, []);

  const handleOpenNotebook = useCallback((tab: 'map' | 'clues' | 'collectibles' = 'map') => {
    setGameState((prev) => ({
      ...prev,
      activeModal:
        prev.activeModal?.type === 'notebook' && prev.activeModal.tab === tab
          ? null
          : { type: 'notebook', tab },
    }));
  }, []);

  const handleOpenChapterSelect = useCallback((initialLevel?: LevelId) => {
    audioRef.current?.play('paper');
    setGameState((prev) => ({
      ...prev,
      activeModal:
        prev.activeModal?.type === 'chapters' && !initialLevel
          ? null
          : { type: 'chapters', initialLevel },
    }));
  }, []);

  const handleSelectChapter = useCallback((levelId: LevelId, roomId?: RoomId) => {
    setAutoPlayEnabled(false);
    setAutoPlayStepKey(null);
    document.body.dataset.state = 'playing';
    audioRef.current?.startAmbience();
    const levelMeta = getLevelMeta(levelId);
    const targetRoom =
      roomId && levelMeta.roomIds.includes(roomId) ? roomId : levelMeta.startRoom;
    const co = stateRef.current.campaignObjects;
    const waterDrained =
      co['room_12_pump__mech'] === 'active' ||
      (Boolean(CAMPAIGN_ROOMS[targetRoom]?.mechanism?.lowersWater) &&
        co[`${targetRoom}__mech`] === 'active');
    audioRef.current?.playFootstepForRoom(targetRoom, { waterDrained });
    setDangerInfo({ inDanger: false, label: '', ratio: 0 });
    setInspectView(null);
    setActiveHint(null);
    setGameState((prev) => {
      const lang = settingsRef.current.language;
      const locRoom = getLocalizedRoom(targetRoom, lang);
      const locLvl = getLocalizedLevel(levelId, lang);
      return selectCampaignChapter(
        prev,
        levelId,
        targetRoom,
        translate(lang, 'app.jumpRoomMsg', {
          level: locLvl.shortName,
          room: locRoom.name,
          role: locRoom.role,
        }),
      );
    });
  }, []);

  // Global keyboard shortcuts
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const s = stateRef.current;

      if (s.phase === 'title') {
        if (s.activeModal && e.code === 'Escape') {
          e.preventDefault();
          setGameState((prev) => ({ ...prev, activeModal: null }));
          return;
        }
        const targetEl = e.target as HTMLElement | null;
        const onInteractiveControl = Boolean(
          targetEl?.closest('button, a, input, select, textarea, [role="button"]'),
        );
        if (
          !s.activeModal &&
          !onInteractiveControl &&
          !e.metaKey &&
          !e.ctrlKey &&
          !e.altKey &&
          (e.code === 'Enter' || e.code === 'Space')
        ) {
          e.preventDefault();
          startGame();
        }
        return;
      }

      if (e.code === 'Escape' || (e.code === 'Backspace' && inspectRef.current)) {
        e.preventDefault();
        if (inspectRef.current) {
          engineRef.current?.exitInspect();
        } else if (s.activeModal) {
          setGameState((prev) => ({ ...prev, activeModal: null }));
        } else if (s.phase === 'playing') {
          setGameState((prev) => ({ ...prev, phase: 'paused' }));
        } else if (s.phase === 'paused') {
          setGameState((prev) => ({ ...prev, phase: 'playing' }));
        }
        return;
      }

      if (s.phase !== 'playing' || inspectRef.current) return;
      if (e.metaKey || e.ctrlKey || e.altKey) return;

      if (e.code === 'KeyP' && !e.repeat) {
        setGameState((prev) => ({ ...prev, phase: 'paused', activeModal: null }));
      } else if (e.code === 'KeyM' && !e.repeat) {
        toggleSfx();
      } else if (e.code === 'KeyI' && !e.repeat) {
        handleRequestHint();
      } else if (e.code === 'KeyJ' && !e.repeat) {
        setGameState((prev) => ({
          ...prev,
          activeModal:
            prev.activeModal?.type === 'notebook' ? null : { type: 'notebook', tab: 'map' },
        }));
      } else if (e.code === 'KeyF' && !e.repeat) {
        toggleFlashlight();
      } else if (e.code === 'KeyG' && !e.repeat) {
        toggleAutoPlay();
      } else if (e.code === 'KeyH' && !e.repeat) {
        setDockCollapsed((v) => !v);
      } else if (e.key >= '1' && e.key <= '9' && !e.repeat && !s.activeModal) {
        const idx = Number(e.key) - 1;
        if (idx < s.inventory.length) {
          const id = s.inventory[idx];
          setGameState((prev) => ({
            ...prev,
            selectedItem: prev.selectedItem === id ? null : id,
            selectedCampaignItem: null,
          }));
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [startGame, toggleSfx, handleRequestHint, toggleFlashlight, toggleAutoPlay]);

  // Auto-Play Mode orchestrator: walks, aims, solves puzzles, evades beams, and clears chapters
  useEffect(() => {
    const engine = engineRef.current;
    if (
      !autoPlayEnabled ||
      loadingInfo.loading ||
      gameState.phase === 'title' ||
      gameState.phase === 'paused'
    ) {
      engine?.setAutopilotTarget(null);
      if (!autoPlayEnabled) setAutoPlayStepKey(null);
      return;
    }

    if (inspectView) {
      engine?.exitInspect();
      return;
    }

    const action = planNextAutoPlayStep(gameState, {
      collectRelics: autoPlayCollectRelics,
      inDanger: dangerInfo.inDanger,
    });
    setAutoPlayStepKey(action.stepKey);

    let timer: number | null = null;
    const seqChanged =
      lastAutoSeqRef.current !== gameState.messageSeq ||
      lastAutoRoomRef.current !== gameState.currentRoom;
    lastAutoSeqRef.current = gameState.messageSeq;
    lastAutoRoomRef.current = gameState.currentRoom;

    switch (action.kind) {
      case 'interact_object': {
        engine?.setAutopilotTarget(action.objectId, autoPlaySpeed, seqChanged);
        break;
      }
      case 'submit_l1_keypad': {
        engine?.setAutopilotTarget(null);
        timer = window.setTimeout(
          () => handleSubmitCode(action.target, action.code),
          Math.max(120, Math.round(520 / autoPlaySpeed)),
        );
        break;
      }
      case 'submit_campaign_keypad': {
        engine?.setAutopilotTarget(null);
        timer = window.setTimeout(
          () => handleSubmitCampaignCode(action.roomId, action.code),
          Math.max(120, Math.round(520 / autoPlaySpeed)),
        );
        break;
      }
      case 'dismiss_modal': {
        engine?.setAutopilotTarget(null);
        timer = window.setTimeout(
          () => setGameState((prev) => (prev.activeModal ? { ...prev, activeModal: null } : prev)),
          Math.max(140, Math.round(700 / autoPlaySpeed)),
        );
        break;
      }
      case 'combine_items': {
        engine?.setAutopilotTarget(null);
        timer = window.setTimeout(
          () => handleCombine(action.itemA, action.itemB),
          Math.max(120, Math.round(420 / autoPlaySpeed)),
        );
        break;
      }
      case 'leave_closet': {
        engine?.setAutopilotTarget(null);
        timer = window.setTimeout(() => {
          setGameState((prev) =>
            prev.isHidingInCloset
              ? {
                  ...prev,
                  isHidingInCloset: false,
                  lastMessage: translate(settingsRef.current.language, 'app.leaveClosetMsg'),
                  messageSeq: prev.messageSeq + 1,
                }
              : prev,
          );
        }, Math.max(120, Math.round(320 / autoPlaySpeed)));
        break;
      }
      case 'continue_next_level': {
        engine?.setAutopilotTarget(null);
        timer = window.setTimeout(
          () => handleContinueNextLevel(action.nextRoom),
          Math.max(300, Math.round(1350 / autoPlaySpeed)),
        );
        break;
      }
      case 'wait_safe': {
        engine?.setAutopilotTarget(null);
        break;
      }
      case 'complete': {
        engine?.setAutopilotTarget(null);
        setAutoPlayEnabled(false);
        break;
      }
    }

    return () => {
      if (timer !== null) window.clearTimeout(timer);
    };
  }, [
    autoPlayEnabled,
    autoPlaySpeed,
    autoPlayCollectRelics,
    dangerInfo.inDanger,
    loadingInfo.loading,
    inspectView,
    gameState.phase,
    gameState.currentRoom,
    gameState.activeModal,
    gameState.isHidingInCloset,
    gameState.messageSeq,
    gameState.objects,
    gameState.campaignObjects,
    gameState.inventory,
    gameState.campaignItems,
    gameState.collectibles,
    gameState.placedCollectibles,
    gameState.endingType,
    gameState.victorySnapshot,
    handleSubmitCode,
    handleSubmitCampaignCode,
    handleCombine,
    handleContinueNextLevel,
  ]);

  const handleVirtualMove = useCallback((fwd: number, strafe: number) => {
    engineRef.current?.setVirtualMove(fwd, strafe);
  }, []);

  const handleInteractCenter = useCallback(() => {
    engineRef.current?.interactCenterTarget();
  }, []);

  const handleInspectCenter = useCallback(() => {
    engineRef.current?.inspectCenterTarget();
  }, []);

  const handleExitInspect = useCallback(() => {
    engineRef.current?.exitInspect();
  }, []);

  const handleInspectZoom = useCallback((deltaFov: number) => {
    engineRef.current?.adjustInspectZoom(deltaFov);
  }, []);

  const currentLang = settings.language;

  return (
    <I18nProvider
      lang={currentLang}
      onChangeLang={(language) => updateSettings({ language })}
    >
      <main
        data-inspecting={inspectView ? inspectView.spec.id : ''}
        data-lang={currentLang}
        data-autoplay={autoPlayEnabled ? 'on' : 'off'}
        className="relative w-screen h-[100dvh] overflow-hidden bg-[#121413] touch-none"
      >
        {/* Isolated WebGL canvas mount — never re-mounted by HUD updates */}
        <div
          ref={mountRef}
          data-testid="prison-viewport"
          data-room={gameState.currentRoom}
          className="w-full h-full touch-none"
        />

        {/* Atmospheric Chapter Transition / Error Recovery Overlay */}
        {loadingInfo.loading && (
          <div
            data-testid="scene-loading-overlay"
            role={loadingInfo.error ? 'alert' : 'status'}
            aria-live={loadingInfo.error ? 'assertive' : 'polite'}
            className="fixed inset-0 z-30 flex items-center justify-center bg-[#0d110f]/92 p-6 pointer-events-auto"
          >
            <div className="relative max-w-sm w-full archival-plate-brass p-6 text-center text-[#eee8da]">
              <CornerBrackets size={10} color="#d4aa5e" rivets inset={3} />
              <div className="flex justify-center mb-3.5">
                <LoadingEscapementSvg error={Boolean(loadingInfo.error)} className="w-10 h-10" />
              </div>
              <div className="font-display-serif text-base sm:text-lg font-semibold text-[#f7f1e3]">
                {loadingInfo.label
                  ? localizeDynamicText(loadingInfo.label, currentLang)
                  : translate(currentLang, 'app.loadingSwitch')}
              </div>
              <BrassRule compact className="my-2.5 max-w-[140px] mx-auto" />
              {loadingInfo.error ? (
                <div className="mt-3 flex flex-col items-center gap-3">
                  <p className="text-xs text-[#e89c82] prose-archival">
                    {localizeDynamicText(loadingInfo.error, currentLang)}
                  </p>
                  <button
                    type="button"
                    onClick={() => engineRef.current?.retryLoadCurrentRoom()}
                    className="min-h-[44px] px-5 archival-cta text-xs text-[#fbf5e8] flex items-center gap-2 cursor-pointer"
                  >
                    <RetryIcon />
                    <span>{translate(currentLang, 'app.retryLoad')}</span>
                  </button>
                </div>
              ) : (
                <p className="text-xs text-[#b5afa0]">
                  {translate(currentLang, 'app.loadingDetail')}
                </p>
              )}
            </div>
          </div>
        )}

        {gameState.phase === 'title' && (
          <TitleOverlay
            onStart={startGame}
            onStartAutoPlay={startAutoPlay}
            onOpenChapterSelect={handleOpenChapterSelect}
            onOpenCampaignMap={() => handleOpenNotebook('map')}
            hasSavedProgress={hasSavedProgress}
            onContinueSaved={continueSavedGame}
            bgmEnabled={settings.bgmEnabled}
            sfxEnabled={settings.sfxEnabled}
            onToggleBgm={toggleBgm}
            onToggleSfx={toggleSfx}
          />
        )}

        {gameState.phase === 'playing' && (
          <GameHud
            state={gameState}
            hoverTarget={hoverTarget}
            headingDeg={headingDeg}
            settings={settings}
            activeHint={activeHint}
            dangerInfo={dangerInfo}
            dockCollapsed={dockCollapsed}
            isInspecting={inspectView !== null}
            autoPlayEnabled={autoPlayEnabled}
            autoPlaySpeed={autoPlaySpeed}
            autoPlayCollectRelics={autoPlayCollectRelics}
            autoPlayStepKey={autoPlayStepKey}
            onToggleAutoPlay={toggleAutoPlay}
            onChangeAutoPlaySpeed={(spd) => updateSettings({ autoPlaySpeed: spd })}
            onToggleAutoPlayRelics={() =>
              updateSettings({ autoPlayCollectRelics: !settings.autoPlayCollectRelics })
            }
            onToggleDock={() => setDockCollapsed((v) => !v)}
            onToggleBgm={toggleBgm}
            onToggleSfx={toggleSfx}
            onRequestHint={handleRequestHint}
            onDismissHint={() => setActiveHint(null)}
            onToggleFlashlight={toggleFlashlight}
            onOpenChapterSelect={handleOpenChapterSelect}
            onOpenNotebook={handleOpenNotebook}
            onPause={() =>
              setGameState((prev) => ({ ...prev, phase: 'paused', activeModal: null }))
            }
            onSelectItem={(itemId) =>
              setGameState((prev) => ({ ...prev, selectedItem: itemId, selectedCampaignItem: null }))
            }
            onSelectCampaignItem={(itemId) =>
              setGameState((prev) => ({ ...prev, selectedCampaignItem: itemId, selectedItem: null }))
            }
            onCombineItems={handleCombine}
            onJumpRoom={handleJumpRoom}
            onLeaveCloset={() => {
              audioRef.current?.play('wood_open');
              setGameState((prev) => ({
                ...prev,
                isHidingInCloset: false,
                lastMessage: translate(settingsRef.current.language, 'app.leaveClosetMsg'),
                messageSeq: prev.messageSeq + 1,
              }));
            }}
            onVirtualMove={handleVirtualMove}
            onInteractCenter={handleInteractCenter}
            onInspectCenter={handleInspectCenter}
          />
        )}

        {gameState.phase === 'playing' &&
          chapterArrival &&
          !loadingInfo.loading &&
          !inspectView &&
          !gameState.activeModal && (
            <ChapterArrivalBanner
              arrival={chapterArrival.spec}
              exiting={chapterArrival.exiting}
            />
          )}

        <Suspense fallback={null}>
          {gameState.phase === 'playing' && inspectView && (
            <InspectOverlay
              inspectView={inspectView}
              onExitInspect={handleExitInspect}
              onZoom={handleInspectZoom}
            />
          )}

          {gameState.activeModal?.type === 'chapters' && (
            <ChapterSelectModal
              state={gameState}
              initialLevel={gameState.activeModal.initialLevel}
              onSelectChapter={handleSelectChapter}
              onClose={() => setGameState((prev) => ({ ...prev, activeModal: null }))}
              onPlayUiSfx={(sfxId) => {
                audioRef.current?.play(sfxId);
              }}
            />
          )}

          {gameState.activeModal && gameState.activeModal.type !== 'chapters' && (
            <InspectModal
              modal={gameState.activeModal}
              state={gameState}
              onClose={() => setGameState((prev) => ({ ...prev, activeModal: null }))}
              onSubmitCode={handleSubmitCode}
              onSubmitCampaignCode={handleSubmitCampaignCode}
              onJumpRoom={handleJumpRoom}
              onAuditionMusicTrack={(trackId) => audioRef.current?.auditionMusicTrack(trackId)}
              onAuditionAmbienceBed={(presetId) => audioRef.current?.auditionAmbienceBed(presetId)}
              onAuditionSfx={(sfxId) => {
                audioRef.current?.startAmbience();
                audioRef.current?.play(sfxId);
              }}
              onPlayUiSfx={(sfxId) => {
                audioRef.current?.play(sfxId);
              }}
            />
          )}

          {(gameState.phase === 'paused' || gameState.phase === 'gameover') && !gameState.activeModal && (
            <StatusModal
              state={gameState}
              settings={settings}
              autoPlayEnabled={autoPlayEnabled}
              onToggleAutoPlay={toggleAutoPlay}
              onUpdateSettings={updateSettings}
              onResume={() => setGameState((prev) => ({ ...prev, phase: 'playing' }))}
              onRestart={restartGame}
              onReturnTitle={returnTitle}
              onContinueNextLevel={handleContinueNextLevel}
              onOpenChapterSelect={handleOpenChapterSelect}
              onOpenCampaignMap={() => handleOpenNotebook('map')}
            />
          )}
        </Suspense>
      </main>
    </I18nProvider>
  );
}
