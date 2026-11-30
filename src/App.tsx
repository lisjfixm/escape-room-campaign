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
  submitCampaignKeypad,
} from './game/campaignState';
import { GameState, ItemId, RoomId } from './game/types';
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
import { TitleOverlay } from './components/TitleOverlay';
import { GameHud } from './components/GameHud';
import { RetryIcon } from './components/Icons';

const InspectModal = React.lazy(() =>
  import('./components/InspectModal').then((m) => ({ default: m.InspectModal })),
);
const InspectOverlay = React.lazy(() =>
  import('./components/InspectOverlay').then((m) => ({ default: m.InspectOverlay })),
);
const StatusModal = React.lazy(() =>
  import('./components/StatusModal').then((m) => ({ default: m.StatusModal })),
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

  const mountRef = useRef<HTMLDivElement | null>(null);
  const engineRef = useRef<PrisonEngine | null>(null);
  const audioRef = useRef<PrisonAudioEngine | null>(null);
  const stateRef = useRef<GameState>(gameState);
  stateRef.current = gameState;
  const inspectRef = useRef<InspectViewState | null>(inspectView);
  inspectRef.current = inspectView;
  const settingsRef = useRef<UserSettings>(settings);
  settingsRef.current = settings;

  // Sync user settings to localStorage, audio engine, and 3D engine
  useEffect(() => {
    saveUserSettings(settings);
    audioRef.current?.applySettings(settings);
    engineRef.current?.applySettings(settings);
  }, [settings]);

  const updateSettings = useCallback((patch: Partial<UserSettings>) => {
    setSettings((prev) => ({ ...prev, ...patch }));
  }, []);

  // Sync body[data-state], WebGL engine, and 4-layer chapter audio context
  useEffect(() => {
    document.body.dataset.state = gameState.phase;
    const roomMeta = CAMPAIGN_ROOMS[gameState.currentRoom];
    if (audioRef.current) {
      audioRef.current.setPaused(gameState.phase !== 'playing');
      if (roomMeta) {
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

    setLoadingInfo({ loading: true, label: '正在初始化監獄場景……', error: null });

    import('./engine/PrisonEngine')
      .then(({ PrisonEngine: EngineClass }) => {
        if (cancelled || !mountRef.current) return;
        const engine = new EngineClass(mountRef.current, stateRef.current, {
          onInteract: (objectId) => handleInteract(objectId),
          onHoverChange: (hover) => setHoverTarget(hover),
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
          onStepSound: (roomId) => audio.playFootstepForRoom(roomId),
          onDangerState: (inDanger, label, ratio) => setDangerInfo({ inDanger, label, ratio }),
          onCaughtByLight: (roomId) => {
            audio.play('alarm');
            setGameState((prev) => ({
              ...prev,
              alertsTriggered: prev.alertsTriggered + 1,
              lastMessage:
                roomId === 'room_02_corridor'
                  ? '被巡邏光束發現！你迅速退回牢房入口處，請趁光束移開或躲入西側木壁櫥。'
                  : '被瞭望台掃燈照到！你退回值班室後門邊，請躲在鐵皮棚下等待掃燈移開。',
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
        });
        engine.applySettings(settingsRef.current);
        engineRef.current = engine;
      })
      .catch((err) => {
        if (cancelled) return;
        setLoadingInfo({
          loading: true,
          label: '場景核心載入失敗',
          error: err instanceof Error ? err.message : '無法初始化 3D 渲染引擎，請重新整理。',
        });
      });

    return () => {
      cancelled = true;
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
    setGameState({
      ...base,
      ...patch,
      objects: { ...base.objects, ...(patch.objects ?? {}) },
      ambientItems: Array.isArray(patch.ambientItems) ? patch.ambientItems : [],
      openedNiches: Array.isArray(patch.openedNiches) ? patch.openedNiches : [],
      phase: 'playing',
      activeModal: null,
      lastMessage: `已載入先前戰役進度：${CAMPAIGN_ROOMS[targetRoom]?.name ?? targetRoom}。`,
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
    setDangerInfo({ inDanger: false, label: '', ratio: 0 });
    setHoverTarget(null);
    setInspectView(null);
    setActiveHint(null);
    setGameState(createInitialState(false));
  }, []);

  const toggleBgm = useCallback(() => {
    setSettings((prev) => ({ ...prev, bgmEnabled: !prev.bgmEnabled }));
  }, []);

  const toggleSfx = useCallback(() => {
    setSettings((prev) => ({ ...prev, sfxEnabled: !prev.sfxEnabled }));
  }, []);

  const handleRequestHint = useCallback(() => {
    setActiveHint((prev) => {
      const nextTier: HintTier = !prev ? 1 : prev.tier === 1 ? 2 : 3;
      return getProgressiveHint(stateRef.current, nextTier);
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
    document.body.dataset.state = 'playing';
    audioRef.current?.startAmbience();
    audioRef.current?.playFootstepForRoom(roomId);
    setDangerInfo({ inDanger: false, label: '', ratio: 0 });
    setInspectView(null);
    setGameState((prev) => {
      const room = CAMPAIGN_ROOMS[roomId];
      const lvl = getLevelMeta(room.levelId);
      return enterCampaignRoom(
        {
          ...prev,
          phase: 'playing',
          victorySnapshot: null,
          endingType: null,
        },
        roomId,
        null,
        `已傳送至【${lvl.shortName}】「${room.name}」——${room.role}。`,
      );
    });
  }, []);

  const handleContinueNextLevel = useCallback((nextRoom: RoomId) => {
    document.body.dataset.state = 'playing';
    audioRef.current?.startAmbience();
    audioRef.current?.play('metal_open');
    setDangerInfo({ inDanger: false, label: '', ratio: 0 });
    setInspectView(null);
    setGameState((prev) => {
      const room = CAMPAIGN_ROOMS[nextRoom];
      const lvl = getLevelMeta(room.levelId);
      return enterCampaignRoom(
        {
          ...prev,
          phase: 'playing',
          victorySnapshot: null,
          endingType: null,
        },
        nextRoom,
        null,
        `進入【${lvl.name}】——${room.name}。`,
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
        if (!s.activeModal && (e.code === 'Enter' || e.code === 'Space')) {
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
      } else if (e.code === 'KeyH' && !e.repeat) {
        setDockCollapsed((v) => !v);
      } else if (e.key >= '1' && e.key <= '9' && !s.activeModal) {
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
  }, [startGame, toggleSfx, handleRequestHint, toggleFlashlight]);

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

  return (
    <main
      data-inspecting={inspectView ? inspectView.spec.id : ''}
      className="relative w-screen h-[100dvh] overflow-hidden bg-[#121413] touch-none"
    >
      {/* Isolated WebGL canvas mount — never re-mounted by HUD updates */}
      <div
        ref={mountRef}
        data-testid="prison-viewport"
        data-room={gameState.currentRoom}
        className="w-full h-full touch-none"
      />

      {/* Atmospheric Chapter Transition / Error Recovery Overlay (v7 Section 5.4) */}
      {loadingInfo.loading && (
        <div
          data-testid="scene-loading-overlay"
          className="fixed inset-0 z-30 flex items-center justify-center bg-[#0f1311]/92 p-6 pointer-events-auto"
        >
          <div className="max-w-sm w-full bg-[#161a18] border border-[#4c524d] p-5 text-center text-[#e6e1d5] shadow-2xl">
            <div className="flex justify-center mb-3">
              <svg
                viewBox="0 0 36 36"
                className={`w-8 h-8 text-[#cfa25a] ${loadingInfo.error ? '' : 'animate-spin'}`}
                fill="none"
                stroke="currentColor"
                strokeWidth="2.4"
                aria-hidden="true"
              >
                <circle cx="18" cy="18" r="14" strokeOpacity="0.22" />
                <path d="M18 4 A14 14 0 0 1 32 18" strokeLinecap="round" />
              </svg>
            </div>
            <div className="font-display-serif text-base font-semibold tracking-wider">
              {loadingInfo.label || '正在切換場景……'}
            </div>
            {loadingInfo.error ? (
              <div className="mt-3 flex flex-col items-center gap-3">
                <p className="text-xs text-[#e0937a] leading-relaxed">{loadingInfo.error}</p>
                <button
                  type="button"
                  onClick={() => engineRef.current?.retryLoadCurrentRoom()}
                  className="min-h-[44px] px-5 bg-[#7a452b] hover:bg-[#915436] border border-[#b57b59] text-xs text-[#f5efe4] flex items-center gap-2 cursor-pointer"
                >
                  <RetryIcon />
                  <span>重新載入場景</span>
                </button>
              </div>
            ) : (
              <p className="mt-1.5 text-xs text-[#a5a094]">
                正在載入章節建模、獨立狀態變體與環境音場……
              </p>
            )}
          </div>
        </div>
      )}

      {gameState.phase === 'title' && (
        <TitleOverlay
          onStart={startGame}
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
          settings={settings}
          activeHint={activeHint}
          dangerInfo={dangerInfo}
          dockCollapsed={dockCollapsed}
          isInspecting={inspectView !== null}
          onToggleDock={() => setDockCollapsed((v) => !v)}
          onToggleBgm={toggleBgm}
          onToggleSfx={toggleSfx}
          onRequestHint={handleRequestHint}
          onDismissHint={() => setActiveHint(null)}
          onToggleFlashlight={toggleFlashlight}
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
          onLeaveCloset={() =>
            setGameState((prev) => ({
              ...prev,
              isHidingInCloset: false,
              lastMessage: '你從木壁櫥走了出來。',
              messageSeq: prev.messageSeq + 1,
            }))
          }
          onVirtualMove={handleVirtualMove}
          onInteractCenter={handleInteractCenter}
          onInspectCenter={handleInspectCenter}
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

        {gameState.activeModal && (
          <InspectModal
            modal={gameState.activeModal}
            state={gameState}
            onClose={() => setGameState((prev) => ({ ...prev, activeModal: null }))}
            onSubmitCode={handleSubmitCode}
            onSubmitCampaignCode={handleSubmitCampaignCode}
            onJumpRoom={handleJumpRoom}
          />
        )}

        {(gameState.phase === 'paused' || gameState.phase === 'gameover') && (
          <StatusModal
            state={gameState}
            settings={settings}
            onUpdateSettings={updateSettings}
            onResume={() => setGameState((prev) => ({ ...prev, phase: 'playing' }))}
            onRestart={restartGame}
            onReturnTitle={returnTitle}
            onContinueNextLevel={handleContinueNextLevel}
            onOpenCampaignMap={() => handleOpenNotebook('map')}
          />
        )}
      </Suspense>
    </main>
  );
}
