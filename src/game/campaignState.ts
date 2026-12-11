import {
  ALL_CAMPAIGN_CLUES,
  CAMPAIGN_ITEMS_META,
  CAMPAIGN_LEVELS,
  CAMPAIGN_ROOMS,
  COLLECTIBLE_ORDER,
  COLLECTIBLES_META,
  getLevelMeta,
} from './campaignData';
import { CLUE_META, ITEM_META } from './catalog';
import {
  ALL_V7_AMBIENT_ITEMS,
  ALL_V7_CLUES,
  V7_HIDDEN_NICHES_BY_ROOM,
  getMissingItemHintForRoom,
  getRoomAllClues,
} from './v7Reinforcement';
import {
  CollectibleId,
  GameState,
  InteractionFeedback,
  LevelId,
  RoomId,
  SoundEffect,
} from './types';

function withMsg(state: GameState, msg: string, patch?: Partial<GameState>): GameState {
  return {
    ...state,
    ...patch,
    lastMessage: msg,
    messageSeq: state.messageSeq + 1,
  };
}

function addUnique<T>(list: T[], val: T): T[] {
  return list.includes(val) ? list : [...list, val];
}

function resolveCampaignPickupSound(itemId: string): SoundEffect {
  if (/key|pass|badge/i.test(itemId)) return 'metal_key_jingle';
  if (/note|log|manifest|map|record|ledger|ticket/i.test(itemId)) return 'paper_note';
  if (/crowbar|wrench|fuse|bolt|handle|crank|pliers|hook|pipe|valve|cutter|rod|tool|bar/i.test(itemId)) {
    return 'pickup_metal';
  }
  return 'pickup';
}

export function enterCampaignRoom(
  state: GameState,
  targetRoom: RoomId,
  entryPortalId: string | null,
  msg?: string,
): GameState {
  const room = CAMPAIGN_ROOMS[targetRoom];
  const visitedRooms = addUnique(state.visitedRooms, targetRoom);
  return {
    ...state,
    currentRoom: targetRoom,
    entryPortalId,
    visitedRooms,
    isHidingInCloset: false,
    activeModal: null,
    lastMessage: msg ?? `進入「${room.name}」——${room.role}。`,
    messageSeq: state.messageSeq + 1,
  };
}

export function triggerCampaignEnding(
  state: GameState,
  endingType: 'chapter_clear' | 'normal' | 'true',
  clearedLevel: LevelId,
  nextLevelStartRoom?: RoomId,
): GameState {
  const totalClues =
    Object.keys(CLUE_META).length + Object.keys(ALL_V7_CLUES).length;
  const cluesFound = state.discoveredClues.length + state.campaignClues.length;
  const clearedLevels = addUnique(state.clearedLevels, clearedLevel);

  const endingMsg =
    endingType === 'true'
      ? '六枚隱藏收集品齊聚檔案室！1984 封鎖事件完整真相曝光——達成【真結局】！'
      : endingType === 'normal'
        ? '你成功穿越港區大閘門逃出生天——達成【普通結局】！（集齊 6 枚收集品可解鎖隱藏檔案室真結局）'
        : `完成「${getLevelMeta(clearedLevel).name}」！可繼續推進下一章節。`;

  return {
    ...state,
    phase: 'gameover',
    activeModal: null,
    clearedLevels,
    endingType,
    victorySnapshot: {
      clearSeconds: Math.round(state.elapsedSeconds),
      cluesFound,
      totalClues,
      itemsCollected: state.inventory.length + state.campaignItems.length,
      alertsTriggered: state.alertsTriggered,
      endingType,
      clearedLevel,
      nextLevelStartRoom,
      collectiblesFound: state.collectibles.length,
    },
    lastMessage: endingMsg,
    messageSeq: state.messageSeq + 1,
  };
}

export function submitCampaignKeypad(
  state: GameState,
  roomId: RoomId,
  code: string,
): InteractionFeedback {
  const room = CAMPAIGN_ROOMS[roomId];
  const expected = room.mechanism?.code;
  if (!expected) return { state };
  if (code.trim() === expected) {
    const nextCampaignObjects = {
      ...state.campaignObjects,
      [`${roomId}__mech`]: 'active',
    };
    return {
      state: withMsg(state, room.mechanism!.activeLabel, {
        campaignObjects: nextCampaignObjects,
        activeModal: null,
      }),
      sound: 'keypad_ok',
    };
  }
  return {
    state: withMsg(state, `密碼錯誤。提示：${room.mechanism?.codeHint || '請查閱房間內的線索筆記。'}`),
    sound: 'keypad_err',
  };
}

