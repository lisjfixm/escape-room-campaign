import { CLUE_META, CODES, ITEM_META } from './catalog';
import {
  getCampaignObjective,
  interactCampaignObject,
} from './campaignState';
import {
  ClueId,
  GameState,
  InteractionFeedback,
  ItemId,
  ObjectStateMap,
  RoomId,
} from './types';

export function createInitialObjects(): ObjectStateMap {
  return {
    // Room 1
    cell_door: 'closed',
    meal_slot: 'closed',
    bed_board: 'closed',
    mat: 'laid',
    toilet_tank: 'closed',
    mug: 'inplace',
    metal_sliver: 'inplace',
    note_pillow: 'inplace',
    half_key: 'inplace',
    hook: 'inplace',

    // Room 2
    closet: 'closed',
    hydrant: 'closed',
    board_padlock: 'locked',
    guard_key: 'inplace',
    stair_door: 'closed',
    floor_grate: 'covered',
    half_key_2: 'inplace',
    rope: 'inplace',
    end_gate: 'closed',

    // Room 3
    key_locker: 'locked',
    main_key: 'inplace',
    master_key: 'inplace',
    breaker_map: 'inplace',
    alarm_bell: 'idle',
    file_drawer: 'closed',
    monitor: 'view_corridor',
    hidden_drawer: 'closed',
    pliers: 'inplace',
    screwdriver: 'inplace',
    flashlight: 'inplace',
    key_card: 'inplace',
    back_door: 'closed',

    // Room 4
    toolbox: 'locked',
    iron_hook: 'inplace',
    wire_cutter: 'inplace',
    rope_clip: 'inplace',
    fence: 'intact',
    breaker: 'on',
    drain_grate: 'covered',
    rope_hook_placed: 'none',
    old_cloth: 'inplace',
    spring: 'inplace',

    // Room 5
    main_gate: 'closed',
    key_slots: 'empty',
    keypad: 'locked',
    barrier: 'down',
  };
}

export function createInitialState(autostart = false): GameState {
  return {
    phase: autostart ? 'playing' : 'title',
    currentRoom: 'room_01_cell',
    entryPortalId: null,
    visitedRooms: ['room_01_cell'],
    objects: createInitialObjects(),
    inventory: [],
    selectedItem: null,
    discoveredClues: [],
    campaignObjects: {},
    campaignItems: [],
    selectedCampaignItem: null,
    campaignClues: [],
    ambientItems: [],
    openedNiches: [],
    collectibles: [],
    placedCollectibles: [],
    clearedLevels: [],
    endingType: null,
    flashlightOn: false,
    isHidingInCloset: false,
    elapsedSeconds: 0,
    alertsTriggered: 0,
    lastMessage: '你在潮濕陰暗的單人牢房中醒來。仔細搜尋床鋪、水箱與牆面線索。',
    messageSeq: 1,
    activeModal: null,
    victorySnapshot: null,
  };
}

function withMsg(state: GameState, msg: string, patch?: Partial<GameState>): GameState {
  return {
    ...state,
    ...patch,
    lastMessage: msg,
    messageSeq: state.messageSeq + 1,
  };
}

function addClue(clues: ClueId[], clueId: ClueId): ClueId[] {
  return clues.includes(clueId) ? clues : [...clues, clueId];
}

function addItem(inventory: ItemId[], itemId: ItemId): ItemId[] {
  return inventory.includes(itemId) ? inventory : [...inventory, itemId];
}

function removeItems(inventory: ItemId[], toRemove: ItemId[]): ItemId[] {
  return inventory.filter((id) => !toRemove.includes(id));
}

function hasItem(state: GameState, itemId: ItemId): boolean {
  return state.inventory.includes(itemId);
}

/**
 * Combines compatible items in inventory:
 * 1) half_key + half_key_2 -> repaired_key
 * 2) rope + iron_hook + rope_clip -> rope_hook (when all 3 are in inventory and any two are combined)
 */
export function combineItems(
  state: GameState,
  itemA: ItemId,
  itemB: ItemId,
): InteractionFeedback {
  if (itemA === itemB) {
    return { state };
  }
  const pair = new Set<ItemId>([itemA, itemB]);

  // Recipe 1: Repaired Key
  if (pair.has('half_key') && pair.has('half_key_2')) {
    if (!hasItem(state, 'half_key') || !hasItem(state, 'half_key_2')) {
      return { state: withMsg(state, '缺少其中一半斷鑰。') };
    }
    const nextInv = addItem(removeItems(state.inventory, ['half_key', 'half_key_2']), 'repaired_key');
    return {
      state: withMsg(state, '兩截斷鑰密合卡緊，組合成了「拼合鑰匙」。', {
        inventory: nextInv,
        selectedItem: 'repaired_key',
      }),
      sound: 'unlock',
    };
  }

  // Recipe 2: Rope + Iron Hook + Rope Clip -> Rope Hook
  const climbParts: ItemId[] = ['rope', 'iron_hook', 'rope_clip'];
  if (climbParts.includes(itemA) && climbParts.includes(itemB)) {
    const missing = climbParts.filter((id) => !hasItem(state, id));
    if (missing.length > 0) {
      const missingNames = missing.map((id) => ITEM_META[id].name).join('、');
      return {
        state: withMsg(state, `還缺少「${missingNames}」，收集齊全後即可組裝繩索攀鉤。`),
        sound: 'locked',
      };
    }
    const nextInv = addItem(removeItems(state.inventory, climbParts), 'rope_hook');
    return {
      state: withMsg(state, '以繩索扣將舊麻繩與重型鐵鉤牢固綁定，製成了「繩索攀鉤」。', {
        inventory: nextInv,
        selectedItem: 'rope_hook',
      }),
      sound: 'unlock',
    };
  }

  return {
    state: withMsg(
      state,
      `「${ITEM_META[itemA].name}」與「${ITEM_META[itemB].name}」無法組合。`,
    ),
  };
}

/**
 * Submits a 4-digit code to either Room 3 key_locker or Room 5 gate_keypad.
 */
