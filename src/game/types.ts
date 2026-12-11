export type LevelId = 'L1' | 'L2' | 'L3' | 'L4' | 'L5' | 'L6' | 'HIDDEN';

export type RoomArchetype =
  | 'A'
  | 'B'
  | 'C'
  | 'D'
  | 'E'
  | 'F'
  | 'G'
  | 'H'
  | 'I'
  | 'J'
  | 'K'
  | 'L';

export type RoomId =
  // L1 監獄 (6)
  | 'room_01_cell'
  | 'room_02_corridor'
  | 'room_03_guard'
  | 'room_04_yard'
  | 'room_05_gate'
  | 'room_06_storage'
  // L2 下水道 (8)
  | 'room_10_well'
  | 'room_11_junction'
  | 'room_12_pump'
  | 'room_13_culvert'
  | 'room_14_blocked'
  | 'room_15_passage'
  | 'room_16_service'
  | 'room_17_outgate'
  // L3 廢棄小鎮 (9)
  | 'room_20_street'
  | 'room_21_grocery'
  | 'room_22_alley'
  | 'room_23_pharmacy'
  | 'room_24_kitchen'
  | 'room_25_townhall'
  | 'room_26_poststorage'
  | 'room_27_flat'
  | 'room_28_station'
  // L4 警署大樓 (8)
  | 'room_30_lobby'
  | 'room_31_duty'
  | 'room_32_evidence'
  | 'room_33_archive'
  | 'room_34_cells'
  | 'room_35_utility'
  | 'room_36_mezzanine'
  | 'room_37_rooftop'
  // L5 貨運列車 (7)
  | 'room_40_carA'
  | 'room_41_carB'
  | 'room_42_gangway'
  | 'room_43_crew'
  | 'room_44_reefer'
  | 'room_45_yard'
  | 'room_46_tail'
  // L6 碼頭倉庫 (8)
  | 'room_50_warehouse1'
  | 'room_51_containers'
  | 'room_52_hatch'
  | 'room_53_dock'
  | 'room_54_plank'
  | 'room_55_office'
  | 'room_56_booth'
  | 'room_57_gate'
  // 隱藏關卡 (1)
  | 'room_99_archive';

export type CollectibleId =
  | 'collectible_01'
  | 'collectible_02'
  | 'collectible_03'
  | 'collectible_04'
  | 'collectible_05'
  | 'collectible_06';

export type EndingType = 'chapter_clear' | 'normal' | 'true' | null;

export type GamePhase = 'title' | 'playing' | 'paused' | 'gameover';

export type ItemId =
  | 'mug'
  | 'metal_sliver'
  | 'note_pillow'
  | 'half_key'
  | 'hook'
  | 'half_key_2'
  | 'repaired_key'
  | 'guard_key'
  | 'rope'
  | 'main_key'
  | 'master_key'
  | 'breaker_map'
  | 'pliers'
  | 'screwdriver'
  | 'flashlight'
  | 'key_card'
  | 'iron_hook'
  | 'wire_cutter'
  | 'rope_clip'
  | 'rope_hook'
  | 'old_cloth'
  | 'spring';

export type ClueId =
  | 'clue_wall_carving'
  | 'clue_note_pillow'
  | 'clue_duty_roster'
  | 'clue_stair_peephole'
  | 'clue_file_note'
  | 'clue_hidden_note'
  | 'clue_monitor_yard'
  | 'clue_breaker_map'
  | 'clue_gate_logbook';

export interface ObjectStateMap {
  // Room 1: room_01_cell
  cell_door: 'closed' | 'open';
  meal_slot: 'closed' | 'open';
  bed_board: 'closed' | 'open';
  mat: 'laid' | 'lifted';
  toilet_tank: 'closed' | 'open';
  mug: 'inplace' | 'taken';
  metal_sliver: 'inplace' | 'taken';
  note_pillow: 'inplace' | 'taken';
  half_key: 'inplace' | 'taken';
  hook: 'inplace' | 'taken';

  // Room 2: room_02_corridor
  closet: 'closed' | 'open';
  hydrant: 'closed' | 'open';
  board_padlock: 'locked' | 'unlocked';
  guard_key: 'inplace' | 'taken';
  stair_door: 'closed' | 'open';
  floor_grate: 'covered' | 'lifted';
  half_key_2: 'inplace' | 'taken';
  rope: 'inplace' | 'taken';
  end_gate: 'closed' | 'open';

  // Room 3: room_03_guard
  key_locker: 'locked' | 'open';
  main_key: 'inplace' | 'taken';
  master_key: 'inplace' | 'taken';
  breaker_map: 'inplace' | 'taken';
  alarm_bell: 'idle' | 'triggered';
  file_drawer: 'closed' | 'open';
  monitor: 'view_corridor' | 'view_yard';
  hidden_drawer: 'closed' | 'open';
  pliers: 'inplace' | 'taken';
  screwdriver: 'inplace' | 'taken';
  flashlight: 'inplace' | 'taken';
  key_card: 'inplace' | 'taken';
  back_door: 'closed' | 'open';