/**
 * Resolves all interactions inside procedural campaign rooms (room_06_storage, L2..L6, room_99_archive)
 * as well as cross-chapter portal transitions.
 */
export function interactCampaignObject(
  state: GameState,
  objectId: string,
): InteractionFeedback | null {
  const co = state.campaignObjects;

  // 1. L1 Corridor -> L1 Branch Storage direct doorway
  if (objectId === 'door_to_storage') {
    const next = enterCampaignRoom(
      state,
      'room_06_storage',
      'portal__room_06_storage__room_02_corridor',
      '推開走廊東側的隱藏備品門，進入監區儲藏室（分支房）。',
    );
    return {
      state: next,
      sound: 'metal_open',
      transitionToRoom: {
        roomId: 'room_06_storage',
        entryPortalId: 'portal__room_06_storage__room_02_corridor',
      },
    };
  }

  // 2. Hidden Collectibles pickup (collectible_01..06)
  if (objectId.startsWith('collectible_')) {
    const cid = objectId as CollectibleId;
    const meta = COLLECTIBLES_META[cid];
    if (!meta) return null;
    const room = CAMPAIGN_ROOMS[meta.roomId];
    // Require room's hoist/mechanism opened if present before collecting
    if (room?.mechanism && co[`${room.id}__mech`] !== 'active') {
      return {
        state: withMsg(state, `「${meta.name}」封存在機關內，請先啟動「${room.mechanism.label}」。`),
        sound: 'locked',
      };
    }
    if (state.collectibles.includes(cid)) {
      return {
        state: withMsg(state, `已收集「${meta.name}」（目前收集品 ${state.collectibles.length}/6）。`),
      };
    }
    const nextCollectibles = addUnique(state.collectibles, cid);
    const unlockedHint =
      nextCollectibles.length === 6
        ? ' 全部 6 枚收集品已集齊！隱藏檔案室已解鎖！'
        : `（目前收集品 ${nextCollectibles.length}/6）`;
    return {
      state: withMsg(state, `獲得隱藏收集品「${meta.name}」！${unlockedHint}`, {
        collectibles: nextCollectibles,
      }),
      sound: nextCollectibles.length === 6 ? 'archive_chime' : 'pickup_metal',
    };
  }

  // 3. Hidden Archive 6 Pedestal Slots (archive_slot_1..6)
  if (objectId.startsWith('archive_slot_')) {
    const idx = Number(objectId.replace('archive_slot_', '')) - 1;
    const cid = COLLECTIBLE_ORDER[idx];
    if (!cid) return null;
    const meta = COLLECTIBLES_META[cid];
    if (state.placedCollectibles.includes(cid)) {
      return {
        state: withMsg(state, `展台 #${idx + 1} 已安放「${meta.name}」，黃銅光柱正穩定共鳴。`),
        sound: 'archive_chime',
      };
    }
    if (!state.collectibles.includes(cid)) {
      const originRoom = CAMPAIGN_ROOMS[meta.roomId];
      return {
        state: withMsg(
          state,
          `展台 #${idx + 1} 需要「${meta.name}」（藏於 ${getLevelMeta(meta.levelId).shortName}・${originRoom.name}）。`,
        ),
        sound: 'locked',
      };
    }
    const nextPlaced = addUnique(state.placedCollectibles, cid);
    const allPlaced = nextPlaced.length === 6;
    return {
      state: withMsg(
        state,
        allPlaced
          ? `已將最後一枚「${meta.name}」安放歸位！六道金光匯聚中央台，現在可以啟動中央真相封存台！`
          : `已將「${meta.name}」安放於展台 #${idx + 1}（已歸位 ${nextPlaced.length}/6）。`,
        {
          placedCollectibles: nextPlaced,
        },
      ),
      sound: allPlaced ? 'archive_chime' : 'relic_place',
    };
  }

  // 3b. v7 Hidden Niches (hidden_<roomId>_<idx>) — independent geometric compartments
  if (objectId.startsWith('hidden_')) {
    const roomNiches = V7_HIDDEN_NICHES_BY_ROOM[state.currentRoom] || [];
    const niche = roomNiches.find((n) => n.id === objectId);
    if (!niche) return null;
    const openedNiches = state.openedNiches || [];
    const alreadyOpen = openedNiches.includes(niche.id);
    const nextOpened = addUnique(openedNiches, niche.id);
    const nextCo = { ...co, [niche.id]: 'open' };

    if (niche.clueId && ALL_V7_CLUES[niche.clueId]) {
      const clue = ALL_V7_CLUES[niche.clueId];
      const nextClues = addUnique(state.campaignClues, clue.id);
      return {
        state: withMsg(
          state,
          alreadyOpen
            ? `檢視暗格「${niche.label}」內的線索：「${clue.title}」。`
            : `撬開暗格「${niche.label}」，在內層發現隱藏線索「${clue.title}」！`,
          {
            openedNiches: nextOpened,
            campaignObjects: nextCo,
            campaignClues: nextClues,
            activeModal: { type: 'campaign_clue', clueId: clue.id },
          },
        ),
        sound: alreadyOpen ? 'paper_note' : 'niche_open',
      };
    }

    if (niche.ambientItemId && ALL_V7_AMBIENT_ITEMS[niche.ambientItemId]) {
      const amb = ALL_V7_AMBIENT_ITEMS[niche.ambientItemId];
      const owned = state.ambientItems || [];
      if (!owned.includes(amb.id)) {
        return {
          state: withMsg(
            state,
            `打開暗格「${niche.label}」，拾取了「${amb.shortName}」——${amb.description}`,
            {
              openedNiches: nextOpened,
              campaignObjects: nextCo,
              ambientItems: addUnique(owned, amb.id),
            },
          ),
          sound: 'niche_open',
        };
      }
    }

    return {
      state: withMsg(
        state,
        alreadyOpen
          ? `暗格「${niche.label}」已開啟，內部已被搜查完畢。`
          : `開啟了「${niche.label}」，內壁佈滿陳年積灰與刮痕。`,
        {
          openedNiches: nextOpened,
          campaignObjects: nextCo,
        },
      ),
      sound: 'niche_open',
    };
  }

  // 3c. v7 Ambient / Decorative Pickups (ambient_<roomId>_<idx>)
  if (objectId.startsWith('ambient_')) {
    const amb = ALL_V7_AMBIENT_ITEMS[objectId];
    if (!amb) return null;
    const owned = state.ambientItems || [];
    if (owned.includes(amb.id)) {
      return {
        state: withMsg(state, `此處原本放置著「${amb.shortName}」，僅留下一圈灰塵輪廓。`),
      };
    }
    return {
      state: withMsg(state, `拾取陳設小物「${amb.shortName}」——${amb.description}`, {
        ambientItems: addUnique(owned, amb.id),
        campaignObjects: { ...co, [amb.id]: 'taken' },
      }),
      sound: amb.shape === 'nail' || amb.shape === 'tin' || amb.shape === 'seal' ? 'pickup_metal' : 'pickup_small',
    };
  }

  // 4. Room Clues (<roomId>__clue__<clueId>) — supports both original & v7 extra clues
  if (objectId.includes('__clue__')) {
    const [, clueId] = objectId.split('__clue__');
    const clue = ALL_V7_CLUES[clueId] || ALL_CAMPAIGN_CLUES[clueId];
    if (!clue) return null;
    const nextClues = addUnique(state.campaignClues, clueId);
    return {
      state: withMsg(state, `檢視並收錄線索：「${clue.title}」（${clue.layer}）。`, {
        campaignClues: nextClues,
        activeModal: { type: 'campaign_clue', clueId },
      }),
      sound: 'paper',
    };
  }

  // 5. Room Stash Container (<roomId>__stash)
  if (objectId.endsWith('__stash')) {
    const roomId = objectId.replace('__stash', '') as RoomId;
    const room = CAMPAIGN_ROOMS[roomId];
    if (!room?.stash) return null;

    const stashKey = `${roomId}__stash`;
    const isOpened = co[stashKey] === 'open';

    // If room requires keypad/mechanism before opening stash inside evidence/office/booth
    if (
      !isOpened &&
      (roomId === 'room_32_evidence' || roomId === 'room_55_office' || roomId === 'room_56_booth') &&
      co[`${roomId}__mech`] !== 'active'
    ) {
      return {
        state: withMsg(state, `「${room.stash.label}」被鎖在內部，請先解開本房的「${room.mechanism?.label}」。`),
        sound: 'locked',
      };
    }

    if (!isOpened && room.stash.requiresItem && !state.campaignItems.includes(room.stash.requiresItem)) {
      const req = CAMPAIGN_ITEMS_META[room.stash.requiresItem];
      const chainHint = getMissingItemHintForRoom(roomId, room.stash.requiresItem);
      return {
        state: withMsg(
          state,
          chainHint || `「${room.stash.label}」緊鎖，需要「${req?.name || room.stash.requiresItem}」。`,
        ),
        sound: 'locked',
      };
    }

    if (!isOpened) {
      const nextCo = { ...co, [stashKey]: 'open' };
      const itemId = room.stash.givesItem;
      if (itemId && !state.campaignItems.includes(itemId)) {
        const item = CAMPAIGN_ITEMS_META[itemId];
        return {
          state: withMsg(state, `打開「${room.stash.label}」，取得關鍵道具「${item.name}」！`, {
            campaignObjects: nextCo,
            campaignItems: addUnique(state.campaignItems, itemId),
            selectedCampaignItem: itemId,
          }),
          sound: resolveCampaignPickupSound(itemId),
        };
      }
      const containerOpenSound =
        room.stash.containerType === 'locker' || room.stash.containerType === 'cabinet'
          ? 'metal_open'
          : room.stash.containerType === 'barrel'
            ? 'metal_clank'
            : room.stash.containerType === 'crate'
              ? 'wood_crate_lid'
              : 'wood_drawer';
      return {
        state: withMsg(state, `已開啟「${room.stash.label}」。`, { campaignObjects: nextCo }),
        sound: containerOpenSound,
      };
    }

    const itemId = room.stash.givesItem;
    if (itemId && !state.campaignItems.includes(itemId)) {
      const item = CAMPAIGN_ITEMS_META[itemId];
      return {
        state: withMsg(state, `拾取了「${item.name}」。`, {
          campaignItems: addUnique(state.campaignItems, itemId),
          selectedCampaignItem: itemId,
        }),
        sound: resolveCampaignPickupSound(itemId),
      };
    }
    const emptySound =
      room.stash.containerType === 'locker' ||
      room.stash.containerType === 'cabinet' ||
      room.stash.containerType === 'barrel'
        ? 'metal_latch'
        : 'wood_knock';
    return {
      state: withMsg(state, `「${room.stash.label}」已經搜查完畢。`),
      sound: emptySound,
    };
  }

  // 6. Room Mechanism (<roomId>__mech)
  if (objectId.endsWith('__mech')) {
    const roomId = objectId.replace('__mech', '') as RoomId;
    const room = CAMPAIGN_ROOMS[roomId];
    if (!room?.mechanism) return null;
    const mech = room.mechanism;
    const mechKey = `${roomId}__mech`;

    // Special: Hidden Archive Master Console -> True Ending!
    if (mech.kind === 'archive_console') {
      if (state.placedCollectibles.length < 6) {
        return {
          state: withMsg(
            state,
            `中央真相台尚未完成共鳴：請先將全部 6 枚收集品安放至展台（目前 ${state.placedCollectibles.length}/6）。`,
          ),
          sound: 'locked',
        };
      }
      return {
        state: triggerCampaignEnding(state, 'true', 'HIDDEN'),
        sound: 'victory',
      };
    }

    if (co[mechKey] === 'active') {
      return {
        state: withMsg(state, mech.activeLabel),
        sound: mech.kind === 'breaker' || mech.kind === 'keypad' ? 'switch' : 'metal_latch',
      };
    }

    if (mech.requiresItem && !state.campaignItems.includes(mech.requiresItem)) {
      const req = CAMPAIGN_ITEMS_META[mech.requiresItem];
      const chainHint = getMissingItemHintForRoom(roomId, mech.requiresItem);
      return {
        state: withMsg(
          state,
          chainHint || `無法操作「${mech.label}」——需要先找到「${req?.name || mech.requiresItem}」。`,
        ),
        sound: 'locked',
      };
    }

    if (mech.kind === 'keypad' && mech.code) {
      return {
        state: withMsg(state, `請輸入四位數密碼以解鎖「${mech.label}」。`, {
          activeModal: {
            type: 'campaign_keypad',
            roomId,
            title: mech.label,
            hint: mech.codeHint || '請查閱本關筆記線索。',
            expectedCode: mech.code,
          },
        }),
        sound: 'keypad_press',
      };
    }

    const nextCo = { ...co, [mechKey]: 'active' };
    const mechSound =
      mech.kind === 'breaker'
        ? 'electric_breaker'
        : mech.kind === 'pry_breach'
          ? 'pry_brick'
          : mech.kind === 'valve'
            ? 'water_valve'
            : mech.kind === 'hoist'
              ? 'hoist_chain'
              : 'lever_pull';
    return {
      state: withMsg(state, mech.activeLabel, { campaignObjects: nextCo }),
      sound: mechSound,
    };
  }

  // 7. L6 Final Main Gate Exit -> Normal Ending!
  if (objectId === 'room_57_gate__final_exit') {
    if (co['room_57_gate__mech'] !== 'active') {
      return {
        state: withMsg(state, '港區最終大閘門尚未開啟，請先使用「港區主閘鑰匙 B」啟動放行開關。'),
        sound: 'locked',
      };
    }
    return {
      state: triggerCampaignEnding(state, 'normal', 'L6'),
      sound: 'victory',
    };
  }

  // 8. Bidirectional Portals (portal__<fromRoom>__<toRoom>)
  if (objectId.startsWith('portal__')) {
    const parts = objectId.split('__');
    if (parts.length !== 3) return null;
    const fromRoom = parts[1] as RoomId;
    const toRoom = parts[2] as RoomId;
    const room = CAMPAIGN_ROOMS[fromRoom];
    if (!room) return null;
    const conn = room.connections.find((c) => c.targetRoom === toRoom);
    if (!conn) return null;

    // Hidden Archive entry requires all 6 collectibles!
    if (toRoom === 'room_99_archive' && state.collectibles.length < 6) {
      return {
        state: withMsg(
          state,
          `隱藏檔案室石門紋絲不動——需要集齊全部 6 枚隱藏收集品方可開啟（目前 ${state.collectibles.length}/6）。`,
        ),
        sound: 'locked',
      };
    }

    if (conn.requiresMech && co[`${fromRoom}__mech`] !== 'active') {
      return {
        state: withMsg(state, `通道受阻，請先完成本區的「${room.mechanism?.label || '核心機關'}」。`),
        sound: 'locked',
      };
    }

    if (conn.requiresItem && !state.campaignItems.includes(conn.requiresItem)) {
      const req = CAMPAIGN_ITEMS_META[conn.requiresItem];
      return {
        state: withMsg(state, `門鎖緊閉，需要「${req?.name || conn.requiresItem}」才能通行。`),
        sound: 'locked',
      };
    }

    // Returning from room_06_storage back into bespoke room_02_corridor
    if (fromRoom === 'room_06_storage' && toRoom === 'room_02_corridor') {
      const next = enterCampaignRoom(state, 'room_02_corridor', 'door_storage_return', '離開儲藏室，返回監獄走廊。');
      return {
        state: next,
        sound: 'step',
        transitionToRoom: { roomId: 'room_02_corridor', entryPortalId: 'door_storage_return' },
      };
    }

    // Returning from room_10_well back into bespoke room_05_gate
    if (fromRoom === 'room_10_well' && toRoom === 'room_05_gate') {
      const next = enterCampaignRoom(state, 'room_05_gate', 'door_gate_entry', '爬回第一關大門警衛亭。');
      return {
        state: next,
        sound: 'step',
        transitionToRoom: { roomId: 'room_05_gate', entryPortalId: 'door_gate_entry' },
      };
    }

    // Crossing between chapters records chapter clear cleanly!
    let clearedLevels = state.clearedLevels;
    if (conn.isLevelExit) {
      clearedLevels = addUnique(clearedLevels, room.levelId);
    }

    const entryPortalId = `portal__${toRoom}__${fromRoom}`;
    const destRoom = CAMPAIGN_ROOMS[toRoom];
    const destLvl = getLevelMeta(destRoom.levelId);
    const next = enterCampaignRoom(
      { ...state, clearedLevels },
      toRoom,
      entryPortalId,
      conn.isLevelExit
        ? `已進入【${destLvl.name}】——${destRoom.name}。`
        : `進入「${destRoom.name}」。`,
    );
    const portalSound: SoundEffect =
      toRoom === 'room_99_archive'
        ? 'archive_chime'
        : conn.isLevelExit || Boolean(conn.requiresItem || conn.requiresMech)
          ? 'door_heavy'
          : 'step';
    return {
      state: next,
      sound: portalSound,
      transitionToRoom: { roomId: toRoom, entryPortalId },
    };
  }

  return null;
}

