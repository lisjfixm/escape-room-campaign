import { CollectibleId, LevelId, RoomArchetype, RoomId } from './types';

export type WallSide = 'north' | 'south' | 'east' | 'west';

export type MechanismKind =
  | 'valve'
  | 'breaker'
  | 'keypad'
  | 'lever'
  | 'pry_breach'
  | 'hoist'
  | 'archive_console';

export interface CampaignConnection {
  side: WallSide;
  targetRoom: RoomId;
  label: string;
  /** Optional lock condition to pass through this portal from this room */
  requiresMech?: boolean;
  requiresItem?: string;
  isLevelExit?: boolean;
}

export interface CampaignClueDef {
  id: string;
  roomId: RoomId;
  title: string;
  layer: '顯性' | '環境' | '隱藏' | '敘事';
  source: string;
  body: string;
  highlight?: string;
}

export interface CampaignItemDef {
  id: string;
  name: string;
  sourceRoom: RoomId;
  useRoom: RoomId;
  description: string;
}

export interface CollectibleMeta {
  id: CollectibleId;
  index: number;
  levelId: LevelId;
  roomId: RoomId;
  name: string;
  relicShape: 'watch' | 'plaque' | 'seal' | 'badge' | 'tag' | 'compass';
  description: string;
  loreText: string;
}

export interface CampaignRoomSpec {
  id: RoomId;
  levelId: LevelId;
  indexInLevel: number;
  archetype: RoomArchetype;
  name: string;
  shortName: string;
  role: string;
  isBranch?: boolean;
  /** [widthX, depthZ, heightY] in meters */
  dimensions: [number, number, number];
  lightingNote: string;
  theme: 'prison' | 'sewer' | 'town' | 'precinct' | 'train' | 'dock' | 'archive';
  connections: CampaignConnection[];
  /** Primary room interactive mechanism (for procedural campaign rooms) */
  mechanism?: {
    kind: MechanismKind;
    label: string;
    activeLabel: string;
    code?: string;
    codeHint?: string;
    requiresItem?: string;
    lowersWater?: boolean;
  };
  /** Hidden stash container revealing an item or clue */
  stash?: {
    label: string;
    containerType: 'crate' | 'locker' | 'drawer' | 'brick' | 'cabinet' | 'barrel';
    givesItem?: string;
    requiresItem?: string;
  };
  /** Optional hidden collectible placed in this room */
  collectibleId?: CollectibleId;
  /** Room clues (1–3 per room across 4 layers) */
  clues: CampaignClueDef[];
  /** Narrative wall graffiti / plaque text rendered procedurally in 3D */
  wallPlaqueText: string;
  /** Atmospheric flags */
  hasWater?: boolean;
  hasSparks?: boolean;
  hasSearchlight?: boolean;
  isOutdoor?: boolean;
}

export interface CampaignLevelMeta {
  id: LevelId;
  order: number;
  name: string;
  shortName: string;
  subtitle: string;
  startRoom: RoomId;
  exitRoom: RoomId;
  nextLevel?: LevelId;
  collectibleId?: CollectibleId;
  roomIds: RoomId[];
}

export const COLLECTIBLES_META: Record<CollectibleId, CollectibleMeta> = {
  collectible_01: {
    id: 'collectible_01',
    index: 1,
    levelId: 'L1',
    roomId: 'room_06_storage',
    name: '停擺的獄警懷錶',
    relicShape: 'watch',
    description: '錶蓋內側刻著「02:14 封鎖開始」，指針凝結於監獄全面關閉的那一刻。',
    loreText: '檔案殘片一：七號監區並未依法撤編，而是在某夜兩點十四分被強制斷電封鎖，所有移送名冊連同當班紀錄一併轉移至地下管網。',
  },
  collectible_02: {
    id: 'collectible_02',
    index: 2,
    levelId: 'L2',
    roomId: 'room_16_service',
    name: '鑄銅管網編號牌',
    relicShape: 'plaque',
    description: '沾滿銅綠的橢圓形工務銘牌，打有「北線暗渠・直通舊鎮」鋼印。',
    loreText: '檔案殘片二：監獄下水道在六十年代曾改建為秘密補給渠道，維修班每週深夜沿北線將封存木箱運往廢棄舊鎮郵局後倉。',
  },
  collectible_03: {
    id: 'collectible_03',
    index: 3,
    levelId: 'L3',
    roomId: 'room_26_poststorage',
    name: '褪色郵局銅印',
    relicShape: 'seal',
    description: '沉重的八角黃銅郵戳印章，底面字樣已被磨損成「清河鎮・封存件」。',
    loreText: '檔案殘片三：舊鎮居民在三天內全數遷離，郵局儲藏室成為中轉站，蓋上封存印記的牛皮檔案袋全部裝車送往市區警署。',
  },
  collectible_04: {
    id: 'collectible_04',
    index: 4,
    levelId: 'L4',
    roomId: 'room_36_mezzanine',
    name: '封存警務銅徽',
    relicShape: 'badge',
    description: '編號 409 的氧化銅警徽，背面刮著「證物已上列車」六個小字。',
    loreText: '檔案殘片四：警署夾層的舊案卷揭露了一名試圖公開名冊的警員，他在被調離前將原始證物編號刻於徽章背面，指向北站貨運專列。',
  },
  collectible_05: {
    id: 'collectible_05',
    index: 5,
    levelId: 'L5',
    roomId: 'room_44_reefer',
    name: '貨運鉛封編號牌',
    relicShape: 'tag',
    description: '掛在冷藏車廂鎖扣上的鑄鉛封條，壓印「第 09 號專列・七號碼頭」。',
    loreText: '檔案殘片五：凌晨三點駛離調車場的九號貨運列車未載運任何民生貨品，冷廂內全是以防潮蠟紙封裝的監區實驗與移送底冊。',
  },
  collectible_06: {
    id: 'collectible_06',
    index: 6,
    levelId: 'L6',
    roomId: 'room_52_hatch',
    name: '港務黃銅指北針',
    relicShape: 'compass',
    description: '玻璃微裂的航海指北針，底蓋內藏「隱藏檔案室」暗門座標與開鎖頻率。',
    loreText: '檔案殘片六：貨輪最終並未啟航——所有底冊被連夜撤回碼頭地底的隱藏檔案室。六枚信物齊聚之處，便是整起封鎖事件的終極真相。',
  },
};

export const COLLECTIBLE_ORDER: CollectibleId[] = [
  'collectible_01',
  'collectible_02',
  'collectible_03',
  'collectible_04',
  'collectible_05',
  'collectible_06',
];

export const CAMPAIGN_ITEMS_META: Record<string, CampaignItemDef> = {
  // L1 Branch
  storage_crowbar: {
    id: 'storage_crowbar',
    name: '儲藏室短撬棍',
    sourceRoom: 'room_06_storage',
    useRoom: 'room_06_storage',
    description: '藏在儲藏室鐵架底部的鍛鋼撬棍，可撬開吊桿夾層封板。',
  },
  // L2 下水道
  sewer_wrench: {
    id: 'sewer_wrench',
    name: '重型管鉗',
    sourceRoom: 'room_10_well',
    useRoom: 'room_11_junction',
    description: '生鏽鑄鐵管鉗，可轉動鏽死的下水道閥門手輪。',
  },
  pump_fuse: {
    id: 'pump_fuse',
    name: '陶瓷保險絲',
    sourceRoom: 'room_11_junction',
    useRoom: 'room_12_pump',
    description: '包著防水油布的高安培陶瓷保險絲，用於恢復積水泵房電源。',
  },
  masonry_chisel: {
    id: 'masonry_chisel',
    name: '扁口磚鑿',
    sourceRoom: 'room_13_culvert',
    useRoom: 'room_14_blocked',
    description: '尖端磨利的鋼製磚鑿，能沿裂縫撬開堵塞段的鬆動磚牆。',
  },
  valve_handle: {
    id: 'valve_handle',
    name: '備用閥門手輪',
    sourceRoom: 'room_16_service',
    useRoom: 'room_17_outgate',
    description: '維修廊道工具櫃中的紅色鑄鐵手輪，裝上閘門室雙閥軸即可放行。',
  },
  // L3 廢棄小鎮
  shutter_crank: {
    id: 'shutter_crank',
    name: '捲門搖柄',
    sourceRoom: 'room_20_street',
    useRoom: 'room_21_grocery',
    description: '生鏽曲柄鐵桿，插入店鋪捲門轉軸即可拉開縫隙。',
  },
  alley_hook: {
    id: 'alley_hook',
    name: '鑄鐵井蓋鉤',
    sourceRoom: 'room_21_grocery',
    useRoom: 'room_22_alley',
    description: '雜貨店貨架暗格找到的長柄鐵鉤，可拉起後巷鐵板翻蓋。',
  },
  kitchen_boltkey: {
    id: 'kitchen_boltkey',
    name: '鎮公所側門鑰匙',
    sourceRoom: 'room_24_kitchen',
    useRoom: 'room_25_townhall',
    description: '灶下灰燼夾層裡尋獲的銅鑰匙，可開啟鎮公所側門。',
  },
  switch_lever_bar: {
    id: 'switch_lever_bar',
    name: '轉轍器拉桿',
    sourceRoom: 'room_27_flat',
    useRoom: 'room_28_station',
    description: '二樓公寓衣櫃暗格藏著的鐵路轉轍桿，用於解鎖舊車站出站閘門。',
  },
  // L4 警署大樓
  precinct_card: {
    id: 'precinct_card',
    name: '警署大廳門禁卡',
    sourceRoom: 'room_30_lobby',
    useRoom: 'room_30_lobby',
    description: '櫃枱暗格內的磁條門禁卡，通行警署值班室與證物走廊。',
  },
  archive_key: {
    id: 'archive_key',
    name: '檔案庫銅鑰',
    sourceRoom: 'room_32_evidence',
    useRoom: 'room_32_evidence',
    description: '證物架密碼鎖內取出的檔案庫專用銅鑰。',
  },
  cell_bypass_key: {
    id: 'cell_bypass_key',
    name: '配電間維護鑰匙',
    sourceRoom: 'room_34_cells',
    useRoom: 'room_34_cells',
    description: '舊拘留區床板夾層內的配電間鑰匙，用於進入配電間解除頂層警戒。',
  },
  rooftop_pass: {
    id: 'rooftop_pass',
    name: '頂層通關密鑰',
    sourceRoom: 'room_35_utility',
    useRoom: 'room_37_rooftop',
    description: '解除配電間主閘後取出的頂層門電子密鑰。',
  },
  // L5 貨運列車
  cargo_knife: {
    id: 'cargo_knife',
    name: '貨運割繩刀',
    sourceRoom: 'room_40_carA',
    useRoom: 'room_41_carB',
    description: '鈍口但厚實的工業刀片，可割開 B 號車廂緊縛的麻袋繩結。',
  },
  coupling_hook: {
    id: 'coupling_hook',
    name: '車廂掛鉤銷',
    sourceRoom: 'room_41_carB',
    useRoom: 'room_42_gangway',
    description: '重型鑄鋼固定銷，能將連接台翻板鎖定以便跨越車廂。',
  },
  crew_valve_key: {
    id: 'crew_valve_key',
    name: '機務室氣閥鑰',
    sourceRoom: 'room_43_crew',
    useRoom: 'room_44_reefer',
    description: '機務室駕駛台抽屜內的方形氣閥鑰，用於解除冷藏車廂氣壓門鎖。',
  },
  tail_bolt_wrench: {
    id: 'tail_bolt_wrench',
    name: '車尾雙栓扳手',
    sourceRoom: 'room_45_yard',
    useRoom: 'room_46_tail',
    description: '調車場道岔旁拾得的加長梅花扳手，可扳開車尾平台雙插銷。',
  },
  // L6 碼頭倉庫
  seal_cutter: {
    id: 'seal_cutter',
    name: '貨櫃斷鉗',
    sourceRoom: 'room_50_warehouse1',
    useRoom: 'room_51_containers',
    description: '重型鋼索剪，可剪斷貨櫃場鎖閉貨櫃門的鉛封與鐵鎖。',
  },
  winch_crank: {
    id: 'winch_crank',
    name: '絞盤手搖桿',
    sourceRoom: 'room_51_containers',
    useRoom: 'room_53_dock',
    description: '貨櫃夾縫中尋獲的鋼製絞盤曲柄，能拉起裝卸區滑軌吊門。',
  },
  mooring_rope: {
    id: 'mooring_rope',
    name: '粗纜繩索',
    sourceRoom: 'room_53_dock',
    useRoom: 'room_54_plank',
    description: '裝卸區繩索樁取下的尼龍粗纜，用於固定跨水舊船艙跳板。',
  },
  dock_key_alpha: {
    id: 'dock_key_alpha',
    name: '港區主閘鑰匙 A',
    sourceRoom: 'room_55_office',
    useRoom: 'room_56_booth',
    description: '碼頭辦公室保險櫃內的第一把港區控制室主鑰。',
  },
  dock_key_beta: {
    id: 'dock_key_beta',
    name: '港區主閘鑰匙 B',
    sourceRoom: 'room_56_booth',
    useRoom: 'room_57_gate',
    description: '控制室核驗雙鑰與密碼盤後發放的大閘門最終放行鑰。',
  },
};