export function submitKeypadCode(
  state: GameState,
  target: 'key_locker' | 'gate_keypad',
  code: string,
): InteractionFeedback {
  const cleaned = code.trim();
  if (target === 'key_locker') {
    if (cleaned === CODES.key_locker) {
      return {
        state: withMsg(state, '密碼正確！鑰匙櫃鎖扣彈開，露出裡面的大門鑰匙、萬用鑰匙與斷電位置圖。', {
          objects: { ...state.objects, key_locker: 'open' },
          activeModal: null,
        }),
        sound: 'keypad_ok',
      };
    }
    return {
      state: withMsg(state, '密碼錯誤。請檢查樓梯門觀察孔與檔案抽屜裡的數字線索。'),
      sound: 'keypad_err',
    };
  }

  // Room 5 gate keypad
  if (cleaned === CODES.gate_keypad) {
    const nextObjects: ObjectStateMap = {
      ...state.objects,
      keypad: 'unlocked',
    };
    const bothReady = nextObjects.key_slots === 'inserted';
    if (bothReady) {
      nextObjects.main_gate = 'open';
      nextObjects.barrier = 'up';
      return {
        state: withMsg(
          state,
          '密碼盤亮起綠燈！齒輪連桿轉動，大門柵門橫向滑開，升降欄杆隨之升起——逃生通道已完全開啟！',
          {
            objects: nextObjects,
            activeModal: null,
          },
        ),
        sound: 'victory',
      };
    }
    return {
      state: withMsg(state, '密碼盤亮起綠燈！仍須在機構牆雙鑰孔插入大門鑰匙與萬用鑰匙。', {
        objects: nextObjects,
        activeModal: null,
      }),
      sound: 'keypad_ok',
    };
  }
  return {
    state: withMsg(state, '密碼錯誤。請對照大門警衛亭登記簿與牢房牆面刻痕。'),
    sound: 'keypad_err',
  };
}

/**
 * Transitions the player to a target room (only if visited or via unlocked portal).
 */
export function transitionRoom(
  state: GameState,
  targetRoom: RoomId,
  entryPortalId: string | null,
): GameState {
  const visitedRooms = state.visitedRooms.includes(targetRoom)
    ? state.visitedRooms
    : [...state.visitedRooms, targetRoom];
  return {
    ...state,
    currentRoom: targetRoom,
    entryPortalId,
    visitedRooms,
    isHidingInCloset: false,
    activeModal: null,
  };
}

export function triggerEscapeVictory(state: GameState): GameState {
  const totalClues = Object.keys(CLUE_META).length;
  const clearedLevels = state.clearedLevels.includes('L1')
    ? state.clearedLevels
    : [...state.clearedLevels, 'L1' as const];
  return {
    ...state,
    phase: 'gameover',
    activeModal: null,
    clearedLevels,
    endingType: 'chapter_clear',
    victorySnapshot: {
      clearSeconds: Math.round(state.elapsedSeconds),
      cluesFound: state.discoveredClues.length,
      totalClues,
      itemsCollected: state.inventory.length,
      alertsTriggered: state.alertsTriggered,
      endingType: 'chapter_clear',
      clearedLevel: 'L1',
      nextLevelStartRoom: 'room_10_well',
      collectiblesFound: state.collectibles.length,
    },
    lastMessage: '你穿過開啟的鐵柵與升起的欄杆，成功逃離廢棄監獄！可繼續前往第二關下水道。',
    messageSeq: state.messageSeq + 1,
  };
}

/**
 * Master pure interaction resolver for every interactable 3D object across all 47 campaign rooms.
 */