export function getCampaignObjective(state: GameState): string {
  const room = CAMPAIGN_ROOMS[state.currentRoom];
  if (!room) return '探索周圍線索並尋找出口';
  const co = state.campaignObjects;

  if (room.id === 'room_99_archive') {
    if (state.placedCollectibles.length < 6) {
      return `將隱藏收集品安放至六座黃銅展台（已歸位 ${state.placedCollectibles.length}/6）`;
    }
    return '六枚收集品已全數歸位——啟動中央真相封存台觸發真結局！';
  }

  if (room.id === 'room_57_gate') {
    if (co['room_57_gate__mech'] !== 'active') {
      return '使用港區主閘鑰匙 B 啟動最終大閘門放行開關';
    }
    return state.collectibles.length === 6
      ? '大閘門已開啟（普通結局）或由東側進入隱藏檔案室（真結局）'
      : '大閘門已滑開——穿過北側大閘門迎向自由！';
  }

  if (room.stash && co[`${room.id}__stash`] !== 'open') {
    return `搜查「${room.stash.label}」並檢視現場線索`;
  }
  if (room.mechanism && co[`${room.id}__mech`] !== 'active') {
    return `操作本區機關：${room.mechanism.label}`;
  }
  if (room.collectibleId && !state.collectibles.includes(room.collectibleId)) {
    return `拾取本區隱藏收集品「${COLLECTIBLES_META[room.collectibleId].name}」`;
  }

  const forwardConn = room.connections.find((c) => c.side === 'north' || c.isLevelExit) || room.connections[0];
  return forwardConn ? `${forwardConn.label}` : `繼續探索 ${room.name}`;
}