export const CAMPAIGN_LEVELS: CampaignLevelMeta[] = [
  {
    id: 'L1',
    order: 1,
    name: '第一關・廢棄監獄',
    shortName: 'L1 監獄',
    subtitle: '單人牢房甦醒、長廊躲避巡邏、值班室與放風場越獄',
    startRoom: 'room_01_cell',
    exitRoom: 'room_05_gate',
    nextLevel: 'L2',
    collectibleId: 'collectible_01',
    roomIds: [
      'room_01_cell',
      'room_02_corridor',
      'room_03_guard',
      'room_04_yard',
      'room_05_gate',
      'room_06_storage',
    ],
  },
  {
    id: 'L2',
    order: 2,
    name: '第二關・地下排水網',
    shortName: 'L2 下水道',
    subtitle: '深入潮濕集水井、調整閥門水位並打通封閉暗渠',
    startRoom: 'room_10_well',
    exitRoom: 'room_17_outgate',
    nextLevel: 'L3',
    collectibleId: 'collectible_02',
    roomIds: [
      'room_10_well',
      'room_11_junction',
      'room_12_pump',
      'room_13_culvert',
      'room_14_blocked',
      'room_15_passage',
      'room_16_service',
      'room_17_outgate',
    ],
  },
  {
    id: 'L3',
    order: 3,
    name: '第三關・廢棄小鎮',
    shortName: 'L3 廢棄小鎮',
    subtitle: '潛行空蕩街區、探索雜貨店、藥房與鎮公所直至舊車站',
    startRoom: 'room_20_street',
    exitRoom: 'room_28_station',
    nextLevel: 'L4',
    collectibleId: 'collectible_03',
    roomIds: [
      'room_20_street',
      'room_21_grocery',
      'room_22_alley',
      'room_23_pharmacy',
      'room_24_kitchen',
      'room_25_townhall',
      'room_26_poststorage',
      'room_27_flat',
      'room_28_station',
    ],
  },
  {
    id: 'L4',
    order: 4,
    name: '第四關・警署大樓',
    shortName: 'L4 警署',
    subtitle: '查閱證物室與檔案庫、解除大樓配電警戒並登上頂層',
    startRoom: 'room_30_lobby',
    exitRoom: 'room_37_rooftop',
    nextLevel: 'L5',
    collectibleId: 'collectible_04',
    roomIds: [
      'room_30_lobby',
      'room_31_duty',
      'room_32_evidence',
      'room_33_archive',
      'room_34_cells',
      'room_35_utility',
      'room_36_mezzanine',
      'room_37_rooftop',
    ],
  },
  {
    id: 'L5',
    order: 5,
    name: '第五關・貨運列車',
    shortName: 'L5 列車',
    subtitle: '穿越堆疊貨廂、固定車廂連接台並突破冷藏車廂與調車場',
    startRoom: 'room_40_carA',
    exitRoom: 'room_46_tail',
    nextLevel: 'L6',
    collectibleId: 'collectible_05',
    roomIds: [
      'room_40_carA',
      'room_41_carB',
      'room_42_gangway',
      'room_43_crew',
      'room_44_reefer',
      'room_45_yard',
      'room_46_tail',
    ],
  },
  {
    id: 'L6',
    order: 6,
    name: '第六關・碼頭倉庫',
    shortName: 'L6 碼頭',
    subtitle: '穿越貨櫃迷陣、跨水跳板與辦公室，解鎖港區雙鑰大閘門',
    startRoom: 'room_50_warehouse1',
    exitRoom: 'room_57_gate',
    nextLevel: 'HIDDEN',
    collectibleId: 'collectible_06',
    roomIds: [
      'room_50_warehouse1',
      'room_51_containers',
      'room_52_hatch',
      'room_53_dock',
      'room_54_plank',
      'room_55_office',
      'room_56_booth',
      'room_57_gate',
    ],
  },
  {
    id: 'HIDDEN',
    order: 7,
    name: '隱藏關卡・封存檔案室',
    shortName: '隱藏檔案室',
    subtitle: '將六枚隱藏收集品歸位至黃銅展台，拼合完整真相觸發真結局',
    startRoom: 'room_99_archive',
    exitRoom: 'room_99_archive',
    roomIds: ['room_99_archive'],
  },
];