export function interactWithObject(
  state: GameState,
  objectId: string,
): InteractionFeedback {
  // Delegate campaign expansion rooms, branch doors, collectibles & archive pedestals cleanly
  const campaignRes = interactCampaignObject(state, objectId);
  if (campaignRes) {
    return campaignRes;
  }

  const obj = state.objects;
  const sel = state.selectedItem;

  // ===========================================================================
  // ROOM 1: room_01_cell (單人牢房)
  // ===========================================================================
  if (objectId === 'clue_wall_carving') {
    const discoveredClues = addClue(state.discoveredClues, 'clue_wall_carving');
    return {
      state: withMsg(state, '南牆抹灰處刻著三個幾何符號：△ → □ → ○。已記錄至筆記。', {
        discoveredClues,
        activeModal: { type: 'clue', clueId: 'clue_wall_carving' },
      }),
      sound: 'paper',
    };
  }

  if (objectId === 'mug') {
    if (obj.mug === 'taken') return { state };
    return {
      state: withMsg(state, '拾取了「搪瓷杯」。杯內只有乾涸的茶漬。', {
        objects: { ...obj, mug: 'taken' },
        inventory: addItem(state.inventory, 'mug'),
      }),
      sound: 'pickup',
    };
  }

  if (objectId === 'note_pillow') {
    const discoveredClues = addClue(state.discoveredClues, 'clue_note_pillow');
    const nextObjects = obj.note_pillow === 'inplace' ? { ...obj, note_pillow: 'taken' as const } : obj;
    const nextInv = addItem(state.inventory, 'note_pillow');
    return {
      state: withMsg(state, '從稻草外露的枕頭下翻出一張泛黃字條。', {
        objects: nextObjects,
        inventory: nextInv,
        discoveredClues,
        activeModal: { type: 'clue', clueId: 'clue_note_pillow' },
      }),
      sound: 'paper',
    };
  }

  if (objectId === 'toilet_tank') {
    if (obj.toilet_tank === 'closed') {
      return {
        state: withMsg(state, '掀開生鏽鐵水箱蓋，濁水中隱約閃著一片金屬反光。', {
          objects: { ...obj, toilet_tank: 'open' },
        }),
        sound: 'metal_open',
      };
    }
    if (obj.metal_sliver === 'inplace') {
      return {
        state: withMsg(state, '從水箱濁水中取出「薄鐵片」。邊緣頗為鋒利。', {
          objects: { ...obj, metal_sliver: 'taken' },
          inventory: addItem(state.inventory, 'metal_sliver'),
          selectedItem: 'metal_sliver',
        }),
        sound: 'pickup_metal',
      };
    }
    return {
      state: withMsg(state, '水箱裡只剩下泛黃的死水與鏽垢。'),
      sound: 'water_slosh',
    };
  }

  if (objectId === 'metal_sliver') {
    if (obj.toilet_tank !== 'open' || obj.metal_sliver === 'taken') return { state };
    return {
      state: withMsg(state, '從水箱中取出「薄鐵片」。', {
        objects: { ...obj, metal_sliver: 'taken' },
        inventory: addItem(state.inventory, 'metal_sliver'),
        selectedItem: 'metal_sliver',
      }),
      sound: 'pickup_metal',
    };
  }

  if (objectId === 'mat') {
    if (obj.mat === 'laid') {
      return {
        state: withMsg(state, '將發硬的草蓆捲至床頭，露出下方拼縫鬆動的舊木床板。', {
          objects: { ...obj, mat: 'lifted' },
        }),
        sound: 'mat_roll',
      };
    }
    return {
      state: withMsg(state, '草蓆已捲起，下方床板邊緣有撬動痕跡。'),
      sound: 'cloth_rustle',
    };
  }

  if (objectId === 'bed_board') {
    if (obj.mat !== 'lifted') {
      return {
        state: withMsg(state, '草蓆平鋪在床板上，請先掀起草蓆。'),
        sound: 'cloth_rustle',
      };
    }
    if (obj.bed_board === 'closed') {
      if (hasItem(state, 'metal_sliver')) {
        return {
          state: withMsg(state, '用薄鐵片撬起床板，繞床尾橫樑掀開約 60°，露出襯著舊報紙的暗格夾層！', {
            objects: { ...obj, bed_board: 'open' },
          }),
          sound: 'wood_board_lift',
        };
      }
      return {
        state: withMsg(state, '床板卡得太緊，徒手扳不開，需要薄鐵片之類的硬物撬縫。'),
        sound: 'wood_knock',
      };
    }
    if (obj.half_key === 'inplace') {
      return {
        state: withMsg(state, '從床板夾層舊報紙上拾取「半截鑰匙（前段）」。', {
          objects: { ...obj, half_key: 'taken' },
          inventory: addItem(state.inventory, 'half_key'),
        }),
        sound: 'metal_key_jingle',
      };
    }
    return {
      state: withMsg(state, '床板夾層裡只剩泛黃碎報紙。'),
      sound: 'wood_knock',
    };
  }

  if (objectId === 'half_key') {
    if (obj.bed_board !== 'open' || obj.half_key === 'taken') return { state };
    return {
      state: withMsg(state, '從床板夾層拾取「半截鑰匙（前段）」。', {
        objects: { ...obj, half_key: 'taken' },
        inventory: addItem(state.inventory, 'half_key'),
      }),
      sound: 'metal_key_jingle',
    };
  }

  if (objectId === 'hook') {
    if (obj.hook === 'taken') return { state };
    if (hasItem(state, 'metal_sliver')) {
      return {
        state: withMsg(state, '用薄鐵片從南牆鬆動的磚縫裡挑出「小鐵鉤」。', {
          objects: { ...obj, hook: 'taken' },
          inventory: addItem(state.inventory, 'hook'),
          selectedItem: 'hook',
        }),
        sound: 'pry_brick',
      };
    }
    return {
      state: withMsg(state, '南牆磚縫深處卡著一根鐵鉤，手指伸不進去，需要薄鐵片挑出來。'),
      sound: 'locked',
    };
  }

  if (objectId === 'meal_slot') {
    if (obj.meal_slot === 'closed') {
      return {
        state: withMsg(state, '拉開北牆牢門旁的生鐵遞食小閘，可從縫隙窺見門外鎖閂。', {
          objects: { ...obj, meal_slot: 'open' },
        }),
        sound: 'metal_open',
      };
    }
    if (obj.cell_door === 'closed' && hasItem(state, 'hook')) {
      return {
        state: withMsg(state, '將小鐵鉤伸出遞食口，精準撥開門外生鏽鎖閂！牢門緩緩向內打開 90°。', {
          objects: { ...obj, cell_door: 'open' },
        }),
        sound: 'unlock',
      };
    }
    if (obj.cell_door === 'closed') {
      return {
        state: withMsg(state, '遞食口已經打開，手臂伸不到門外鎖閂，需要一根細長鐵鉤。'),
      };
    }
    return { state: withMsg(state, '遞食口已開啟，牢門也已解鎖。') };
  }

  if (objectId === 'cell_door' || objectId === 'door_cell_exit') {
    if (obj.cell_door === 'closed') {
      if (obj.meal_slot === 'open' && hasItem(state, 'hook')) {
        return {
          state: withMsg(state, '透過已開啟的遞食口以小鐵鉤撥開鎖閂，生鏽牢門應聲打開 90°！', {
            objects: { ...obj, cell_door: 'open' },
          }),
          sound: 'unlock',
        };
      }
      if (obj.meal_slot === 'closed') {
        return {
          state: withMsg(state, '鐵欄牢門從外側扣上鎖閂。門邊有個生鐵遞食口可以打開。'),
          sound: 'metal_bar_rattle',
        };
      }
      return {
        state: withMsg(state, '鎖閂位於門外側，需要找到小鐵鉤從遞食口伸出去撥開。'),
        sound: 'metal_bar_rattle',
      };
    }
    // Door is open -> transition between room_01_cell and room_02_corridor
    if (state.currentRoom === 'room_01_cell') {
      const next = transitionRoom(state, 'room_02_corridor', 'door_cell_entry');
      return {
        state: withMsg(next, '踏出單人牢房，進入陰冷昏暗的監獄長廊。留意上方巡邏光束！'),
        sound: 'step',
        transitionToRoom: { roomId: 'room_02_corridor', entryPortalId: 'door_cell_entry' },
      };
    }
    const next = transitionRoom(state, 'room_01_cell', 'door_cell_exit');
    return {
      state: withMsg(next, '返回單人牢房。'),
      sound: 'step',
      transitionToRoom: { roomId: 'room_01_cell', entryPortalId: 'door_cell_exit' },
    };
  }

  // ===========================================================================
  // ROOM 2: room_02_corridor (走廊・梯間)
  // ===========================================================================
  if (objectId === 'door_cell_entry') {
    const next = transitionRoom(state, 'room_01_cell', 'door_cell_exit');
    return {
      state: withMsg(next, '穿過開啟的牢門，返回單人牢房。'),
      sound: 'step',
      transitionToRoom: { roomId: 'room_01_cell', entryPortalId: 'door_cell_exit' },
    };
  }

  if (objectId === 'clue_duty_roster') {
    const discoveredClues = addClue(state.discoveredClues, 'clue_duty_roster');
    return {
      state: withMsg(state, '檢視軟木告示板上的巡邏路線圖與泛黃值班表。', {
        discoveredClues,
        activeModal: { type: 'clue', clueId: 'clue_duty_roster' },
      }),
      sound: 'paper',
    };
  }

  if (objectId === 'closet') {
    if (obj.closet === 'closed') {
      return {
        state: withMsg(state, '拉開斑駁木壁櫥門，內部空間剛好能藏身躲避巡邏燈。再次點擊可藏入／離開。', {
          objects: { ...obj, closet: 'open' },
        }),
        sound: 'wood_open',
      };
    }
    const hiding = !state.isHidingInCloset;
    return {
      state: withMsg(
        state,
        hiding ? '你側身躲入木壁櫥陰影中，巡邏光束無法察覺你。' : '你從木壁櫥走了出來。',
        { isHidingInCloset: hiding },
      ),
      sound: 'wood_open',
    };
  }

  if (objectId === 'hydrant') {
    if (obj.hydrant === 'closed') {
      return {
        state: withMsg(state, '打開紅漆剝落的消防栓鐵門，裡面藏著一捲粗舊麻繩。', {
          objects: { ...obj, hydrant: 'open' },
        }),
        sound: 'metal_open',
      };
    }
    if (obj.rope === 'inplace') {
      return {
        state: withMsg(state, '從消防栓箱內拾取「舊麻繩」。', {
          objects: { ...obj, rope: 'taken' },
          inventory: addItem(state.inventory, 'rope'),
        }),
        sound: 'pickup',
      };
    }
    return { state: withMsg(state, '消防栓箱內已空無一物。'), sound: 'metal_latch' };
  }

  if (objectId === 'rope') {
    if (obj.hydrant !== 'open' || obj.rope === 'taken') return { state };
    return {
      state: withMsg(state, '從消防栓箱內拾取「舊麻繩」。', {
        objects: { ...obj, rope: 'taken' },
        inventory: addItem(state.inventory, 'rope'),
      }),
      sound: 'pickup',
    };
  }

  if (objectId === 'floor_grate') {
    if (obj.floor_grate === 'covered') {
      if (hasItem(state, 'metal_sliver') || hasItem(state, 'screwdriver')) {
        return {
          state: withMsg(state, '以鐵片撬開生鏽地溝格板，淤泥旁躺著另一半斷裂鑰匙！', {
            objects: { ...obj, floor_grate: 'lifted' },
          }),
          sound: 'metal_scrape',
        };
      }
      return {
        state: withMsg(state, '生鐵地溝格板鏽死卡住，需要薄鐵片撬開。'),
        sound: 'metal_clank',
      };
    }
    if (obj.half_key_2 === 'inplace') {
      return {
        state: withMsg(state, '從地溝取出「半截鑰匙（後段）」。可在下方道具欄與前半截組合！', {
          objects: { ...obj, half_key_2: 'taken' },
          inventory: addItem(state.inventory, 'half_key_2'),
        }),
        sound: 'metal_key_jingle',
      };
    }
    return { state: withMsg(state, '地溝裡只剩下潮濕淤泥。'), sound: 'water_slosh' };
  }

  if (objectId === 'half_key_2') {
    if (obj.floor_grate !== 'lifted' || obj.half_key_2 === 'taken') return { state };
    return {
      state: withMsg(state, '拾取「半截鑰匙（後段）」。可在道具欄將兩半鑰匙組合！', {
        objects: { ...obj, half_key_2: 'taken' },
        inventory: addItem(state.inventory, 'half_key_2'),
      }),
      sound: 'metal_key_jingle',
    };
  }

  if (objectId === 'board_padlock' || objectId === 'guard_key') {
    if (obj.board_padlock === 'locked') {
      if (hasItem(state, 'repaired_key') || (hasItem(state, 'half_key') && hasItem(state, 'half_key_2'))) {
        // Auto-combine smoothly if player holds both halves, or use repaired_key directly
        let inv = state.inventory;
        if (!hasItem(state, 'repaired_key')) {
          inv = addItem(removeItems(inv, ['half_key', 'half_key_2']), 'repaired_key');
        }
        return {
          state: withMsg(state, '將拼合鑰匙插入掛鎖轉動，鐵鏈鬆脫！現在可以取下值班室鑰匙了。', {
            objects: { ...obj, board_padlock: 'unlocked' },
            inventory: inv,
          }),
          sound: 'unlock',
        };
      }
      return {
        state: withMsg(state, '鑰匙板上的鐵鏈被生鏽掛鎖扣住，需要完整的「拼合鑰匙」才能開啟。'),
        sound: 'metal_chain',
      };
    }
    if (obj.guard_key === 'inplace') {
      return {
        state: withMsg(state, '從鑰匙掛板取下「值班室鑰匙」。', {
          objects: { ...obj, guard_key: 'taken' },
          inventory: addItem(state.inventory, 'guard_key'),
          selectedItem: 'guard_key',
        }),
        sound: 'metal_key_jingle',
      };
    }
    return { state: withMsg(state, '鑰匙掛板上已空。'), sound: 'metal_latch' };
  }

  if (objectId === 'stair_door') {
    const discoveredClues = addClue(state.discoveredClues, 'clue_stair_peephole');
    return {
      state: withMsg(state, '樓梯門從外側封死，但撥開觀察孔鐵蓋後發現門框刻著「4 7 _ _」。', {
        objects: { ...obj, stair_door: 'open' },
        discoveredClues,
        activeModal: { type: 'clue', clueId: 'clue_stair_peephole' },
      }),
      sound: 'metal_open',
    };
  }

  if (objectId === 'end_gate' || objectId === 'door_to_guard') {
    if (obj.end_gate === 'closed') {
      if (hasItem(state, 'guard_key')) {
        return {
          state: withMsg(state, '用值班室鑰匙解開盡頭鐵門！門扇緩緩推開，前方即是警衛值班室。', {
            objects: { ...obj, end_gate: 'open' },
          }),
          sound: 'unlock',
        };
      }
      return {
        state: withMsg(state, '盡頭生鐵門上鎖，需要「值班室鑰匙」。'),
        sound: 'locked',
      };
    }
    if (state.currentRoom === 'room_02_corridor') {
      const next = transitionRoom(state, 'room_03_guard', 'door_guard_entry');
      return {
        state: withMsg(next, '進入警衛值班室。暖黃檯燈照亮雜亂的辦公桌與監視器牆。'),
        sound: 'step',
        transitionToRoom: { roomId: 'room_03_guard', entryPortalId: 'door_guard_entry' },
      };
    }
    const next = transitionRoom(state, 'room_02_corridor', 'door_to_guard');
    return {
      state: withMsg(next, '返回走廊・梯間。'),
      sound: 'step',
      transitionToRoom: { roomId: 'room_02_corridor', entryPortalId: 'door_to_guard' },
    };
  }

  // ===========================================================================
  // ROOM 3: room_03_guard (警衛值班室)
  // ===========================================================================
  if (objectId === 'door_guard_entry') {
    const next = transitionRoom(state, 'room_02_corridor', 'door_to_guard');
    return {
      state: withMsg(next, '返回走廊・梯間。'),
      sound: 'step',
      transitionToRoom: { roomId: 'room_02_corridor', entryPortalId: 'door_to_guard' },
    };
  }

  if (objectId === 'monitor') {
    const nextView = obj.monitor === 'view_corridor' ? 'view_yard' : 'view_corridor';
    const discoveredClues =
      nextView === 'view_yard'
        ? addClue(state.discoveredClues, 'clue_monitor_yard')
        : state.discoveredClues;
    return {
      state: withMsg(
        state,
        nextView === 'view_yard'
          ? '監視器切換至「放風場視角」：可見圍牆通電網、斷電箱與瞭望台掃燈！'
          : '監視器切換回「走廊視角」。',
        {
          objects: { ...obj, monitor: nextView },
          discoveredClues,
          activeModal:
            nextView === 'view_yard' ? { type: 'clue', clueId: 'clue_monitor_yard' } : null,
        },
      ),
      sound: 'switch',
    };
  }

  if (objectId === 'alarm_bell') {
    const nextAlarm = obj.alarm_bell === 'idle' ? 'triggered' : 'idle';
    return {
      state: withMsg(
        state,
        nextAlarm === 'triggered'
          ? '測試按壓警報鈴開關——紅燈亮起，幸好外部線路早已老化未引來守衛。'
          : '將警報鈴切換回待機滅燈狀態。',
        { objects: { ...obj, alarm_bell: nextAlarm } },
      ),
      sound: nextAlarm === 'triggered' ? 'alarm' : 'switch',
    };
  }

  if (objectId === 'file_drawer') {
    const discoveredClues = addClue(state.discoveredClues, 'clue_file_note');
    return {
      state: withMsg(state, '拉開灰綠鐵皮檔案抽屜，裡面藏著記載鑰匙櫃後兩碼（2 9）的殘頁。', {
        objects: { ...obj, file_drawer: 'open' },
        discoveredClues,
        activeModal: { type: 'clue', clueId: 'clue_file_note' },
      }),
      sound: 'metal_open',
    };
  }

  if (objectId === 'hidden_drawer') {
    const discoveredClues = addClue(state.discoveredClues, 'clue_hidden_note');
    if (obj.hidden_drawer === 'closed') {
      return {
        state: withMsg(state, '拉開辦公桌下的木質暗格，露出「警衛鑰匙卡」與門禁備忘！', {
          objects: { ...obj, hidden_drawer: 'open' },
          discoveredClues,
        }),
        sound: 'wood_drawer',
      };
    }
    if (obj.key_card === 'inplace') {
      return {
        state: withMsg(state, '從桌下暗格拾取「警衛鑰匙卡」。', {
          objects: { ...obj, key_card: 'taken' },
          inventory: addItem(state.inventory, 'key_card'),
          selectedItem: 'key_card',
          discoveredClues,
          activeModal: { type: 'clue', clueId: 'clue_hidden_note' },
        }),
        sound: 'pickup_small',
      };
    }
    return {
      state: withMsg(state, '重讀暗格內的門禁備忘。', {
        activeModal: { type: 'clue', clueId: 'clue_hidden_note' },
      }),
      sound: 'paper_note',
    };
  }

  if (objectId === 'key_card') {
    if (obj.hidden_drawer !== 'open' || obj.key_card === 'taken') return { state };
    return {
      state: withMsg(state, '從桌下暗格拾取「警衛鑰匙卡」。', {
        objects: { ...obj, key_card: 'taken' },
        inventory: addItem(state.inventory, 'key_card'),
        selectedItem: 'key_card',
      }),
      sound: 'pickup_small',
    };
  }

  if (objectId === 'pliers' || objectId === 'screwdriver' || objectId === 'flashlight') {
    if (obj[objectId] === 'taken') return { state };
    const extraHint =
      objectId === 'flashlight' ? ' 按 [F] 鍵可開關手電筒。' : '';
    return {
      state: withMsg(state, `拾取了「${ITEM_META[objectId].name}」。${extraHint}`, {
        objects: { ...obj, [objectId]: 'taken' },
        inventory: addItem(state.inventory, objectId),
      }),
      sound: objectId === 'flashlight' ? 'pickup' : 'pickup_metal',
    };
  }

  if (objectId === 'key_locker') {
    if (obj.key_locker === 'locked') {
      return {
        state: withMsg(state, '鑰匙櫃裝有四位數密碼鎖。請輸入密碼。', {
          activeModal: { type: 'keypad', target: 'key_locker' },
        }),
        sound: 'keypad_press',
      };
    }
    // Convenience: clicking open locker picks up next remaining item inside
    if (obj.main_key === 'inplace') return interactWithObject(state, 'main_key');
    if (obj.master_key === 'inplace') return interactWithObject(state, 'master_key');
    if (obj.breaker_map === 'inplace') return interactWithObject(state, 'breaker_map');
    return { state: withMsg(state, '鑰匙櫃內的重要鑰匙與圖紙都已取走。'), sound: 'metal_latch' };
  }

  if (objectId === 'main_key' || objectId === 'master_key' || objectId === 'breaker_map') {
    if (obj.key_locker !== 'open' || obj[objectId] === 'taken') return { state };
    const discoveredClues =
      objectId === 'breaker_map'
        ? addClue(state.discoveredClues, 'clue_breaker_map')
        : state.discoveredClues;
    return {
      state: withMsg(state, `從鑰匙櫃內取得「${ITEM_META[objectId].name}」。`, {
        objects: { ...obj, [objectId]: 'taken' },
        inventory: addItem(state.inventory, objectId),
        discoveredClues,
        activeModal:
          objectId === 'breaker_map' ? { type: 'clue', clueId: 'clue_breaker_map' } : null,
      }),
      sound: objectId === 'breaker_map' ? 'paper_note' : 'metal_key_jingle',
    };
  }

  if (objectId === 'back_door' || objectId === 'door_to_yard') {
    if (obj.back_door === 'closed') {
      if (hasItem(state, 'key_card') || hasItem(state, 'master_key')) {
        return {
          state: withMsg(state, '刷過警衛鑰匙卡，後門門鎖彈開！陰冷的室外空氣湧入室內。', {
            objects: { ...obj, back_door: 'open' },
          }),
          sound: 'card_beep',
        };
      }
      return {
        state: withMsg(state, '通往放風場的後門裝有磁卡鎖，需在辦公桌下暗格尋找「警衛鑰匙卡」。'),
        sound: 'locked',
      };
    }
    if (state.currentRoom === 'room_03_guard') {
      const next = transitionRoom(state, 'room_04_yard', 'door_yard_entry');
      return {
        state: withMsg(next, '踏入陰沉潮濕的放風場。避開瞭望台掃燈，尋找棚下工具箱與牆邊斷電箱！'),
        sound: 'step',
        transitionToRoom: { roomId: 'room_04_yard', entryPortalId: 'door_yard_entry' },
      };
    }
    const next = transitionRoom(state, 'room_03_guard', 'door_to_yard');
    return {
      state: withMsg(next, '返回警衛值班室。'),
      sound: 'step',
      transitionToRoom: { roomId: 'room_03_guard', entryPortalId: 'door_to_yard' },
    };
  }

  // ===========================================================================
  // ROOM 4: room_04_yard (放風場・圍牆邊)
  // ===========================================================================
  if (objectId === 'door_yard_entry') {
    const next = transitionRoom(state, 'room_03_guard', 'door_to_yard');
    return {
      state: withMsg(next, '穿過後門返回警衛值班室。'),
      sound: 'step',
      transitionToRoom: { roomId: 'room_03_guard', entryPortalId: 'door_to_yard' },
    };
  }

  if (objectId === 'toolbox') {
    if (obj.toolbox === 'locked') {
      if (hasItem(state, 'screwdriver') || hasItem(state, 'master_key') || hasItem(state, 'pliers')) {
        return {
          state: withMsg(state, '撬開鏽死的生鐵工具箱蓋，內藏重型鐵鉤、鋼絲剪鉗與繩索扣環！', {
            objects: { ...obj, toolbox: 'open' },
          }),
          sound: 'metal_open',
        };
      }
      return {
        state: withMsg(state, '工具箱鎖扣鏽死，需要值班室裡的一字起子或萬用鑰匙撬開。'),
        sound: 'locked',
      };
    }
    if (obj.wire_cutter === 'inplace') return interactWithObject(state, 'wire_cutter');
    if (obj.iron_hook === 'inplace') return interactWithObject(state, 'iron_hook');
    if (obj.rope_clip === 'inplace') return interactWithObject(state, 'rope_clip');
    return { state: withMsg(state, '工具箱裡的工具已全部取走。') };
  }

  if (objectId === 'iron_hook' || objectId === 'wire_cutter' || objectId === 'rope_clip') {
    if (obj.toolbox !== 'open' || obj[objectId] === 'taken') return { state };
    return {
      state: withMsg(state, `從工具箱取得「${ITEM_META[objectId].name}」。`, {
        objects: { ...obj, [objectId]: 'taken' },
        inventory: addItem(state.inventory, objectId),
      }),
      sound: 'pickup_metal',
    };
  }

  if (objectId === 'old_cloth' || objectId === 'spring') {
    if (obj[objectId] === 'taken') return { state };
    return {
      state: withMsg(state, `從牆角垃圾堆中拾得「${ITEM_META[objectId].name}」。`, {
        objects: { ...obj, [objectId]: 'taken' },
        inventory: addItem(state.inventory, objectId),
      }),
      sound: objectId === 'old_cloth' ? 'cloth_rustle' : 'pickup_metal',
    };
  }

  if (objectId === 'breaker') {
    if (obj.breaker === 'on') {
      return {
        state: withMsg(state, '用力拉下老化黑膠閘刀手柄！低沉電流嗡鳴戛然而止，圍牆電網已斷電！', {
          objects: { ...obj, breaker: 'off' },
        }),
        sound: 'electric_breaker',
      };
    }
    return {
      state: withMsg(state, '斷電箱閘刀已拉下，圍牆高壓電網處於安全斷電狀態。'),
      sound: 'switch',
    };
  }

  if (objectId === 'fence') {
    if (obj.breaker === 'on') {
      return {
        state: withMsg(state, '警告！圍牆鐵絲網仍通著高壓電，觸碰會觸發警戒！請先拉下牆邊斷電箱閘刀。', {
          alertsTriggered: state.alertsTriggered + 1,
          objects: { ...obj, alarm_bell: 'triggered' },
        }),
        sound: 'alarm',
      };
    }
    if (obj.fence === 'intact') {
      if (hasItem(state, 'wire_cutter')) {
        return {
          state: withMsg(state, '以鋼絲剪鉗剪破斷電後的鐵絲網，斷裂鐵絲外翻露出可鑽過的缺口！再次互動可前往警衛亭。', {
            objects: { ...obj, fence: 'cut' },
          }),
          sound: 'cut',
        };
      }
      if (hasItem(state, 'rope_hook')) {
        return {
          state: withMsg(state, '將繩索攀鉤甩上無電圍牆頂端固定！再次互動即可翻越進入大門警衛亭。', {
            objects: { ...obj, rope_hook_placed: 'placed' },
          }),
          sound: 'metal_chain',
        };
      }
      return {
        state: withMsg(state, '電網已斷電，但需要「鋼絲剪鉗」剪開缺口，或組裝「繩索攀鉤」翻牆。'),
        sound: 'metal_bar_rattle',
      };
    }
    // Fence is cut -> proceed to room_05_gate
    const next = transitionRoom(state, 'room_05_gate', 'door_gate_entry');
    return {
      state: withMsg(next, '從鐵絲網缺口鑽出圍牆，潛入大門警衛亭。最後一步就在眼前！'),
      sound: 'step',
      transitionToRoom: { roomId: 'room_05_gate', entryPortalId: 'door_gate_entry' },
    };
  }

  if (objectId === 'climb_point') {
    if (obj.breaker === 'on') {
      return {
        state: withMsg(state, '上方鐵絲網仍通電！先拉下斷電箱閘刀再嘗試翻牆。', {
          alertsTriggered: state.alertsTriggered + 1,
        }),
        sound: 'alarm',
      };
    }
    if (obj.rope_hook_placed === 'none') {
      if (hasItem(state, 'rope_hook')) {
        return {
          state: withMsg(state, '將「繩索攀鉤」牢牢鉤掛於圍牆頂端！再次點擊即可攀越前往警衛亭。', {
            objects: { ...obj, rope_hook_placed: 'placed' },
          }),
          sound: 'metal_chain',
        };
      }
      return {
        state: withMsg(state, '此處圍牆較低適合攀爬，請在道具欄組合「舊麻繩＋重型鐵鉤＋繩索扣環」製成繩索攀鉤。'),
        sound: 'locked',
      };
    }
    const next = transitionRoom(state, 'room_05_gate', 'door_gate_entry');
    return {
      state: withMsg(next, '拉著繩索攀鉤翻過圍牆，順利抵達大門警衛亭！'),
      sound: 'step',
      transitionToRoom: { roomId: 'room_05_gate', entryPortalId: 'door_gate_entry' },
    };
  }

  if (objectId === 'drain_grate') {
    if (obj.drain_grate === 'covered') {
      if (hasItem(state, 'wire_cutter') || hasItem(state, 'pliers')) {
        return {
          state: withMsg(state, '剪斷鏽蝕鐵銷並掀起排水溝鐵柵蓋，下方暗渠可繞過圍牆直通警衛亭！', {
            objects: { ...obj, drain_grate: 'cut_open' },
          }),
          sound: 'cut',
        };
      }
      return {
        state: withMsg(state, '排水溝鐵蓋被生鐵銷卡住，需要「鋼絲剪鉗」或「生鏽鉗子」剪開。'),
        sound: 'locked',
      };
    }
    const next = transitionRoom(state, 'room_05_gate', 'door_gate_entry');
    return {
      state: withMsg(next, '沿排水暗溝潛行繞過圍牆，進入大門警衛亭！'),
      sound: 'step',
      transitionToRoom: { roomId: 'room_05_gate', entryPortalId: 'door_gate_entry' },
    };
  }

  // ===========================================================================
  // ROOM 5: room_05_gate (大門警衛亭)
  // ===========================================================================
  if (objectId === 'door_gate_entry') {
    const next = transitionRoom(state, 'room_04_yard', 'door_yard_exit_back');
    return {
      state: withMsg(next, '返回放風場・圍牆邊。'),
      sound: 'step',
      transitionToRoom: { roomId: 'room_04_yard', entryPortalId: 'door_yard_exit_back' },
    };
  }

  if (objectId === 'clue_gate_logbook') {
    const discoveredClues = addClue(state.discoveredClues, 'clue_gate_logbook');
    return {
      state: withMsg(state, '翻開桌上登記簿，找到大門密碼盤的推算公式。', {
        discoveredClues,
        activeModal: { type: 'clue', clueId: 'clue_gate_logbook' },
      }),
      sound: 'paper',
    };
  }

  if (objectId === 'key_slots') {
    if (obj.key_slots === 'inserted') {
      return {
        state: withMsg(
          state,
          obj.keypad === 'unlocked'
            ? '雙鑰與密碼皆已就位，大門柵門已經開啟！'
            : '雙鑰已就位，請解開旁邊的黃銅密碼盤。',
        ),
      };
    }
    const hasMain = hasItem(state, 'main_key');
    const hasMaster = hasItem(state, 'master_key');

    let nextSlot: ObjectStateMap['key_slots'] = obj.key_slots;
    if (hasMain && hasMaster) {
      nextSlot = 'inserted';
    } else if (hasMain && nextSlot === 'empty') {
      nextSlot = 'partial_main';
    } else if (hasMaster && nextSlot === 'empty') {
      nextSlot = 'partial_master';
    } else if (hasMain && nextSlot === 'partial_master') {
      nextSlot = 'inserted';
    } else if (hasMaster && nextSlot === 'partial_main') {
      nextSlot = 'inserted';
    } else {
      return {
        state: withMsg(state, '機構牆上有兩個黃銅鑰匙孔，需要從警衛值班室鑰匙櫃取得「大門鑰匙」與「萬用鑰匙」。'),
        sound: 'locked',
      };
    }

    const nextObjects: ObjectStateMap = { ...obj, key_slots: nextSlot };
    if (nextSlot === 'inserted' && nextObjects.keypad === 'unlocked') {
      nextObjects.main_gate = 'open';
      nextObjects.barrier = 'up';
      return {
        state: withMsg(
          state,
          '兩把鑰匙同時轉動到位！齒輪連桿嘎吱運轉，大門柵門橫向滑開，升降欄杆緩緩升起！',
          { objects: nextObjects },
        ),
        sound: 'victory',
      };
    }
    if (nextSlot === 'inserted') {
      return {
        state: withMsg(state, '已將「大門鑰匙」與「萬用鑰匙」同時插入雙鑰孔！接著請解鎖黃銅密碼盤。', {
          objects: nextObjects,
        }),
        sound: 'unlock',
      };
    }
    return {
      state: withMsg(state, '已插入其中一把鑰匙，仍需另一把鑰匙插入雙鑰孔。', {
        objects: nextObjects,
      }),
      sound: 'unlock',
    };
  }

  if (objectId === 'keypad') {
    if (obj.keypad === 'unlocked') {
      return {
        state: withMsg(
          state,
          obj.key_slots === 'inserted'
            ? '密碼盤已亮起綠燈，柵門與欄杆已完全開啟！'
            : '密碼盤已解鎖亮起綠燈，請在雙鑰孔插入兩把鑰匙。',
        ),
      };
    }
    return {
      state: withMsg(state, '氧化黃銅密碼盤等待輸入四位數大門放行密碼。', {
        activeModal: { type: 'keypad', target: 'gate_keypad' },
      }),
      sound: 'keypad_press',
    };
  }

  if (objectId === 'main_gate' || objectId === 'barrier') {
    if (obj.main_gate === 'open' && obj.barrier === 'up') {
      return {
        state: triggerEscapeVictory(state),
        sound: 'victory',
      };
    }
    const needsKeys = obj.key_slots !== 'inserted';
    const needsCode = obj.keypad !== 'unlocked';
    if (needsKeys && needsCode) {
      return {
        state: withMsg(state, '外大門柵門與升降欄杆仍處於封閉狀態，須同時插入雙鑰並解鎖黃銅密碼盤。'),
        sound: 'metal_bar_rattle',
      };
    }
    if (needsKeys) {
      return {
        state: withMsg(state, '密碼盤已解鎖，但機構牆雙鑰孔尚未插齊大門鑰匙與萬用鑰匙。'),
        sound: 'metal_bar_rattle',
      };
    }
    return {
      state: withMsg(state, '雙鑰已插齊，仍須解開黃銅密碼盤才會啟動齒輪開門。'),
      sound: 'metal_bar_rattle',
    };
  }

  // Fallback for inspecting selected item hint or generic prop
  if (sel) {
    return { state: withMsg(state, `這裡似乎用不上「${ITEM_META[sel].name}」。`) };
  }
  return { state };
}