export const SAVE_STORAGE_KEY = 'prison_escape_campaign_v5_save';

export function saveCampaignProgress(state: GameState): void {
  if (typeof window === 'undefined' || !window.localStorage) return;
  try {
    const payload = {
      currentRoom: state.currentRoom,
      visitedRooms: state.visitedRooms,
      objects: state.objects,
      inventory: state.inventory,
      discoveredClues: state.discoveredClues,
      campaignObjects: state.campaignObjects,
      campaignItems: state.campaignItems,
      campaignClues: state.campaignClues,
      ambientItems: state.ambientItems ?? [],
      openedNiches: state.openedNiches ?? [],
      collectibles: state.collectibles,
      placedCollectibles: state.placedCollectibles,
      clearedLevels: state.clearedLevels,
      alertsTriggered: state.alertsTriggered ?? 0,
      elapsedSeconds: state.elapsedSeconds,
    };
    window.localStorage.setItem(SAVE_STORAGE_KEY, JSON.stringify(payload));
  } catch {
    // Ignore storage quota errors in sandboxed iframes
  }
}

export function loadSavedCampaignPatch(): Partial<GameState> | null {
  if (typeof window === 'undefined' || !window.localStorage) return null;
  try {
    const raw = window.localStorage.getItem(SAVE_STORAGE_KEY);
    if (!raw) return null;
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return null;
    const candidate = parsed as Record<string, unknown>;
    if (!CAMPAIGN_ROOMS[candidate.currentRoom as RoomId]) return null;
    // Guard against a corrupted save reintroducing non-array collection fields.
    const arrays: Array<keyof GameState> = [
      'visitedRooms',
      'inventory',
      'discoveredClues',
      'campaignItems',
      'campaignClues',
      'collectibles',
      'placedCollectibles',
      'clearedLevels',
    ];
    for (const key of arrays) {
      if (candidate[key] !== undefined && !Array.isArray(candidate[key])) {
        return null;
      }
    }
    if (candidate.objects !== undefined && (typeof candidate.objects !== 'object' || candidate.objects === null)) {
      return null;
    }
    if (candidate.campaignObjects !== undefined && (typeof candidate.campaignObjects !== 'object' || candidate.campaignObjects === null)) {
      return null;
    }
    // Restrict persisted id lists to ids backed by existing META/constant maps.
    // Valid saves never hold ids outside these sets, so filtering cannot drop
    // legitimate progress; corrupted saves otherwise feed unknown ids to UI lookups.
    const knownIdSets: Record<string, Set<string>> = {
      inventory: new Set(Object.keys(ITEM_META)),
      campaignItems: new Set(Object.keys(CAMPAIGN_ITEMS_META)),
      discoveredClues: new Set(Object.keys(CLUE_META)),
      campaignClues: new Set([...Object.keys(ALL_V7_CLUES), ...Object.keys(ALL_CAMPAIGN_CLUES)]),
      collectibles: new Set(Object.keys(COLLECTIBLES_META)),
      placedCollectibles: new Set(Object.keys(COLLECTIBLES_META)),
      clearedLevels: new Set(CAMPAIGN_LEVELS.map((l) => l.id)),
      visitedRooms: new Set(Object.keys(CAMPAIGN_ROOMS)),
    };
    const patch = parsed as Partial<GameState>;
    for (const [key, known] of Object.entries(knownIdSets)) {
      const list = candidate[key];
      if (Array.isArray(list)) {
        (patch as Record<string, unknown>)[key] = list.filter(
          (v): v is string => typeof v === 'string' && known.has(v),
        );
      }
    }
    // Sanitize optional v7/v1.1 arrays and counters cleanly
    if (Array.isArray(candidate.ambientItems)) {
      patch.ambientItems = candidate.ambientItems.filter((v): v is string => typeof v === 'string');
    }
    if (Array.isArray(candidate.openedNiches)) {
      patch.openedNiches = candidate.openedNiches.filter((v): v is string => typeof v === 'string');
    }
    if (
      typeof candidate.alertsTriggered === 'number' &&
      Number.isFinite(candidate.alertsTriggered) &&
      candidate.alertsTriggered >= 0
    ) {
      patch.alertsTriggered = Math.floor(candidate.alertsTriggered);
    } else {
      delete patch.alertsTriggered;
    }
    // Coerce elapsedSeconds to a finite non-negative integer; drop a malformed value.
    const rawElapsed = candidate.elapsedSeconds;
    if (typeof rawElapsed === 'number' && Number.isFinite(rawElapsed) && rawElapsed >= 0) {
      patch.elapsedSeconds = Math.floor(rawElapsed);
    } else {
      delete patch.elapsedSeconds;
    }
    return patch;
  } catch {
    return null;
  }
}