// =============================================================================
// COMPLETE 47-ROOM CAMPAIGN REGISTRY
// =============================================================================
export const CAMPAIGN_ROOMS: Record<RoomId, CampaignRoomSpec> = {
  // ---------------------------------------------------------------------------
  // L1 監獄 (6 rooms: 01..05 bespoke + 06 branch storage)
  // ---------------------------------------------------------------------------
  room_01_cell: {
    id: 'room_01_cell',
    levelId: 'L1',
    indexInLevel: 1,
    archetype: 'A',
    name: '單人牢房',
    shortName: '01 牢房',
    role: '起點教學・床板夾層／水箱／磚縫／牢門',
    dimensions: [3.5, 4.0, 3.0],
    lightingNote: '天花板冷綠日光燈',
    theme: 'prison',
    connections: [{ side: 'north', targetRoom: 'room_02_corridor', label: '前往走廊・梯間' }],
    clues: [],
    wallPlaqueText: '監舍 01・△ □ ○',
  },
  room_02_corridor: {
    id: 'room_02_corridor',
    levelId: 'L1',
    indexInLevel: 2,
    archetype: 'B',
    name: '走廊・梯間',
    shortName: '02 走廊',
    role: '通道＋巡邏・掛鎖鑰匙板／壁櫥躲藏／儲藏室支線',
    dimensions: [3.0, 12.0, 3.0],
    lightingNote: '間隔冷灰吊燈・故障閃爍',
    theme: 'prison',
    connections: [
      { side: 'south', targetRoom: 'room_01_cell', label: '返回單人牢房' },
      { side: 'north', targetRoom: 'room_03_guard', label: '前往警衛值班室' },
      { side: 'east', targetRoom: 'room_06_storage', label: '前往儲藏室（支線）' },
    ],
    clues: [],
    wallPlaqueText: '監區東廊・巡邏間隔 10 秒',
  },
  room_03_guard: {
    id: 'room_03_guard',
    levelId: 'L1',
    indexInLevel: 3,
    archetype: 'C',
    name: '警衛值班室',
    shortName: '03 值班室',
    role: '工具中繼・鑰匙櫃密碼／抽屜暗格／監視器',
    dimensions: [5.0, 4.0, 3.0],
    lightingNote: '冷光燈盤・2700K 暖黃檯燈',
    theme: 'prison',
    connections: [
      { side: 'south', targetRoom: 'room_02_corridor', label: '返回走廊・梯間' },
      { side: 'north', targetRoom: 'room_04_yard', label: '前往放風場・圍牆邊' },
    ],
    clues: [],
    wallPlaqueText: '值班室・4729',
  },
  room_04_yard: {
    id: 'room_04_yard',
    levelId: 'L1',
    indexInLevel: 4,
    archetype: 'D',
    name: '放風場・圍牆邊',
    shortName: '04 放風場',
    role: '戶外斷電攀爬・工具箱／斷電閘刀／圍網／攀鉤',
    dimensions: [10.0, 8.0, 5.0],
    lightingNote: '陰天漫射冷灰・瞭望台掃燈',
    theme: 'prison',
    isOutdoor: true,
    hasSparks: true,
    hasSearchlight: true,
    connections: [
      { side: 'south', targetRoom: 'room_03_guard', label: '返回警衛值班室' },
      { side: 'north', targetRoom: 'room_05_gate', label: '前往大門警衛亭' },
    ],
    clues: [],
    wallPlaqueText: '放風場・高壓圍網',
  },
  room_05_gate: {
    id: 'room_05_gate',
    levelId: 'L1',
    indexInLevel: 5,
    archetype: 'E',
    name: '大門警衛亭',
    shortName: '05 警衛亭',
    role: '終段合流・雙鑰孔／密碼盤／柵門／欄杆',
    dimensions: [3.0, 3.0, 2.8],
    lightingNote: '冷白日光燈・窗外陰光',
    theme: 'prison',
    connections: [
      { side: 'south', targetRoom: 'room_04_yard', label: '返回放風場' },
      { side: 'north', targetRoom: 'room_10_well', label: '沿暗渠前往 L2 下水道', isLevelExit: true },
    ],
    clues: [],
    wallPlaqueText: '大門警衛亭・雙鑰放行',
  },
  room_06_storage: {
    id: 'room_06_storage',
    levelId: 'L1',
    indexInLevel: 6,
    archetype: 'K',
    name: '監區儲藏室',
    shortName: '06 儲藏室',
    role: '可選分支房・隱藏吊桿夾層＋第一件隱藏收集品',
    isBranch: true,
    dimensions: [4.6, 5.2, 3.1],
    lightingNote: '低垂琥珀工作燈・層架長陰影',
    theme: 'prison',
    hasWater: true,
    connections: [{ side: 'west', targetRoom: 'room_02_corridor', label: '返回監獄走廊' }],
    stash: {
      label: '生鏽儲藏鐵櫃',
      containerType: 'locker',
      givesItem: 'storage_crowbar',
    },
    mechanism: {
      kind: 'hoist',
      label: '吊桿夾層封板（需短撬棍撬開）',
      activeLabel: '吊桿夾層已開啟，露出封存遺物台',
      requiresItem: 'storage_crowbar',
    },
    collectibleId: 'collectible_01',
    wallPlaqueText: '備品儲藏室・封存物件勿動',
    clues: [
      {
        id: 'clue_l1_storage_ledger',
        roomId: 'room_06_storage',
        title: '監區深夜清點清單',
        layer: '敘事',
        source: '儲藏室・木箱頂端帳冊',
        body: '發霉的帳冊最後一頁記錄著凌晨兩點十四分的緊急搬運：「所有七號區囚犯檔案裝箱送入北側集水井暗渠，儲藏室吊桿夾層留存當班懷錶作交接憑證。」',
        highlight: '敘事收錄：監區封鎖線索指向地下排水網（L2）',
      },
      {
        id: 'clue_l1_storage_beam',
        roomId: 'room_06_storage',
        title: '吊桿滑輪刮痕',
        layer: '環境',
        source: '儲藏室・頂部吊桿旁牆面',
        body: '鐵鏈長期拉扯在抹灰牆面留下深溝，下方貼著模糊字條：「短撬棍收在角落鐵櫃裡，撬開夾層即可取回遺物。」',
      },
    ],
  },

  // ---------------------------------------------------------------------------
  // L2 下水道 (8 rooms)
  // ---------------------------------------------------------------------------
  room_10_well: {
    id: 'room_10_well',
    levelId: 'L2',
    indexInLevel: 1,
    archetype: 'F',
    name: '集水井',
    shortName: '10 集水井',
    role: '關卡起點・扶梯攀爬與井底管壁方向刻字',
    dimensions: [4.8, 5.4, 3.6],
    lightingNote: '井口陰冷天光・濕滑青苔反光',
    theme: 'sewer',
    hasWater: true,
    connections: [
      { side: 'south', targetRoom: 'room_05_gate', label: '返回 L1 大門警衛亭' },
      { side: 'north', targetRoom: 'room_11_junction', label: '前往管線交匯處', requiresMech: true },
    ],
    stash: {
      label: '井邊維修鐵箱',
      containerType: 'crate',
      givesItem: 'sewer_wrench',
    },
    mechanism: {
      kind: 'lever',
      label: '井底防洪閘門拉桿',
      activeLabel: '防洪閘門已拉開，通往北側管線交匯',
    },
    wallPlaqueText: '北線集水井・深度 -8.4M',
    clues: [
      {
        id: 'clue_l2_well_carving',
        roomId: 'room_10_well',
        title: '濕滑管壁刻字',
        layer: '環境',
        source: '集水井・東側磚拱壁',
        body: '青苔縫隙間刻著指向北側的粗箭頭：「沿主渠直行至交匯口，先攜帶重型管鉗再動紅輪閥門。」',
        highlight: '提示：取走井邊重型管鉗並拉開防洪閘門',
      },
    ],
  },
  room_11_junction: {
    id: 'room_11_junction',
    levelId: 'L2',
    indexInLevel: 2,
    archetype: 'F',
    name: '管線交匯處',
    shortName: '11 管線交匯',
    role: '分叉判斷・閥門手輪調壓與雙支路選擇',
    dimensions: [5.6, 5.6, 3.2],
    lightingNote: '防爆籠燈冷青光・三向管網陰影',
    theme: 'sewer',
    hasWater: true,
    connections: [
      { side: 'south', targetRoom: 'room_10_well', label: '返回集水井' },
      { side: 'west', targetRoom: 'room_12_pump', label: '前往積水泵房' },
      { side: 'north', targetRoom: 'room_13_culvert', label: '前往分叉暗渠', requiresMech: true },
    ],
    stash: {
      label: '防水油布工具包',
      containerType: 'barrel',
      givesItem: 'pump_fuse',
    },
    mechanism: {
      kind: 'valve',
      label: '北渠洩壓閥門手輪（需重型管鉗）',
      activeLabel: '洩壓閥已開啟，分叉暗渠水位下降可通行',
      requiresItem: 'sewer_wrench',
      lowersWater: true,
    },
    wallPlaqueText: '三通管匯・左泵房／直行暗渠',
    clues: [
      {
        id: 'clue_l2_junction_marks',
        roomId: 'room_11_junction',
        title: '管路漆色標記',
        layer: '顯性',
        source: '管線交匯處・主閥銘牌',
        body: '紅漆標記寫著：「北渠洩壓閥鏽死需用管鉗轉開；西側積水泵房缺少陶瓷保險絲，備品藏在油桶旁的油布包裡。」',
        highlight: '以重型管鉗開啟主閥，並攜帶陶瓷保險絲前往泵房',
      },
    ],
  },
  room_12_pump: {
    id: 'room_12_pump',
    levelId: 'L2',
    indexInLevel: 3,
    archetype: 'F',
    name: '積水泵房',
    shortName: '12 積水泵房',
    role: '水位控制・裝入保險絲並拉下抽水閘刀',
    dimensions: [5.4, 5.2, 3.3],
    lightingNote: '琥珀警戒燈・抽水機震動低鳴',
    theme: 'sewer',
    hasWater: true,
    hasSparks: true,
    connections: [
      { side: 'east', targetRoom: 'room_11_junction', label: '返回管線交匯處' },
      { side: 'north', targetRoom: 'room_15_passage', label: '沿排水後通道前往過道', requiresMech: true },
    ],
    mechanism: {
      kind: 'breaker',
      label: '主抽水機電源閘刀（需陶瓷保險絲）',
      activeLabel: '抽水泵啟動運轉，渠內積水迅速退去',
      requiresItem: 'pump_fuse',
      lowersWater: true,
    },
    wallPlaqueText: '二號抽水泵房・警戒水位 1.8M',
    clues: [
      {
        id: 'clue_l2_pump_chart',
        roomId: 'room_12_pump',
        title: '水位與通道對應表',
        layer: '顯性',
        source: '積水泵房・配電盤貼紙',
        body: '泛黃表格記載：「啟動主抽水泵後，下層過道積水將降至腳踝以下；若遇堵塞段則須經分叉暗渠取得磚鑿。」',
        highlight: '合上抽水閘刀即可降下水位並打開北側過道',
      },
    ],
  },
  room_13_culvert: {
    id: 'room_13_culvert',
    levelId: 'L2',
    indexInLevel: 4,
    archetype: 'F',
    name: '分叉暗渠',
    shortName: '13 分叉暗渠',
    role: '低矮鑽行段・移開堵塞物並尋獲磚鑿',
    dimensions: [3.4, 8.6, 2.55],
    lightingNote: '狹長潮濕筒光・滴水迴聲',
    theme: 'sewer',
    hasWater: true,
    connections: [
      { side: 'south', targetRoom: 'room_11_junction', label: '返回管線交匯處' },
      { side: 'north', targetRoom: 'room_14_blocked', label: '前往堵塞段', requiresMech: true },
    ],
    stash: {
      label: '管壁凹槽工具袋',
      containerType: 'brick',
      givesItem: 'masonry_chisel',
    },
    mechanism: {
      kind: 'pry_breach',
      label: '倒塌鐵柵堵塞物（搬開清理）',
      activeLabel: '堵塞鐵柵已移至渠邊，北側通道暢通',
    },
    wallPlaqueText: '暗渠 B-04・低頭通行',
    clues: [
      {
        id: 'clue_l2_culvert_arrow',
        roomId: 'room_13_culvert',
        title: '白粉筆方位記號',
        layer: '環境',
        source: '分叉暗渠・西側潮濕壁面',
        body: '牆上畫著三道斜線與箭頭：「前段磚牆已受潮鬆動，取走管壁凹槽的扁口磚鑿便可鑿穿。」',
      },
    ],
  },
  room_14_blocked: {
    id: 'room_14_blocked',
    levelId: 'L2',
    indexInLevel: 5,
    archetype: 'F',
    name: '堵塞磚牆段',
    shortName: '14 堵塞段',
    role: '撬開段・以磚鑿鑿開鬆動紅磚暗牆',
    dimensions: [4.2, 5.2, 2.8],
    lightingNote: '單盞殘破壁燈・磚縫滲水',
    theme: 'sewer',
    hasWater: true,
    connections: [
      { side: 'south', targetRoom: 'room_13_culvert', label: '返回分叉暗渠' },
      { side: 'east', targetRoom: 'room_15_passage', label: '穿過鑿開缺口前往過道', requiresMech: true },
    ],
    mechanism: {
      kind: 'pry_breach',
      label: '鬆動紅磚封牆（需扁口磚鑿撬開）',
      activeLabel: '鬆動磚牆已撬開缺口，露出後方過道',
      requiresItem: 'masonry_chisel',
    },
    wallPlaqueText: '緊急封砌段・1987 停用',
    clues: [
      {
        id: 'clue_l2_blocked_note',
        roomId: 'room_14_blocked',
        title: '磚縫夾藏的工程字條',
        layer: '隱藏',
        source: '堵塞段・碎磚堆旁',
        body: '「這面牆只是臨時封堵，後方直通維修廊道與出口閘門室。出口雙閥的順序記在維修廊道紀錄紙上。」',
      },
    ],
  },
  room_15_passage: {
    id: 'room_15_passage',
    levelId: 'L2',
    indexInLevel: 6,
    archetype: 'L',
    name: '地下過道',
    shortName: '15 過道',
    role: '喘息連接通道・合流泵房與堵塞段並開啟閥門鎖',
    dimensions: [3.4, 7.2, 2.8],
    lightingNote: '微弱綠白緊急燈・靜謐水聲',
    theme: 'sewer',
    hasWater: true,
    connections: [
      { side: 'south', targetRoom: 'room_12_pump', label: '返回積水泵房' },
      { side: 'west', targetRoom: 'room_14_blocked', label: '返回堵塞段' },
      { side: 'east', targetRoom: 'room_16_service', label: '前往維修廊道（支線／補給）' },
      { side: 'north', targetRoom: 'room_17_outgate', label: '前往閘門室', requiresMech: true },
    ],
    mechanism: {
      kind: 'valve',
      label: '過道單向鎖止閥',
      activeLabel: '鎖止閥已旋轉解鎖，通往閘門室',
    },
    wallPlaqueText: '連通道・東往維修廊／北往出閘口',
    clues: [
      {
        id: 'clue_l2_passage_memo',
        roomId: 'room_15_passage',
        title: '過渡字條',
        layer: '敘事',
        source: '地下過道・生鏽信箱',
        body: '「若你走到了這裡，先別急著去北面的閘門室——東側維修廊道藏著缺少的閥門手輪，還有一塊當年改建留下的銅銘牌。」',
        highlight: '前往東側維修廊道取得備用閥門手輪與 L2 收集品',
      },
    ],
  },
  room_16_service: {
    id: 'room_16_service',
    levelId: 'L2',
    indexInLevel: 7,
    archetype: 'F',
    name: '維修廊道',
    shortName: '16 維修廊道',
    role: '分支工具補給・維修櫃鎖＋第二件隱藏收集品',
    isBranch: true,
    dimensions: [4.8, 5.8, 3.0],
    lightingNote: '工業冷白吊燈・工具牆金屬反光',
    theme: 'sewer',
    hasWater: true,
    connections: [{ side: 'west', targetRoom: 'room_15_passage', label: '返回地下過道' }],
    stash: {
      label: '生鏽工務維修櫃',
      containerType: 'cabinet',
      givesItem: 'valve_handle',
    },
    mechanism: {
      kind: 'keypad',
      label: '工務備品暗箱密碼（0618）',
      activeLabel: '備品暗箱已開啟',
      code: '0618',
      codeHint: '見維修廊道牆面工務紀錄紙（0618）。',
    },
    collectibleId: 'collectible_02',
    wallPlaqueText: '工務維修班・建檔 0618',
    clues: [
      {
        id: 'clue_l2_service_log',
        roomId: 'room_16_service',
        title: '下水道維修紀錄紙',
        layer: '顯性',
        source: '維修廊道・工作檯夾板',
        body: '紀錄紙寫著：「備品暗箱密碼 0618；閘門室總壓鎖碼為 2514（對應二號泵、五號支管、十四號封牆）。備用紅手輪放於維修櫃。」',
        highlight: '暗箱密碼：0618 ｜ 閘門室壓力鎖碼：2514',
      },
    ],
  },
  room_17_outgate: {
    id: 'room_17_outgate',
    levelId: 'L2',
    indexInLevel: 8,
    archetype: 'E',
    name: '下水道閘門室',
    shortName: '17 閘門室',
    role: 'L2 關卡出口・安裝雙閥手輪並滑開重型鐵閘通往舊鎮',
    dimensions: [5.0, 5.2, 3.2],
    lightingNote: '上方洩下舊鎮街燈暖霧光',
    theme: 'sewer',
    hasWater: true,
    connections: [
      { side: 'south', targetRoom: 'room_15_passage', label: '返回地下過道' },
      {
        side: 'north',
        targetRoom: 'room_20_street',
        label: '爬出下水道進入 L3 廢棄小鎮',
        requiresMech: true,
        isLevelExit: true,
      },
    ],
    mechanism: {
      kind: 'valve',
      label: '雙聯排洪閘門總閥（需備用閥門手輪）',
      activeLabel: '雙閥同步開啟！沉重排洪鐵閘已橫向滑開',
      requiresItem: 'valve_handle',
      lowersWater: true,
    },
    wallPlaqueText: '北線出閘口・上行通往清河舊鎮',
    clues: [
      {
        id: 'clue_l2_outgate_sign',
        roomId: 'room_17_outgate',
        title: '出口閥門操作牌',
        layer: '顯性',
        source: '閘門室・鐵閘左側銘牌',
        body: '「安裝來自維修廊道的備用閥門手輪並開啟雙聯總閥，即可升起北側鐵閘登上廢棄小鎮街道。」',
      },
    ],
  },

  // ---------------------------------------------------------------------------
  // L3 廢棄小鎮 (9 rooms)
  // ---------------------------------------------------------------------------
  room_20_street: {
    id: 'room_20_street',
    levelId: 'L3',
    indexInLevel: 1,
    archetype: 'G',
    name: '霧夜舊街',
    shortName: '20 街道',
    role: 'L3 關卡入口・街燈編號與殘柱掩體',
    dimensions: [8.4, 8.6, 5.0],
    lightingNote: '微黃舊路燈霧光・灰藍夜空',
    theme: 'town',
    isOutdoor: true,
    hasWater: true,
    connections: [
      { side: 'south', targetRoom: 'room_17_outgate', label: '返回 L2 閘門室' },
      { side: 'west', targetRoom: 'room_21_grocery', label: '前往雜貨店' },
      { side: 'east', targetRoom: 'room_22_alley', label: '前往後巷' },
      { side: 'north', targetRoom: 'room_25_townhall', label: '前往鎮公所廣場' },
    ],
    stash: {
      label: '路燈基座工具箱',
      containerType: 'crate',
      givesItem: 'shutter_crank',
    },
    wallPlaqueText: '清河老街・街燈 07 號',
    clues: [
      {
        id: 'clue_l3_street_lamp',
        roomId: 'room_20_street',
        title: '街燈柱編號與告示',
        layer: '環境',
        source: '霧夜舊街・殘破路燈柱',
        body: '電線桿貼著褪色疏散通告：「全鎮撤離令。雜貨店鐵捲門搖柄留於 07 號燈座下；後巷直通藥房與舊郵局。」',
        highlight: '取走捲門搖柄前往西側雜貨店',
      },
    ],
  },
  room_21_grocery: {
    id: 'room_21_grocery',
    levelId: 'L3',
    indexInLevel: 2,
    archetype: 'G',
    name: '老式雜貨店',
    shortName: '21 雜貨店',
    role: '室內探索・捲門鎖與貨架暗格',
    dimensions: [5.8, 6.2, 3.1],
    lightingNote: '昏黃懸燈・木質貨架灰塵',
    theme: 'town',
    connections: [
      { side: 'east', targetRoom: 'room_20_street', label: '返回霧夜舊街' },
      { side: 'north', targetRoom: 'room_24_kitchen', label: '進入店鋪後廚', requiresMech: true },
    ],
    stash: {
      label: '木質貨架底層暗格',
      containerType: 'drawer',
      givesItem: 'alley_hook',
    },
    mechanism: {
      kind: 'lever',
      label: '內部隔斷鐵捲門（需捲門搖柄）',
      activeLabel: '鐵捲門已搖起，通往店鋪後廚',
      requiresItem: 'shutter_crank',
    },
    wallPlaqueText: '順昌雜貨・貨單勿缺',
    clues: [
      {
        id: 'clue_l3_grocery_order',
        roomId: 'room_21_grocery',
        title: '雜貨店訂購貨單',
        layer: '顯性',
        source: '雜貨店・櫃檯帳簿',
        body: '貨單上圈出三組數字：「白米 3 袋、食鹽 8 斤、煤油 1 桶、火柴 5 盒——藥房老闆說櫃鎖照色標排就是這四碼。」',
        highlight: '藥品櫃密碼線索：3 8 1 5',
      },
    ],
  },
  room_22_alley: {
    id: 'room_22_alley',
    levelId: 'L3',
    indexInLevel: 3,
    archetype: 'L',
    name: '窄暗後巷',
    shortName: '22 後巷',
    role: '連接通道・拉起鐵板翻蓋通往藥房與郵局儲藏室',
    dimensions: [3.2, 8.2, 4.0],
    lightingNote: '巷口斜射冷月光・潮濕磚牆塗鴉',
    theme: 'town',
    isOutdoor: true,
    hasWater: true,
    connections: [
      { side: 'west', targetRoom: 'room_20_street', label: '返回霧夜舊街' },
      { side: 'north', targetRoom: 'room_23_pharmacy', label: '前往老藥房', requiresMech: true },
      { side: 'east', targetRoom: 'room_26_poststorage', label: '前往郵局儲藏室（支線）' },
    ],
    mechanism: {
      kind: 'pry_breach',
      label: '生鏽地溝鐵板翻蓋（需鑄鐵井蓋鉤）',
      activeLabel: '鐵板翻蓋已拉起，打通通往藥房後門的路徑',
      requiresItem: 'alley_hook',
    },
    wallPlaqueText: '後巷塗鴉：藥房↑  舊郵倉→',
    clues: [
      {
        id: 'clue_l3_alley_graffiti',
        roomId: 'room_22_alley',
        title: '後巷白漆塗鴉',
        layer: '環境',
        source: '窄暗後巷・紅磚北牆',
        body: '牆上噴著倉促字跡：「東邊舊郵局儲藏室裡鎖著撤離那晚的檔案袋，別錯過裡頭的郵局銅印！」',
      },
    ],
  },
  room_23_pharmacy: {
    id: 'room_23_pharmacy',
    levelId: 'L3',
    indexInLevel: 4,
    archetype: 'G',
    name: '廢棄藥房',
    shortName: '23 藥房',
    role: '密碼線索・解鎖藥品櫃密碼獲得車站暗號',
    dimensions: [5.4, 5.6, 3.1],
    lightingNote: '蒼白燈管・瓷磚與藥瓶微光',
    theme: 'town',
    connections: [
      { side: 'south', targetRoom: 'room_22_alley', label: '返回窄暗後巷' },
      { side: 'west', targetRoom: 'room_27_flat', label: '沿側梯登上二樓公寓', requiresMech: true },
    ],
    mechanism: {
      kind: 'keypad',
      label: '藥品櫃四位數密碼鎖（3815）',
      activeLabel: '藥品櫃鎖已解開，露出二樓側門與筆記',
      code: '3815',
      codeHint: '對照雜貨店訂購貨單數字（3815）。',
    },
    wallPlaqueText: '仁濟藥房・色標紅藍黃綠',
    clues: [
      {
        id: 'clue_l3_pharmacy_labels',
        roomId: 'room_23_pharmacy',
        title: '藥櫃彩色標籤紙',
        layer: '顯性',
        source: '廢棄藥房・玻璃櫃內部',
        body: '藥劑師留字：「車站大門的轉轍室密碼以鎮公所公告年份為準：1984。」',
        highlight: '車站密碼盤關鍵年份：1984',
      },
    ],
  },
  room_24_kitchen: {
    id: 'room_24_kitchen',
    levelId: 'L3',
    indexInLevel: 5,
    archetype: 'G',
    name: '店鋪後廚',
    shortName: '24 後廚',
    role: '工具取得・開啟灶下夾層取得鎮公所側門鑰匙',
    dimensions: [4.8, 4.8, 2.9],
    lightingNote: '油煙黃光・瓷磚灶台陰影',
    theme: 'town',
    connections: [
      { side: 'south', targetRoom: 'room_21_grocery', label: '返回雜貨店' },
      { side: 'east', targetRoom: 'room_25_townhall', label: '拉開後門插銷前往鎮公所', requiresMech: true },
    ],
    stash: {
      label: '磚砌灶台下方夾層',
      containerType: 'brick',
      givesItem: 'kitchen_boltkey',
    },
    mechanism: {
      kind: 'lever',
      label: '後廚生鐵門插銷',
      activeLabel: '後門插銷已拉開，直通鎮公所側院',
    },
    wallPlaqueText: '後廚重地・小心火燭',
    clues: [
      {
        id: 'clue_l3_kitchen_note',
        roomId: 'room_24_kitchen',
        title: '油漬廚房便條',
        layer: '隱藏',
        source: '店鋪後廚・案板壓紙',
        body: '「鎮公所側門鑰匙塞在灶台下灰槽裡，切記先去公告板核對撤離日期。」',
      },
    ],
  },
  room_25_townhall: {
    id: 'room_25_townhall',
    levelId: 'L3',
    indexInLevel: 6,
    archetype: 'G',
    name: '舊鎮公所',
    shortName: '25 鎮公所',
    role: '主線機關・開啟側門鎖與查閱公告板撤離日期',
    dimensions: [6.4, 6.2, 4.6],
    lightingNote: '露天廣場微霧月色・老路燈照亮撤離公告亭',
    theme: 'town',
    isOutdoor: true,
    hasWater: true,
    connections: [
      { side: 'south', targetRoom: 'room_20_street', label: '返回霧夜舊街' },
      { side: 'west', targetRoom: 'room_24_kitchen', label: '返回店鋪後廚' },
      { side: 'north', targetRoom: 'room_28_station', label: '前往舊車站門廳', requiresMech: true },
    ],
    mechanism: {
      kind: 'lever',
      label: '鎮公所北側門鎖（需鎮公所側門鑰匙）',
      activeLabel: '鎮公所側門已開啟，通往舊鎮車站',
      requiresItem: 'kitchen_boltkey',
    },
    wallPlaqueText: '清河鎮公所・1984 緊急封鎖公告',
    clues: [
      {
        id: 'clue_l3_townhall_board',
        roomId: 'room_25_townhall',
        title: '鎮公所撤離公告板',
        layer: '顯性',
        source: '舊鎮公所・中央木框公告板',
        body: '紅印公告寫明：「1984 年秋，因北區監獄設施移交，本鎮居民統一撤離。舊車站門廳密碼鎖改為 1984，轉轍桿存於藥房二樓公寓。」',
        highlight: '車站密碼：1984 ｜ 轉轍器拉桿位於 27 號二樓公寓',
      },
    ],
  },
  room_26_poststorage: {
    id: 'room_26_poststorage',
    levelId: 'L3',
    indexInLevel: 7,
    archetype: 'K',
    name: '郵局儲藏室',
    shortName: '26 郵局儲倉',
    role: '可選分支房・封存檔案夾層＋第三件隱藏收集品',
    isBranch: true,
    dimensions: [4.8, 5.2, 3.0],
    lightingNote: '暖橘檢驗燈・滿牆郵袋與檔案箱',
    theme: 'town',
    connections: [{ side: 'west', targetRoom: 'room_22_alley', label: '返回窄暗後巷' }],
    mechanism: {
      kind: 'hoist',
      label: '郵政封存檔案夾層門',
      activeLabel: '檔案夾層已掀開，露出褪色郵局銅印',
    },
    collectibleId: 'collectible_03',
    wallPlaqueText: '清河郵政・密件轉運倉',
    clues: [
      {
        id: 'clue_l3_post_dossier',
        roomId: 'room_26_poststorage',
        title: '郵局密件簽收單',
        layer: '敘事',
        source: '郵局儲藏室・封存木桌',
        body: '簽收單顯示所有從監獄下水道運來的木箱皆未寄出，而是蓋上封存銅印後轉交市警署專車押運。',
        highlight: '敘事收錄：下水道密件最終轉送市區警署大樓（L4）',
      },
    ],
  },
  room_27_flat: {
    id: 'room_27_flat',
    levelId: 'L3',
    indexInLevel: 8,
    archetype: 'G',
    name: '二樓舊公寓',
    shortName: '27 二樓公寓',
    role: '高位線索・翻找衣櫃暗格取得轉轍器拉桿',
    dimensions: [5.0, 5.2, 2.9],
    lightingNote: '窗欄透入蒼白街光・斑駁牆紙',
    theme: 'town',
    connections: [
      { side: 'east', targetRoom: 'room_23_pharmacy', label: '下樓返回廢棄藥房' },
      { side: 'north', targetRoom: 'room_28_station', label: '沿陽台天橋前往車站門廳' },
    ],
    stash: {
      label: '老舊木衣櫃底層暗格',
      containerType: 'cabinet',
      givesItem: 'switch_lever_bar',
    },
    wallPlaqueText: '二樓 203 室・窗外俯瞰車站',
    clues: [
      {
        id: 'clue_l3_flat_diary',
        roomId: 'room_27_flat',
        title: '公寓居民遺留日記',
        layer: '敘事',
        source: '二樓公寓・窗邊書桌',
        body: '「最後一班客車停開那天，站長把轉轍器拉桿藏進我家衣櫃暗格。若有人想搭夜路進城去警署查真相，拿著它去車站門廳吧。」',
      },
    ],
  },
  room_28_station: {
    id: 'room_28_station',
    levelId: 'L3',
    indexInLevel: 9,
    archetype: 'E',
    name: '舊車站門廳',
    shortName: '28 車站門廳',
    role: 'L3 關卡出口・輸入密碼並扳動轉轍桿前往 L4 警署大樓',
    dimensions: [6.2, 5.6, 4.6],
    lightingNote: '露天月台冷青夜空・鏽蝕雨棚與站前信號燈',
    theme: 'town',
    isOutdoor: true,
    hasWater: true,
    connections: [
      { side: 'south', targetRoom: 'room_25_townhall', label: '返回舊鎮公所' },
      { side: 'west', targetRoom: 'room_27_flat', label: '返回二樓公寓' },
      {
        side: 'north',
        targetRoom: 'room_30_lobby',
        label: '離開小鎮前往 L4 警署大樓',
        requiresMech: true,
        requiresItem: 'switch_lever_bar',
        isLevelExit: true,
      },
    ],
    mechanism: {
      kind: 'keypad',
      label: '車站出站閘門密碼盤（1984）',
      activeLabel: '車站密碼盤綠燈亮起！搭配轉轍器拉桿即可出站',
      code: '1984',
      codeHint: '請查閱鎮公所公告板與藥房筆記（1984）。',
    },
    wallPlaqueText: '清河車站・往市區警署專線',
    clues: [
      {
        id: 'clue_l3_station_sign',
        roomId: 'room_28_station',
        title: '車站招牌對應表',
        layer: '顯性',
        source: '舊車站門廳・閘口告示',
        body: '「開啟出站鐵閘需先於密碼盤輸入 1984，並攜帶轉轍器拉桿解除機械鎖。」',
      },
    ],
  },

  // ---------------------------------------------------------------------------
  // L4 警署大樓 (8 rooms)
  // ---------------------------------------------------------------------------
  room_30_lobby: {
    id: 'room_30_lobby',
    levelId: 'L4',
    indexInLevel: 1,
    archetype: 'H',
    name: '警署一樓大廳',
    shortName: '30 大廳',
    role: 'L4 關卡入口・櫃枱尋獲大樓門禁卡',
    dimensions: [7.0, 6.4, 3.6],
    lightingNote: '冷白日光燈盤・水磨石倒影',
    theme: 'precinct',
    connections: [
      { side: 'south', targetRoom: 'room_28_station', label: '返回 L3 車站門廳' },
      {
        side: 'north',
        targetRoom: 'room_31_duty',
        label: '刷卡前往警署值班室',
        requiresItem: 'precinct_card',
      },
    ],
    stash: {
      label: '接待櫃枱底層抽屜',
      containerType: 'drawer',
      givesItem: 'precinct_card',
    },
    wallPlaqueText: '市區第三警署・一樓大廳',
    clues: [
      {
        id: 'clue_l4_lobby_reg',
        roomId: 'room_30_lobby',
        title: '櫃枱登記規則',
        layer: '顯性',
        source: '警署大廳・接待台立牌',
        body: '「晚班人員須持門禁卡進入值班室與證物走廊；配電間鑰匙交由舊拘留區看守保管。」',
      },
    ],
  },
  room_31_duty: {
    id: 'room_31_duty',
    levelId: 'L4',
    indexInLevel: 2,
    archetype: 'C',
    name: '警署值班室',
    shortName: '31 值班室',
    role: '情報中繼・無線電與值班紀錄指出證物密碼',
    dimensions: [5.6, 5.2, 3.2],
    lightingNote: '暖黃桌燈配冷白走廊光',
    theme: 'precinct',
    connections: [
      { side: 'south', targetRoom: 'room_30_lobby', label: '返回警署大廳' },
      { side: 'west', targetRoom: 'room_32_evidence', label: '前往證物室' },
      { side: 'east', targetRoom: 'room_34_cells', label: '前往拘留區' },
    ],
    mechanism: {
      kind: 'breaker',
      label: '警用無線電錄音重播器',
      activeLabel: '無線電傳出沙啞播報：證物架日期 0409',
    },
    wallPlaqueText: '值班室・無線電頻道 04',
    clues: [
      {
        id: 'clue_l4_duty_log',
        roomId: 'room_31_duty',
        title: '警署值班紀錄簿',
        layer: '顯性',
        source: '警署值班室・無線電旁桌面',
        body: '紅筆圈註：「編號 409 證物袋入庫日期為 04 月 09 日（證物架密碼 0409）。檔案庫與配電間需依序排查。」',
        highlight: '證物室密碼鎖：0409',
      },
    ],
  },
  room_32_evidence: {
    id: 'room_32_evidence',
    levelId: 'L4',
    indexInLevel: 3,
    archetype: 'H',
    name: '封存證物室',
    shortName: '32 證物室',
    role: '密碼機關・輸入證物日期取得檔案庫銅鑰',
    dimensions: [5.8, 6.0, 3.2],
    lightingNote: '冰冷燈管・鐵網證物架陰影',
    theme: 'precinct',
    connections: [
      { side: 'east', targetRoom: 'room_31_duty', label: '返回警署值班室' },
      { side: 'north', targetRoom: 'room_33_archive', label: '前往警署檔案庫', requiresItem: 'archive_key' },
    ],
    mechanism: {
      kind: 'keypad',
      label: '證物架密碼鎖（0409）',
      activeLabel: '證物鐵籠解鎖，可打開內部證物櫃',
      code: '0409',
      codeHint: '核對值班室無線電與值班紀錄（0409）。',
    },
    stash: {
      label: '409 號封存證物箱',
      containerType: 'locker',
      givesItem: 'archive_key',
    },
    wallPlaqueText: '證物室・未授權禁止入內',
    clues: [
      {
        id: 'clue_l4_evidence_tag',
        roomId: 'room_32_evidence',
        title: '證物袋封存標籤',
        layer: '敘事',
        source: '封存證物室・鐵網架中層',
        body: '標籤寫著：「原屬七號監區的十二箱移送物證已於四月九日調往北站九號貨運專列，僅餘副本存於檔案庫與夾層。」',
      },
    ],
  },
  room_33_archive: {
    id: 'room_33_archive',
    levelId: 'L4',
    indexInLevel: 4,
    archetype: 'H',
    name: '警署檔案庫',
    shortName: '33 檔案庫',
    role: '文書線索・地圖牆與通往夾層支線及頂層',
    dimensions: [6.4, 6.2, 3.3],
    lightingNote: '長排檔案架冷光・地圖牆聚光',
    theme: 'precinct',
    connections: [
      { side: 'south', targetRoom: 'room_32_evidence', label: '返回封存證物室' },
      { side: 'west', targetRoom: 'room_36_mezzanine', label: '爬上維修梯前往夾層（支線）' },
      { side: 'east', targetRoom: 'room_35_utility', label: '前往配電間' },
      { side: 'north', targetRoom: 'room_37_rooftop', label: '前往頂層天台門廳' },
    ],
    mechanism: {
      kind: 'lever',
      label: '滑軌檔案架定位拉桿',
      activeLabel: '檔案架移開，露出通往夾層與頂層的檢修門',
    },
    wallPlaqueText: '檔案庫・編號 A-01 至 Z-99',
    clues: [
      {
        id: 'clue_l4_archive_map',
        roomId: 'room_33_archive',
        title: '警署案卷地圖牆',
        layer: '環境',
        source: '警署檔案庫・北側軟木地圖牆',
        body: '紅線串起監獄、下水道、清河舊鎮、市區警署與九號貨運列車。西側夾層藏有 409 號警員遺留的銅徽。',
      },
    ],
  },
  room_34_cells: {
    id: 'room_34_cells',
    levelId: 'L4',
    indexInLevel: 5,
    archetype: 'A',
    name: '警署拘留區',
    shortName: '34 拘留區',
    role: '舊監房段・床板夾層藏有配電間維護鑰匙',
    dimensions: [5.0, 5.4, 3.0],
    lightingNote: '低垂鐵籠冷綠燈・鐵欄條紋影',
    theme: 'precinct',
    connections: [
      { side: 'west', targetRoom: 'room_31_duty', label: '返回警署值班室' },
      { side: 'north', targetRoom: 'room_35_utility', label: '前往大樓配電間', requiresItem: 'cell_bypass_key' },
    ],
    stash: {
      label: '拘留床板夾層暗盒',
      containerType: 'crate',
      givesItem: 'cell_bypass_key',
    },
    wallPlaqueText: '臨時拘留區・03 號房',
    clues: [
      {
        id: 'clue_l4_cells_record',
        roomId: 'room_34_cells',
        title: '拘留室牆面刻痕',
        layer: '隱藏',
        source: '警署拘留區・水泥床沿',
        body: '「頂層警報由配電間主閘控制。先從拘留床板夾層取出維護鑰匙，切斷總電後就能避開頂層監視器。」',
      },
    ],
  },
  room_35_utility: {
    id: 'room_35_utility',
    levelId: 'L4',
    indexInLevel: 6,
    archetype: 'F',
    name: '大樓配電間',
    shortName: '35 配電間',
    role: '警戒解除・切斷大樓警戒閘刀並取得頂層密鑰',
    dimensions: [4.8, 5.2, 3.1],
    lightingNote: '閃爍紅警燈・電箱高壓微光',
    theme: 'precinct',
    hasSparks: true,
    connections: [
      { side: 'south', targetRoom: 'room_34_cells', label: '返回拘留區' },
      { side: 'west', targetRoom: 'room_33_archive', label: '返回警署檔案庫' },
    ],
    mechanism: {
      kind: 'breaker',
      label: '大樓警戒斷電總閘刀',
      activeLabel: '頂層紅外線與警報線路已完全斷電',
    },
    stash: {
      label: '主配電保險絲盒',
      containerType: 'locker',
      givesItem: 'rooftop_pass',
    },
    wallPlaqueText: '高壓配電間・頂層警報迴路',
    clues: [
      {
        id: 'clue_l4_utility_diagram',
        roomId: 'room_35_utility',
        title: '警署配電迴路圖',
        layer: '顯性',
        source: '大樓配電間・電箱內門',
        body: '「拉下警戒總閘並取出保險絲盒內的頂層通關密鑰，即可從檔案庫北門登上天台逃往貨運站。」',
      },
    ],
  },
  room_36_mezzanine: {
    id: 'room_36_mezzanine',
    levelId: 'L4',
    indexInLevel: 7,
    archetype: 'K',
    name: '檔案夾層',
    shortName: '36 夾層',
    role: '可選分支房・舊案卷吊桿夾層＋第四件隱藏收集品',
    isBranch: true,
    dimensions: [4.6, 5.0, 2.7],
    lightingNote: '低矮暖橘檢修燈・濃重灰塵光柱',
    theme: 'precinct',
    connections: [{ side: 'east', targetRoom: 'room_33_archive', label: '返回警署檔案庫' }],
    mechanism: {
      kind: 'hoist',
      label: '舊案卷木箱吊桿鎖',
      activeLabel: '吊桿暗格滑開，露出 409 號封存警徽',
    },
    collectibleId: 'collectible_04',
    wallPlaqueText: '夾層備用庫・409 封存案',
    clues: [
      {
        id: 'clue_l4_mezz_file',
        roomId: 'room_36_mezzanine',
        title: '409 號警員絕密手記',
        layer: '敘事',
        source: '檔案夾層・牛皮紙袋',
        body: '「他們把真正的移送名冊搬上了停在北場的九號貨運列車。我把銅徽留在這座夾層，願後來者能集齊全部六枚信物。」',
        highlight: '敘事收錄：下一站目標為北站九號貨運列車（L5）',
      },
    ],
  },
  room_37_rooftop: {
    id: 'room_37_rooftop',
    levelId: 'L4',
    indexInLevel: 8,
    archetype: 'E',
    name: '頂層天台門廳',
    shortName: '37 頂層門廳',
    role: 'L4 關卡出口・解除頂層警戒並經逃生梯躍上 L5 貨運列車',
    dimensions: [6.4, 5.8, 4.4],
    lightingNote: '冷藍夜空月色・遠處調車場微光',
    theme: 'precinct',
    isOutdoor: true,
    hasSearchlight: true,
    connections: [
      { side: 'south', targetRoom: 'room_33_archive', label: '返回警署檔案庫' },
      {
        side: 'north',
        targetRoom: 'room_40_carA',
        label: '沿逃生天橋登上 L5 貨運列車',
        requiresMech: true,
        requiresItem: 'rooftop_pass',
        isLevelExit: true,
      },
    ],
    mechanism: {
      kind: 'breaker',
      label: '頂層門禁警戒解除器（需頂層通關密鑰）',
      activeLabel: '頂層門鎖與監視器已解除，天橋通道暢通',
      requiresItem: 'rooftop_pass',
    },
    wallPlaqueText: '頂層天台・通往鐵路貨場天橋',
    clues: [
      {
        id: 'clue_l4_rooftop_blindspot',
        roomId: 'room_37_rooftop',
        title: '監視器死角草圖',
        layer: '環境',
        source: '頂層門廳・鐵門內側',
        body: '「解除頂層門禁後，即可從北側維修天橋直接落入停靠中的九號貨運專列 A 號車廂。」',
      },
    ],
  },

  // ---------------------------------------------------------------------------
  // L5 貨運列車 (7 rooms)
  // ---------------------------------------------------------------------------
  room_40_carA: {
    id: 'room_40_carA',
    levelId: 'L5',
    indexInLevel: 1,
    archetype: 'I',
    name: 'A 號貨運車廂',
    shortName: '40 A號貨廂',
    role: 'L5 關卡起點・堆疊貨箱鑽行與車廂滑門',
    dimensions: [3.4, 9.4, 2.9],
    lightingNote: '搖晃車頂鎢絲燈・鋼壁冷光',
    theme: 'train',
    connections: [
      { side: 'south', targetRoom: 'room_37_rooftop', label: '返回 L4 警署頂層' },
      { side: 'north', targetRoom: 'room_41_carB', label: '滑開車門前往 B 號貨廂', requiresMech: true },
    ],
    stash: {
      label: '貨單木箱夾層',
      containerType: 'crate',
      givesItem: 'cargo_knife',
    },
    mechanism: {
      kind: 'lever',
      label: 'A 號車廂側滑門插銷',
      activeLabel: '沉重車廂滑門已拉開，通往 B 號貨廂',
    },
    wallPlaqueText: '09 號專列・A 廂貨運清單',
    clues: [
      {
        id: 'clue_l5_carA_manifest',
        roomId: 'room_40_carA',
        title: 'A 廂貨運編號單',
        layer: '顯性',
        source: 'A 號貨廂・貨箱側面夾袋',
        body: '「A 廂僅存封裝器材與割繩刀；B 廂油桶旁鎖著跨車連接台所需的掛鉤銷。」',
      },
    ],
  },
  room_41_carB: {
    id: 'room_41_carB',
    levelId: 'L5',
    indexInLevel: 2,
    archetype: 'I',
    name: 'B 號補給車廂',
    shortName: '41 B號貨廂',
    role: '工具取得・割斷麻袋繩結取得車廂掛鉤銷',
    dimensions: [3.4, 9.0, 2.9],
    lightingNote: '暖黃檢修籠燈・油桶光澤',
    theme: 'train',
    connections: [
      { side: 'south', targetRoom: 'room_40_carA', label: '返回 A 號貨廂' },
      { side: 'north', targetRoom: 'room_42_gangway', label: '前往車廂連接台', requiresMech: true },
    ],
    stash: {
      label: '捆綁麻袋與木箱鎖',
      containerType: 'barrel',
      givesItem: 'coupling_hook',
      requiresItem: 'cargo_knife',
    },
    mechanism: {
      kind: 'pry_breach',
      label: '麻袋繩結與前門插銷（需貨運割繩刀）',
      activeLabel: '繩結已割斷，前段連接台大門開啟',
      requiresItem: 'cargo_knife',
    },
    wallPlaqueText: '09 號專列・B 廂油料與備品',
    clues: [
      {
        id: 'clue_l5_carB_drum',
        roomId: 'room_41_carB',
        title: '油桶白漆標記',
        layer: '環境',
        source: 'B 號貨廂・紅色鐵油桶',
        body: '油桶噴著「連接台 03・無銷勿跨」。先以割繩刀割開麻袋取出掛鉤銷。',
      },
    ],
  },
  room_42_gangway: {
    id: 'room_42_gangway',
    levelId: 'L5',
    indexInLevel: 3,
    archetype: 'I',
    name: '車廂連接台',
    shortName: '42 連接台',
    role: '跨車段・放下翻板並以鐵鉤固定跨越車節',
    dimensions: [3.2, 5.2, 3.2],
    lightingNote: '凜冽夜風冷月・鋼板反光',
    theme: 'train',
    isOutdoor: true,
    hasSparks: true,
    connections: [
      { side: 'south', targetRoom: 'room_41_carB', label: '返回 B 號貨廂' },
      { side: 'north', targetRoom: 'room_43_crew', label: '跨過翻板前往機務室', requiresMech: true },
    ],
    mechanism: {
      kind: 'lever',
      label: '鋼製跨接翻板與固定孔（需車廂掛鉤銷）',
      activeLabel: '翻板已放下並以掛鉤銷鎖死，可安全跨入機務室',
      requiresItem: 'coupling_hook',
    },
    wallPlaqueText: '03 號車節連接台・小心踏空',
    clues: [
      {
        id: 'clue_l5_gangway_plate',
        roomId: 'room_42_gangway',
        title: '連接台鑄鐵編號牌',
        layer: '環境',
        source: '車廂連接台・右側鐵護欄',
        body: '「前方為機務室與低溫冷藏車廂，機務室氣閥鑰可解開冷藏車廂氣壓門。」',
      },
    ],
  },
  room_43_crew: {
    id: 'room_43_crew',
    levelId: 'L5',
    indexInLevel: 4,
    archetype: 'I',
    name: '列車機務室',
    shortName: '43 機務室',
    role: '操縱機關・扳動氣壓閥桿並取得機務室氣閥鑰',
    dimensions: [3.6, 6.2, 2.9],
    lightingNote: '儀表台琥珀微光・冷青頂燈',
    theme: 'train',
    connections: [
      { side: 'south', targetRoom: 'room_42_gangway', label: '返回車廂連接台' },
      { side: 'north', targetRoom: 'room_44_reefer', label: '前往冷藏貨廂', requiresMech: true },
      { side: 'east', targetRoom: 'room_45_yard', label: '下梯前往調車場', requiresMech: true },
    ],
    stash: {
      label: '機務駕駛台抽屜',
      containerType: 'drawer',
      givesItem: 'crew_valve_key',
    },
    mechanism: {
      kind: 'valve',
      label: '主制動氣壓釋放閥桿',
      activeLabel: '氣壓嘶鳴釋放，冷藏車廂與側梯解鎖',
    },
    wallPlaqueText: '機務操控室・終點七號碼頭',
    clues: [
      {
        id: 'clue_l5_crew_log',
        roomId: 'room_43_crew',
        title: '夜間行車駕駛紀錄',
        layer: '敘事',
        source: '列車機務室・儀表台夾本',
        body: '「凌晨三點零五分入七號調車場。冷廂內壓封了監區所有底冊，解鎖需機務氣閥鑰並留意鉛封編號牌。」',
      },
    ],
  },
  room_44_reefer: {
    id: 'room_44_reefer',
    levelId: 'L5',
    indexInLevel: 5,
    archetype: 'I',
    name: '冷藏貨廂',
    shortName: '44 冷藏車廂',
    role: '高難度分支／密件段・解除氣壓冷藏門＋第五件隱藏收集品',
    isBranch: true,
    dimensions: [3.5, 8.2, 2.85],
    lightingNote: '寒霜冰藍頂燈・積水與冷霧反光',
    theme: 'train',
    hasWater: true,
    connections: [{ side: 'south', targetRoom: 'room_43_crew', label: '返回列車機務室' }],
    mechanism: {
      kind: 'valve',
      label: '冷藏氣壓內櫃鎖（需機務室氣閥鑰）',
      activeLabel: '氣壓冷藏櫃彈開，露出貨運鉛封編號牌',
      requiresItem: 'crew_valve_key',
    },
    collectibleId: 'collectible_05',
    wallPlaqueText: '低溫封存廂 -4°C・09 號專列',
    clues: [
      {
        id: 'clue_l5_reefer_temp',
        roomId: 'room_44_reefer',
        title: '溫度紀錄牌與蠟封底冊',
        layer: '敘事',
        source: '冷藏貨廂・冷排旁掛牌',
        body: '紀錄牌寫著「-4°C 恆溫防潮，內載 1984 移送原始冊，移交七號碼頭第一倉庫」。此處藏有第五件隱藏收集品。',
        highlight: '敘事收錄：貨物送往七號碼頭倉庫（L6）',
      },
    ],
  },
  room_45_yard: {
    id: 'room_45_yard',
    levelId: 'L5',
    indexInLevel: 6,
    archetype: 'L',
    name: '夜間調車場',
    shortName: '45 調車場',
    role: '室外連接・道岔扳道與尋獲車尾雙栓扳手',
    dimensions: [7.6, 6.8, 4.8],
    lightingNote: '高桿鈉燈暗黃光・鐵軌濕冷反光',
    theme: 'train',
    isOutdoor: true,
    hasWater: true,
    hasSearchlight: true,
    connections: [
      { side: 'west', targetRoom: 'room_43_crew', label: '返回列車機務室' },
      { side: 'north', targetRoom: 'room_46_tail', label: '登上車尾平台', requiresMech: true },
    ],
    stash: {
      label: '道岔旁的鐵皮工具箱',
      containerType: 'crate',
      givesItem: 'tail_bolt_wrench',
    },
    mechanism: {
      kind: 'lever',
      label: '鐵路道岔轉轍扳手',
      activeLabel: '道岔鋼軌切換就位，通往車尾平台鐵梯',
    },
    wallPlaqueText: '北站七號調車場・道岔 09',
    clues: [
      {
        id: 'clue_l5_yard_order',
        roomId: 'room_45_yard',
        title: '調車場車廂編組牌',
        layer: '顯性',
        source: '夜間調車場・信號燈柱',
        body: '「車尾平台雙插銷極緊，務必攜帶道岔箱內的雙栓扳手方可離站前往碼頭倉庫。」',
      },
    ],
  },
  room_46_tail: {
    id: 'room_46_tail',
    levelId: 'L5',
    indexInLevel: 7,
    archetype: 'E',
    name: '車尾煞車平台',
    shortName: '46 車尾平台',
    role: 'L5 關卡出口・扳開車尾雙插銷進入 L6 碼頭倉庫',
    dimensions: [4.2, 4.4, 3.3],
    lightingNote: '尾部紅示廓燈・海風霧光',
    theme: 'train',
    isOutdoor: true,
    connections: [
      { side: 'south', targetRoom: 'room_45_yard', label: '返回夜間調車場' },
      {
        side: 'north',
        targetRoom: 'room_50_warehouse1',
        label: '躍下平台進入 L6 碼頭倉庫',
        requiresMech: true,
        isLevelExit: true,
      },
    ],
    mechanism: {
      kind: 'lever',
      label: '車尾門雙聯插銷（需車尾雙栓扳手）',
      activeLabel: '車尾雙插銷彈開！前方即是海風呼嘯的七號碼頭倉庫',
      requiresItem: 'tail_bolt_wrench',
    },
    wallPlaqueText: '09 號專列尾車・七號碼頭線',
    clues: [
      {
        id: 'clue_l5_tail_code',
        roomId: 'room_46_tail',
        title: '貨單尾碼標簽',
        layer: '顯性',
        source: '車尾平台・尾燈旁鐵盒',
        body: '「貨單尾碼：7062。碼頭控制室啟動最終大閘需此到港核對碼。」',
        highlight: '記錄碼頭核對尾碼：7062',
      },
    ],
  },

  // ---------------------------------------------------------------------------
  // L6 碼頭倉庫 (8 rooms)
  // ---------------------------------------------------------------------------
  room_50_warehouse1: {
    id: 'room_50_warehouse1',
    levelId: 'L6',
    indexInLevel: 1,
    archetype: 'J',
    name: '一號碼頭倉庫',
    shortName: '50 一號倉庫',
    role: 'L6 關卡入口・棧板堆與取得貨櫃斷鉗',
    dimensions: [8.4, 7.6, 4.6],
    lightingNote: '高懸工業鈉燈・鋼架長影',
    theme: 'dock',
    hasWater: true,
    connections: [
      { side: 'south', targetRoom: 'room_46_tail', label: '返回 L5 車尾平台' },
      { side: 'north', targetRoom: 'room_51_containers', label: '前往貨櫃場' },
    ],
    stash: {
      label: '木質棧板旁的檢驗箱',
      containerType: 'crate',
      givesItem: 'seal_cutter',
    },
    wallPlaqueText: '七號碼頭・一號轉運倉庫',
    clues: [
      {
        id: 'clue_l6_wh_route',
        roomId: 'room_50_warehouse1',
        title: '貨櫃編號路線單',
        layer: '顯性',
        source: '一號碼頭倉庫・棧板標示牌',
        body: '「北側貨櫃場以鋼絲封條封鎖，先取貨櫃斷鉗剪開封條。上方吊具夾層可由貨櫃場鐵梯攀上。」',
      },
    ],
  },
  room_51_containers: {
    id: 'room_51_containers',
    levelId: 'L6',
    indexInLevel: 2,
    archetype: 'J',
    name: '貨櫃迷陣場',
    shortName: '51 貨櫃場',
    role: '迷路段・剪斷貨櫃門鎖取得絞盤手搖桿',
    dimensions: [9.2, 8.8, 5.2],
    lightingNote: '海港冷霧高燈・藍鏽貨櫃夾道',
    theme: 'dock',
    isOutdoor: true,
    hasWater: true,
    hasSearchlight: true,
    connections: [
      { side: 'south', targetRoom: 'room_50_warehouse1', label: '返回一號倉庫' },
      { side: 'east', targetRoom: 'room_52_hatch', label: '攀爬吊架前往吊具夾層（支線）' },
      { side: 'north', targetRoom: 'room_53_dock', label: '前往碼頭裝卸區', requiresMech: true },
    ],
    stash: {
      label: 'C-07 藍色貨櫃內部工具箱',
      containerType: 'locker',
      givesItem: 'winch_crank',
      requiresItem: 'seal_cutter',
    },
    mechanism: {
      kind: 'pry_breach',
      label: '主通道貨櫃門封條鎖（需貨櫃斷鉗）',
      activeLabel: '封條鎖已剪斷，重型貨櫃門推開露出裝卸區通道',
      requiresItem: 'seal_cutter',
    },
    wallPlaqueText: '貨櫃場 C 區・C-07 停泊貨櫃',
    clues: [
      {
        id: 'clue_l6_container_log',
        roomId: 'room_51_containers',
        title: '貨櫃到港紀錄',
        layer: '環境',
        source: '貨櫃場・C-07 門板內側',
        body: '「C-07 貨櫃內存放裝卸區絞盤手搖桿；東側吊具夾層裡留有港務長的黃銅指北針。」',
      },
    ],
  },
  room_52_hatch: {
    id: 'room_52_hatch',
    levelId: 'L6',
    indexInLevel: 3,
    archetype: 'K',
    name: '吊具夾層',
    shortName: '52 吊具夾層',
    role: '可選分支房・起重機吊桿高位線索＋第六件隱藏收集品',
    isBranch: true,
    dimensions: [5.2, 5.4, 3.6],
    lightingNote: '高空檢修琥珀燈・鋼索吊鉤剪影',
    theme: 'dock',
    connections: [{ side: 'west', targetRoom: 'room_51_containers', label: '返回貨櫃場' }],
    mechanism: {
      kind: 'hoist',
      label: '起重機吊桿釋放鎖',
      activeLabel: '吊桿暗匣降下，露出最後一件隱藏收集品',
    },
    collectibleId: 'collectible_06',
    wallPlaqueText: '龍門吊機夾層・高空作業區',
    clues: [
      {
        id: 'clue_l6_hatch_crane',
        roomId: 'room_52_hatch',
        title: '起重機軌跡與隱藏暗門紀錄',
        layer: '敘事',
        source: '吊具夾層・操作箱手冊',
        body: '「六枚信物分別藏於監獄、下水道、舊鎮、警署、列車與此吊具夾層。集齊六件後，大閘門旁將開啟通往隱藏檔案室的暗門！」',
        highlight: '敘事收錄：集齊 6 件收集品可解鎖「隱藏檔案室」真結局',
      },
    ],
  },
  room_53_dock: {
    id: 'room_53_dock',
    levelId: 'L6',
    indexInLevel: 4,
    archetype: 'J',
    name: '碼頭裝卸區',
    shortName: '53 裝卸區',
    role: '戶外作業・搖動絞盤滑軌並取下繫纜粗繩',
    dimensions: [8.4, 7.2, 5.0],
    lightingNote: '陰濕海霧・深藍港灣水色反光',
    theme: 'dock',
    isOutdoor: true,
    hasWater: true,
    connections: [
      { side: 'south', targetRoom: 'room_51_containers', label: '返回貨櫃場' },
      { side: 'north', targetRoom: 'room_54_plank', label: '前往跨水跳板', requiresMech: true },
    ],
    stash: {
      label: '繫船樁旁的粗纜捲',
      containerType: 'barrel',
      givesItem: 'mooring_rope',
    },
    mechanism: {
      kind: 'valve',
      label: '碼頭絞盤滑軌（需絞盤手搖桿）',
      activeLabel: '絞盤鐵鍊拉起，跨水跳板入口障礙已清除',
      requiresItem: 'winch_crank',
    },
    wallPlaqueText: '七號碼頭裝卸岸壁・潮位 +2.1M',
    clues: [
      {
        id: 'clue_l6_dock_knots',
        roomId: 'room_53_dock',
        title: '水手繩結記號牌',
        layer: '環境',
        source: '裝卸區・繫船樁木牌',
        body: '「前方舊船艙跳板年久失修，帶上粗纜繩索將跳板拴緊後再通行至辦公室。」',
      },
    ],
  },
  room_54_plank: {
    id: 'room_54_plank',
    levelId: 'L6',
    indexInLevel: 5,
    archetype: 'I',
    name: '跨水舊跳板',
    shortName: '54 跨水跳板',
    role: '跨水段・以粗纜固定舊船艙跳板並穿越港灣水道',
    dimensions: [3.6, 8.0, 4.4],
    lightingNote: '海面波光倒影・霧燈昏黃',
    theme: 'dock',
    isOutdoor: true,
    hasWater: true,
    connections: [
      { side: 'south', targetRoom: 'room_53_dock', label: '返回碼頭裝卸區' },
      { side: 'north', targetRoom: 'room_55_office', label: '前往港務辦公室', requiresMech: true },
    ],
    mechanism: {
      kind: 'lever',
      label: '跳板繫纜固定樁（需粗纜繩索）',
      activeLabel: '跳板已被粗纜拉緊固定，可安穩跨越水道',
      requiresItem: 'mooring_rope',
    },
    wallPlaqueText: '跨水通道・低潮通行',
    clues: [
      {
        id: 'clue_l6_plank_tide',
        roomId: 'room_54_plank',
        title: '水位刻度線索',
        layer: '環境',
        source: '跨水跳板・木樁水尺',
        body: '「辦公室保險櫃密碼採用貨船到港日期 0819。」',
        highlight: '辦公室保險櫃密碼：0819',
      },
    ],
  },
  room_55_office: {
    id: 'room_55_office',
    levelId: 'L6',
    indexInLevel: 6,
    archetype: 'C',
    name: '港務辦公室',
    shortName: '55 辦公室',
    role: '最終線索・開啟保險櫃取得港區主閘鑰匙 A',
    dimensions: [5.8, 5.4, 3.2],
    lightingNote: '暖黃檯燈・貨單架與保險櫃冷鐵',
    theme: 'dock',
    connections: [
      { side: 'south', targetRoom: 'room_54_plank', label: '返回跨水跳板' },
      { side: 'north', targetRoom: 'room_56_booth', label: '前往港區控制室', requiresMech: true },
    ],
    mechanism: {
      kind: 'keypad',
      label: '港務保險櫃密碼鎖（0819）',
      activeLabel: '沉重保險櫃門彈開，露出主閘鑰匙 A 與公式簿',
      code: '0819',
      codeHint: '參見跨水跳板水位木樁刻記（0819）。',
    },
    stash: {
      label: '保險櫃內層暗盒',
      containerType: 'locker',
      givesItem: 'dock_key_alpha',
    },
    wallPlaqueText: '七號碼頭港務室・到港 0819',
    clues: [
      {
        id: 'clue_l6_office_manifest',
        roomId: 'room_55_office',
        title: '最終貨單與控制室公式',
        layer: '顯性',
        source: '港務辦公室・保險櫃上層檔案',
        body: '「港區控制室密碼取自列車尾單尾碼 7062，需同時插入主閘鑰匙 A 方可領取大閘最終鑰匙 B。」',
        highlight: '港區控制室密碼：7062',
      },
    ],
  },
  room_56_booth: {
    id: 'room_56_booth',
    levelId: 'L6',
    indexInLevel: 7,
    archetype: 'E',
    name: '港區控制室',
    shortName: '56 控制室',
    role: '終段合流・驗證鑰匙 A 與密碼 7062 領取最終鑰匙 B',
    dimensions: [5.0, 5.0, 3.1],
    lightingNote: '控制台綠琥珀指示燈・寬窗海霧',
    theme: 'dock',
    hasSparks: true,
    connections: [
      { side: 'south', targetRoom: 'room_55_office', label: '返回港務辦公室' },
      { side: 'north', targetRoom: 'room_57_gate', label: '前往港區大閘門', requiresMech: true },
    ],
    mechanism: {
      kind: 'keypad',
      label: '港區控制室主密碼盤（7062）',
      activeLabel: '控制室雙鑰系統核驗通過！可取出放行鑰匙 B 並前往大閘門',
      code: '7062',
      codeHint: '參見 L5 貨單尾碼與港務辦公室公式（7062）。',
      requiresItem: 'dock_key_alpha',
    },
    stash: {
      label: '控制室放行鑰匙匣',
      containerType: 'cabinet',
      givesItem: 'dock_key_beta',
    },
    wallPlaqueText: '港區總控制室・雙重放行核驗',
    clues: [
      {
        id: 'clue_l6_booth_formula',
        roomId: 'room_56_booth',
        title: '雙鑰放行操作單',
        layer: '顯性',
        source: '港區控制室・操作台',
        body: '「輸入密碼 7062 後取出放行鑰匙 B，即可開啟北側港區大閘門完成逃脫；若已集齊六枚隱藏收集品，亦可由此處進入隱藏檔案室。」',
      },
    ],
  },
  room_57_gate: {
    id: 'room_57_gate',
    levelId: 'L6',
    indexInLevel: 8,
    archetype: 'E',
    name: '港區大閘門',
    shortName: '57 大閘門',
    role: '主線最終出口・升起欄杆逃離港區（普通結局）或通往隱藏檔案室',
    dimensions: [6.8, 6.0, 4.4],
    lightingNote: '探照燈劃破黎明前灰藍霧氣',
    theme: 'dock',
    isOutdoor: true,
    hasSearchlight: true,
    connections: [
      { side: 'south', targetRoom: 'room_56_booth', label: '返回港區控制室' },
      {
        side: 'east',
        targetRoom: 'room_99_archive',
        label: '前往隱藏檔案室（需集齊 6 枚收集品）',
      },
    ],
    mechanism: {
      kind: 'lever',
      label: '最終大閘門放行開關（需港區主閘鑰匙 B）',
      activeLabel: '港區大閘門完全滑開，黎明前的自由之路近在眼前！',
      requiresItem: 'dock_key_beta',
    },
    wallPlaqueText: '七號碼頭出口大閘・最終驗證',
    clues: [
      {
        id: 'clue_l6_gate_note',
        roomId: 'room_57_gate',
        title: '閘門旁暗門刻字',
        layer: '隱藏',
        source: '港區大閘門・東側石柱',
        body: '「直接穿過開啟的大閘門將迎來普通結局；若身懷六枚跨區信物，東側石柱後的隱藏檔案室將為你敞開。」',
      },
    ],
  },

  // ---------------------------------------------------------------------------
  // 隱藏關卡 (1 room): room_99_archive
  // ---------------------------------------------------------------------------
  room_99_archive: {
    id: 'room_99_archive',
    levelId: 'HIDDEN',
    indexInLevel: 1,
    archetype: 'K',
    name: '封存隱藏檔案室',
    shortName: '99 檔案室',
    role: '隱藏關卡・六枚收集品歸位至黃銅展台，拼合完整真相觸發真結局',
    isBranch: true,
    dimensions: [7.2, 7.2, 3.8],
    lightingNote: '黑曜石穹頂・六道暖金儀式體積光束',
    theme: 'archive',
    connections: [{ side: 'west', targetRoom: 'room_57_gate', label: '返回港區大閘門' }],
    mechanism: {
      kind: 'archive_console',
      label: '中央真相封存台（將六枚收集品全數歸位後啟動）',
      activeLabel: '六枚信物共振完畢！完整真相已公諸於世——觸發真結局',
    },
    wallPlaqueText: '絕密封存檔案室・1984 真相全卷',
    clues: [
      {
        id: 'clue_hidden_truth',
        roomId: 'room_99_archive',
        title: '1984 全面封鎖真相總卷',
        layer: '敘事',
        source: '隱藏檔案室・中央黃銅案台',
        body: '六枚跨越監獄、下水道、清河舊鎮、警署大樓、貨運專列與七號碼頭的信物在此合而為一，完整還原了七號監區深夜非法封鎖、文件秘運與最終掩埋的全貌。',
        highlight: '將 6 枚收集品全數歸位至展台後，啟動中央台觸發【真結局】',
      },
    ],
  },
};

export const ALL_CAMPAIGN_CLUES: Record<string, CampaignClueDef> = (() => {
  const map: Record<string, CampaignClueDef> = {};
  for (const room of Object.values(CAMPAIGN_ROOMS)) {
    for (const c of room.clues) {
      map[c.id] = c;
    }
  }
  return map;
})();

export function getLevelMeta(levelId: LevelId): CampaignLevelMeta {
  return CAMPAIGN_LEVELS.find((l) => l.id === levelId) || CAMPAIGN_LEVELS[0];
}

export function getRoomLevel(roomId: RoomId): CampaignLevelMeta {
  const room = CAMPAIGN_ROOMS[roomId];
  return getLevelMeta(room.levelId);
}
