/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */
import React, { useCallback, useEffect, useRef, useState } from 'react';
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
import { EngineHoverInfo, InspectViewState, PrisonEngine } from './engine/PrisonEngine';
import { PrisonAudio } from './engine/audio';
import { TitleOverlay } from './components/TitleOverlay';
import { GameHud } from './components/GameHud';
import { InspectModal } from './components/InspectModal';
import { InspectOverlay } from './components/InspectOverlay';
import { StatusModal } from './components/StatusModal';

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
  const [hoverTarget, setHoverTarget] = useState<EngineHoverInfo | null>(null);
  const [inspectView, setInspectView] = useState<InspectViewState | null>(null);
  const [muted, setMuted] = useState(false);
  const [dockCollapsed, setDockCollapsed] = useState(false);
  const [dangerInfo, setDangerInfo] = useState({ inDanger: false, label: '', ratio: 0 });

  const mountRef = useRef<HTMLDivElement | null>(null);
  const engineRef = useRef<PrisonEngine | null>(null);
  const audioRef = useRef<PrisonAudio | null>(null);
  const stateRef = useRef<GameState>(gameState);
  stateRef.current = gameState;
  const inspectRef = useRef<InspectViewState | null>(inspectView);
  inspectRef.current = inspectView;

  // Sync body[data-state], WebGL engine, and audio pause state
  useEffect(() => {
    document.body.dataset.state = gameState.phase;
    if (audioRef.current) {
      audioRef.current.setPaused(gameState.phase !== 'playing');
    }
    if (engineRef.current) {
      engineRef.current.syncState(gameState);
    }
  }, [gameState]);

  // Persist campaign progress on meaningful state transitions (room, inventory, clues, collectibles, mechanisms)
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

  // Mount Three.js WebGLRenderer & Audio once
  useEffect(() => {
    if (!mountRef.current) return;
    const audio = new PrisonAudio();
    audioRef.current = audio;

    const engine = new PrisonEngine(mountRef.current, stateRef.current, {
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
      onStepSound: () => audio.play('step'),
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
    });
    engineRef.current = engine;

    return () => {
      engine.dispose();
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
    setGameState({
      ...base,
      ...patch,
      objects: { ...base.objects, ...(patch.objects ?? {}) },
      phase: 'playing',
      activeModal: null,
      lastMessage: `已載入先前戰役進度：${CAMPAIGN_ROOMS[(patch.currentRoom as RoomId) || 'room_01_cell'].name}。`,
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
    setGameState(createInitialState(true));
  }, []);

  const returnTitle = useCallback(() => {
    document.body.dataset.state = 'title';
    setDangerInfo({ inDanger: false, label: '', ratio: 0 });
    setHoverTarget(null);
    setInspectView(null);
    setGameState(createInitialState(false));
  }, []);

  const toggleMute = useCallback(() => {
    setMuted((prev) => {
      const next = !prev;
      audioRef.current?.setMuted(next);
      return next;
    });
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
    audioRef.current?.play('step');
    setDangerInfo({ inDanger: false, label: '', ratio: 0 });
    setInspectView(null);
    setGameState((prev) => {
      const room = CAMPAIGN_ROOMS[roomId];
      const lvl = getLevelMeta(room.levelId);
      const entered = enterCampaignRoom(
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
      return entered;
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
        toggleMute();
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
  }, [startGame, toggleMute, toggleFlashlight]);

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

      {gameState.phase === 'title' && (
        <TitleOverlay
          onStart={startGame}
          onOpenCampaignMap={() => handleOpenNotebook('map')}
          hasSavedProgress={hasSavedProgress}
          onContinueSaved={continueSavedGame}
        />
      )}

      {gameState.phase === 'playing' && (
        <GameHud
          state={gameState}
          hoverTarget={hoverTarget}
          muted={muted}
          dangerInfo={dangerInfo}
          dockCollapsed={dockCollapsed}
          isInspecting={inspectView !== null}
          onToggleDock={() => setDockCollapsed((v) => !v)}
          onToggleMute={toggleMute}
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

      {gameState.phase === 'playing' && inspectView && (
        <InspectOverlay
          inspectView={inspectView}
          onExitInspect={handleExitInspect}
        />
      )}

      <InspectModal
        modal={gameState.activeModal}
        state={gameState}
        onClose={() => setGameState((prev) => ({ ...prev, activeModal: null }))}
        onSubmitCode={handleSubmitCode}
        onSubmitCampaignCode={handleSubmitCampaignCode}
        onJumpRoom={handleJumpRoom}
      />

      <StatusModal
        state={gameState}
        onResume={() => setGameState((prev) => ({ ...prev, phase: 'playing' }))}
        onRestart={restartGame}
        onReturnTitle={returnTitle}
        onContinueNextLevel={handleContinueNextLevel}
        onOpenCampaignMap={() => handleOpenNotebook('map')}
      />
    </main>
  );
}