export function clearSavedCampaignProgress(): void {
  if (typeof window === 'undefined' || !window.localStorage) return;
  try {
    window.localStorage.removeItem(SAVE_STORAGE_KEY);
  } catch {
    // ignore
  }
}

export function exportCampaignSaveJson(state: GameState): string {
  return JSON.stringify(
    {
      schema: 'escape-room-campaign-save-v1.1',
      exportedAt: new Date().toISOString(),
      currentRoom: state.currentRoom,
      visitedRooms: state.visitedRooms,
      objects: state.objects,
      inventory: state.inventory,
      discoveredClues: state.discoveredClues,
      campaignObjects: state.campaignObjects,
      campaignItems: state.campaignItems,
      campaignClues: state.campaignClues,
      ambientItems: state.ambientItems ?? [],
      openedNiches: state.openedNiches ?? [],
      collectibles: state.collectibles,
      placedCollectibles: state.placedCollectibles,
      clearedLevels: state.clearedLevels,
      alertsTriggered: state.alertsTriggered ?? 0,
      elapsedSeconds: Math.floor(state.elapsedSeconds),
    },
    null,
    2,
  );
}

export function parseImportedCampaignSave(rawJson: string): Partial<GameState> | null {
  try {
    const parsed: unknown = JSON.parse(rawJson);
    if (!parsed || typeof parsed !== 'object') return null;
    const candidate = parsed as Record<string, unknown>;
    if (!CAMPAIGN_ROOMS[candidate.currentRoom as RoomId]) return null;
    const prevKey = typeof window !== 'undefined' && window.localStorage
      ? window.localStorage.getItem(SAVE_STORAGE_KEY)
      : null;
    // Validate via same strict rules without mutating storage until confirmed
    const knownIdSets: Record<string, Set<string>> = {
      inventory: new Set(Object.keys(ITEM_META)),
      campaignItems: new Set(Object.keys(CAMPAIGN_ITEMS_META)),
      discoveredClues: new Set(Object.keys(CLUE_META)),
      campaignClues: new Set([...Object.keys(ALL_V7_CLUES), ...Object.keys(ALL_CAMPAIGN_CLUES)]),
      collectibles: new Set(Object.keys(COLLECTIBLES_META)),
      placedCollectibles: new Set(Object.keys(COLLECTIBLES_META)),
      clearedLevels: new Set(CAMPAIGN_LEVELS.map((l) => l.id)),
      visitedRooms: new Set(Object.keys(CAMPAIGN_ROOMS)),
    };
    const out: Partial<GameState> = {
      currentRoom: candidate.currentRoom as RoomId,
    };
    for (const [key, known] of Object.entries(knownIdSets)) {
      const list = candidate[key];
      if (Array.isArray(list)) {
        (out as Record<string, unknown>)[key] = list.filter(
          (v): v is string => typeof v === 'string' && known.has(v),
        );
      }
    }
    if (Array.isArray(candidate.ambientItems)) {
      out.ambientItems = candidate.ambientItems.filter((v): v is string => typeof v === 'string');
    }
    if (Array.isArray(candidate.openedNiches)) {
      out.openedNiches = candidate.openedNiches.filter((v): v is string => typeof v === 'string');
    }
    if (candidate.objects && typeof candidate.objects === 'object' && !Array.isArray(candidate.objects)) {
      out.objects = candidate.objects as GameState['objects'];
    }
    if (
      candidate.campaignObjects &&
      typeof candidate.campaignObjects === 'object' &&
      !Array.isArray(candidate.campaignObjects)
    ) {
      out.campaignObjects = candidate.campaignObjects as Record<string, string>;
    }
    if (
      typeof candidate.elapsedSeconds === 'number' &&
      Number.isFinite(candidate.elapsedSeconds) &&
      candidate.elapsedSeconds >= 0
    ) {
      out.elapsedSeconds = Math.floor(candidate.elapsedSeconds);
    }
    if (
      typeof candidate.alertsTriggered === 'number' &&
      Number.isFinite(candidate.alertsTriggered) &&
      candidate.alertsTriggered >= 0
    ) {
      out.alertsTriggered = Math.floor(candidate.alertsTriggered);
    }
    void prevKey;
    return out;
  } catch {
    return null;
  }
}