  // Room 4: room_04_yard
  toolbox: 'locked' | 'open';
  iron_hook: 'inplace' | 'taken';
  wire_cutter: 'inplace' | 'taken';
  rope_clip: 'inplace' | 'taken';
  fence: 'intact' | 'cut';
  breaker: 'on' | 'off';
  drain_grate: 'covered' | 'cut_open';
  rope_hook_placed: 'none' | 'placed';
  old_cloth: 'inplace' | 'taken';
  spring: 'inplace' | 'taken';

  // Room 5: room_05_gate
  main_gate: 'closed' | 'open';
  key_slots: 'empty' | 'partial_main' | 'partial_master' | 'inserted';
  keypad: 'locked' | 'unlocked';
  barrier: 'down' | 'up';
}

export interface PortalDef {
  doorId: string;
  side: 'entry' | 'exit';
  targetRoom: RoomId | 'escape_victory';
  targetSpawnPortalId: string;
  stateKey: keyof ObjectStateMap | string;
  openValue: string;
  axis: [number, number, number];
  triggerCenter: [number, number, number];
  triggerRadius: number;
  label: string;
}

export type ActiveModal =
  | null
  | { type: 'clue'; clueId: ClueId }
  | { type: 'campaign_clue'; clueId: string }
  | { type: 'keypad'; target: 'key_locker' | 'gate_keypad' }
  | { type: 'campaign_keypad'; roomId: RoomId; title: string; hint: string; expectedCode: string }
  | { type: 'notebook'; tab?: 'map' | 'clues' | 'collectibles' | 'audit' | 'deduction' | 'timeline' | 'matrix' | 'notes' | 'achievements' }
  | { type: 'chapters'; initialLevel?: LevelId };

export interface GameState {
  phase: GamePhase;
  currentRoom: RoomId;
  entryPortalId: string | null;
  visitedRooms: RoomId[];
  objects: ObjectStateMap;
  inventory: ItemId[];
  selectedItem: ItemId | null;
  discoveredClues: ClueId[];
  // Campaign-scale state (L1 branch + L2..L6 + Hidden Archive)
  campaignObjects: Record<string, string>;
  campaignItems: string[];
  selectedCampaignItem: string | null;
  campaignClues: string[];
  /** v7 optional backward-compatible ambient/decorative pickups */
  ambientItems?: string[];
  /** v7 optional backward-compatible opened hidden niche IDs */
  openedNiches?: string[];
  collectibles: CollectibleId[];
  placedCollectibles: CollectibleId[];
  clearedLevels: LevelId[];
  endingType: EndingType;
  flashlightOn: boolean;
  isHidingInCloset: boolean;
  elapsedSeconds: number;
  alertsTriggered: number;
  lastMessage: string;
  messageSeq: number;
  activeModal: ActiveModal;
  victorySnapshot: {
    clearSeconds: number;
    cluesFound: number;
    totalClues: number;
    itemsCollected: number;
    alertsTriggered: number;
    endingType?: EndingType;
    clearedLevel?: LevelId;
    nextLevelStartRoom?: RoomId;
    collectiblesFound?: number;
  } | null;
}

export type SoundEffect =
  // Original 11 SFX (strictly preserved)
  | 'pickup'
  | 'metal_open'
  | 'wood_open'
  | 'locked'
  | 'unlock'
  | 'paper'
  | 'switch'
  | 'cut'
  | 'alarm'
  | 'victory'
  | 'step'
  // v7 Extended SFX (Footsteps by surface + Metal/Wood/Water/Cloth/Electric/Mechanism = 42 total)
  | 'step_stone'
  | 'step_wood'
  | 'step_water'
  | 'step_gravel'
  | 'metal_clank'
  | 'metal_latch'
  | 'metal_chain'
  | 'metal_scrape'
  | 'metal_key_jingle'
  | 'metal_bar_rattle'
  | 'wood_creak'
  | 'wood_drawer'
  | 'wood_crate_lid'
  | 'wood_knock'
  | 'wood_board_lift'
  | 'water_drip'
  | 'water_splash'
  | 'water_valve'
  | 'water_flush'
  | 'water_slosh'
  | 'cloth_rustle'
  | 'mat_roll'
  | 'paper_tear'
  | 'paper_note'
  | 'electric_breaker'
  | 'electric_spark'
  | 'electric_hum'
  | 'card_beep'
  | 'keypad_press'
  | 'keypad_ok'
  | 'keypad_err'
  | 'lever_pull'
  | 'hoist_chain'
  | 'pry_brick'
  | 'niche_open'
  | 'pickup_metal'
  | 'pickup_small'
  | 'relic_place'
  | 'archive_chime'
  | 'door_heavy'
  | 'fail_thud'
  | 'forensic_pulse'
  | 'shutter'
  | 'achievement_unlock'
  | 'uv_switch';

export interface InteractionFeedback {
  state: GameState;
  sound?: SoundEffect;
  transitionToRoom?: {
    roomId: RoomId;
    entryPortalId: string;
  };
}