/**
 * Returns a concise current objective string in Traditional Chinese for the top-left HUD.
 */
export function getCurrentObjective(state: GameState): string {
  const o = state.objects;
  switch (state.currentRoom) {
    case 'room_01_cell':
      if (o.metal_sliver === 'inplace') return '搜尋牢房水箱、枕下與牆面線索';
      if (o.hook === 'inplace') return '撬開床板夾層並從南牆磚縫取回鐵鉤';
      if (o.cell_door === 'closed') return '拉開遞食口並以小鐵鉤撥開門外鎖閂';
      return '穿過開啟的牢門前往走廊';
    case 'room_02_corridor':
      if (o.half_key_2 === 'inplace') return '避開巡邏燈，掀開地溝格板尋找另一半斷鑰';
      if (o.board_padlock === 'locked') return '組合兩截斷鑰，解開鑰匙板掛鎖';
      if (o.guard_key === 'inplace') return '取下鑰匙板上的值班室鑰匙';
      if (o.end_gate === 'closed') return '以值班室鑰匙開啟走廊盡頭鐵門';
      return '進入盡頭鐵門後的警衛值班室';
    case 'room_03_guard':
      if (o.key_locker === 'locked') return '查閱監視器、檔案抽屜與暗格，解開鑰匙櫃密碼';
      if (o.main_key === 'inplace' || o.master_key === 'inplace') return '取走鑰匙櫃內的大門鑰匙與萬用鑰匙';
      if (o.back_door === 'closed') return '使用桌下暗格的鑰匙卡開啟後門';
      return '穿過後門前往放風場';
    case 'room_04_yard':
      if (o.toolbox === 'locked') return '避開瞭望台掃燈，開啟棚下工具箱';
      if (o.breaker === 'on') return '拉下牆邊斷電箱閘刀切斷電網';
      if (o.fence === 'intact' && o.drain_grate === 'covered' && o.rope_hook_placed === 'none') {
        return '剪開鐵絲網、排水溝或用繩索攀鉤翻牆';
      }
      return '穿過突破口潛入大門警衛亭';
    case 'room_05_gate':
      if (o.key_slots !== 'inserted' && o.keypad !== 'unlocked') {
        return '插入雙鑰並依登記簿解鎖黃銅密碼盤';
      }
      if (o.key_slots !== 'inserted') return '將大門鑰匙與萬用鑰匙插入機構牆雙鑰孔';
      if (o.keypad !== 'unlocked') return '在黃銅密碼盤輸入四位數放行密碼';
      return '柵門已開、欄杆已升——穿過大門逃離監獄！';
    default:
      return getCampaignObjective(state);
  }
}