export const CHAPTER_ROMAN_NUMERALS: Record<LevelId, string> = {
  L1: 'I',
  L2: 'II',
  L3: 'III',
  L4: 'IV',
  L5: 'V',
  L6: 'VI',
  HIDDEN: 'VII',
};

export function getAllCampaignLevelSummary(state: GameState) {
  const currentLevelId = CAMPAIGN_ROOMS[state.currentRoom]?.levelId ?? 'L1';
  const discoveredCampaignSet = new Set(state.campaignClues);
  const l1BaseClueCount = Object.keys(CLUE_META).length;

  return CAMPAIGN_LEVELS.map((lvl) => {
    const visitedCount = lvl.roomIds.filter((r) => state.visitedRooms.includes(r)).length;
    const outdoorCount = lvl.roomIds.filter((r) => Boolean(CAMPAIGN_ROOMS[r]?.isOutdoor)).length;
    const hasCollectible = lvl.collectibleId ? state.collectibles.includes(lvl.collectibleId) : null;
    const relicPlaced = lvl.collectibleId
      ? state.placedCollectibles.includes(lvl.collectibleId)
      : false;

    let roomCluesTotal = 0;
    let roomCluesFound = 0;
    for (const rId of lvl.roomIds) {
      const rClues = getRoomAllClues(rId);
      roomCluesTotal += rClues.length;
      for (const c of rClues) {
        if (discoveredCampaignSet.has(c.id)) {
          roomCluesFound += 1;
        }
      }
    }

    const totalClues = lvl.id === 'L1' ? l1BaseClueCount + roomCluesTotal : roomCluesTotal;
    const cluesFound =
      lvl.id === 'L1' ? state.discoveredClues.length + roomCluesFound : roomCluesFound;

    return {
      ...lvl,
      roman: CHAPTER_ROMAN_NUMERALS[lvl.id],
      visitedCount,
      totalRooms: lvl.roomIds.length,
      outdoorCount,
      cluesFound,
      totalClues,
      cleared: state.clearedLevels.includes(lvl.id),
      isCurrent: currentLevelId === lvl.id,
      hasCollectible,
      relicPlaced,
    };
  });
}

/**
 * Pure chapter selection transition: jumps into a chapter's starting room
 * (or a validated room within that chapter), clears modal/ending state,
 * and sets gameplay phase active.
 */
export function selectCampaignChapter(
  state: GameState,
  levelId: LevelId,
  roomId?: RoomId,
  msg?: string,
): GameState {
  const level = getLevelMeta(levelId);
  const targetRoom =
    roomId && level.roomIds.includes(roomId) ? roomId : level.startRoom;
  const roomSpec = CAMPAIGN_ROOMS[targetRoom];
  return enterCampaignRoom(
    {
      ...state,
      phase: 'playing',
      victorySnapshot: null,
      endingType: null,
    },
    targetRoom,
    null,
    msg ?? `進入【${level.name}】「${roomSpec.name}」——${roomSpec.role}。`,
  );
}

