import { ALL_CAMPAIGN_CLUES, CAMPAIGN_ITEMS_META, CAMPAIGN_ROOMS, CampaignClueDef } from './campaignData';
import { CLUE_META, ITEM_META } from './catalog';
import { LevelId, RoomId } from './types';

export type InteractablePriority = 1 | 2 | 3 | 4; // 1=main_mechanism, 2=stash_container, 3=pickup, 4=inspect_decor

export interface AmbientPickupDef {
  id: string;
  roomId: RoomId;
  name: string;
  shortName: string;
  description: string;
  shape: 'nail' | 'rag' | 'shard' | 'note' | 'bottle' | 'fuse' | 'seal' | 'tin' | 'button' | 'rope';
  slotOffset: [number, number, number];
}

export interface HiddenNicheDef {
  id: string;
  roomId: RoomId;
  label: string;
  nicheKind: 'brick_alcove' | 'floor_grate' | 'loose_plank' | 'wall_panel' | 'under_crate';
  contentsLabel: string;
  clueId?: string;
  ambientItemId?: string;
  wallSide: 'east' | 'west' | 'south' | 'north';
  offsetAlongWall: number;
  heightY: number;
}

export interface CrossRoomChainEntry {
  itemId: string;
  name: string;
  sourceRoom: RoomId;
  useRoom: RoomId;
  missingHint: string;
}

export interface StateVariantEntry {
  id: string;
  roomId: RoomId;
  objectId: string;
  category:
    | 'door_leaf'
    | 'drawer_cabinet'
    | 'crate_lid'
    | 'pry_wall'
    | 'bed_mat'
    | 'valve_wheel'
    | 'lever_breaker'
    | 'hoist_hatch'
    | 'fence_bars'
    | 'barrel_can'
    | 'collectible_slot'
    | 'archive_console'
    | 'hidden_niche'
    | 'pickup_item';
  states: string[];
  geometryDiff: string;
  stateKey: string;
}

export interface PropCatalogEntry {
  id: string;
  name: string;
  pool: 'common' | LevelId;
  category: 'furniture' | 'container' | 'pipe_duct' | 'wall_prop' | 'debris' | 'theme';
  wearLayers: 3;
}

export interface MaterialCatalogEntry {
  code: string;
  id: string;
  name: string;
  surface: 'stone' | 'wood' | 'water' | 'gravel' | 'metal' | 'fabric' | 'glass';
}

export interface DecalCatalogEntry {
  id: string;
  name: string;
  theme: 'common' | LevelId;
  kind: 'stain' | 'carving' | 'plaque' | 'poster' | 'crack' | 'graffiti';
}

export interface DoorHardwareEntry {
  id: string;
  name: string;
  theme: 'common' | LevelId;
  style: 'barred' | 'heavy_iron' | 'wood_plank' | 'vault' | 'sliding_cargo' | 'watertight';
}

export interface RoomDensityBlueprint {
  roomId: RoomId;
  levelId: LevelId;
  staticTargetCount: number; // 20..35
  interactableTargetCount: number; // 6..10
  inspectTargetCount: number; // 10..18
  hiddenNiches: HiddenNicheDef[]; // 2..4
  ambientPickups: AmbientPickupDef[]; // 3..4
  extraClues: CampaignClueDef[];
  materialCodes: string[]; // 6..12
  doorHardwareId: string;
  themeProps: string[]; // 3..5
  repeatedPropVariants: number; // >= 3
}

// =============================================================================
// 1. Exact Cross-Room Campaign Item Chains (all 22 CAMPAIGN_ITEMS_META paired!)
// =============================================================================
export const CROSS_ROOM_ITEM_CHAINS: CrossRoomChainEntry[] = [
  {
    itemId: 'storage_crowbar',
    name: '儲藏室短撬棍',
    sourceRoom: 'room_06_storage',
    useRoom: 'room_06_storage',
    missingHint: '請先打開監區儲藏室的儲物鐵櫃，取出儲藏室短撬棍撬開暗格木箱。',
  },
  {
    itemId: 'sewer_wrench',
    name: '重型管鉗',
    sourceRoom: 'room_10_well',
    useRoom: 'room_11_junction',
    missingHint: '管線交匯處的主閥鏽死，請返回「集水井」工具箱取用重型管鉗。',
  },
  {
    itemId: 'pump_fuse',
    name: '陶瓷保險絲',
    sourceRoom: 'room_11_junction',
    useRoom: 'room_12_pump',
    missingHint: '積水泵房缺保險絲，請先至「管線交匯處」暗盒取得陶瓷保險絲。',
  },
  {
    itemId: 'masonry_chisel',
    name: '扁口磚鑿',
    sourceRoom: 'room_13_culvert',
    useRoom: 'room_14_blocked',
    missingHint: '堵塞磚牆無法徒手鑿開，請回「分叉暗渠」工具箱取出扁口磚鑿。',
  },
  {
    itemId: 'valve_handle',
    name: '備用閥門手輪',
    sourceRoom: 'room_16_service',
    useRoom: 'room_17_outgate',
    missingHint: '下水道閘門室缺少閥輪，請先解開「維修廊道」（0618）並取用備用閥門手輪。',
  },
  {
    itemId: 'shutter_crank',
    name: '捲門搖柄',
    sourceRoom: 'room_20_street',
    useRoom: 'room_21_grocery',
    missingHint: '雜貨店鐵捲門卡死，請返回「霧夜舊街」路邊工具箱取得捲門搖柄。',
  },
  {
    itemId: 'alley_hook',
    name: '鑄鐵井蓋鉤',
    sourceRoom: 'room_21_grocery',
    useRoom: 'room_22_alley',
    missingHint: '窄暗後巷鐵格柵過重，請至「老式雜貨店」櫃後鐵箱取用鑄鐵井蓋鉤。',
  },
  {
    itemId: 'kitchen_boltkey',
    name: '鎮公所側門鑰匙',
    sourceRoom: 'room_24_kitchen',
    useRoom: 'room_25_townhall',
    missingHint: '舊鎮公所側門上鎖，請檢查「店鋪後廚」儲物暗櫃取得鎮公所側門鑰匙。',
  },
  {
    itemId: 'switch_lever_bar',
    name: '轉轍器拉桿',
    sourceRoom: 'room_27_flat',
    useRoom: 'room_28_station',
    missingHint: '舊車站門廳閘門缺拉桿，請前往「二樓舊公寓」取回轉轍器拉桿。',
  },
  {
    itemId: 'precinct_card',
    name: '警署大廳門禁卡',
    sourceRoom: 'room_30_lobby',
    useRoom: 'room_30_lobby',
    missingHint: '警署大廳內門需刷門禁卡，請搜查「警署一樓大廳」報案台抽屜取得。',
  },
  {
    itemId: 'archive_key',
    name: '檔案庫銅鑰',
    sourceRoom: 'room_32_evidence',
    useRoom: 'room_32_evidence',
    missingHint: '通往檔案庫鐵門需檔案庫銅鑰，請解開「封存證物室」（0409）後取出。',
  },
  {
    itemId: 'cell_bypass_key',
    name: '配電間維護鑰匙',
    sourceRoom: 'room_34_cells',
    useRoom: 'room_34_cells',
    missingHint: '前往配電間需要維護鑰匙，請檢查「警署拘留區」櫃位取得。',
  },
  {
    itemId: 'rooftop_pass',
    name: '頂層通關密鑰',
    sourceRoom: 'room_35_utility',
    useRoom: 'room_37_rooftop',
    missingHint: '天台門廳出口鎖閉，請先於「大樓配電間」取得頂層通關密鑰。',
  },
  {
    itemId: 'cargo_knife',
    name: '貨運割繩刀',
    sourceRoom: 'room_40_carA',
    useRoom: 'room_41_carB',
    missingHint: '麻袋繩結過粗，請回「A 號貨運車廂」木質貨箱中取用貨運割繩刀。',
  },
  {
    itemId: 'coupling_hook',
    name: '車廂掛鉤銷',
    sourceRoom: 'room_41_carB',
    useRoom: 'room_42_gangway',
    missingHint: '翻板鎖定孔缺掛鉤銷，請在「B 號補給車廂」割開麻袋取得車廂掛鉤銷。',
  },
  {
    itemId: 'crew_valve_key',
    name: '機務室氣閥鑰',
    sourceRoom: 'room_43_crew',
    useRoom: 'room_44_reefer',
    missingHint: '低溫氣壓櫃需機務室氣閥鑰，請檢查「列車機務室」駕駛台抽屜。',
  },
  {
    itemId: 'tail_bolt_wrench',
    name: '車尾雙栓扳手',
    sourceRoom: 'room_45_yard',
    useRoom: 'room_46_tail',
    missingHint: '車尾雙聯插銷鏽死，請至「夜間調車場」道岔鐵皮工具箱取得車尾雙栓扳手。',
  },
  {
    itemId: 'seal_cutter',
    name: '貨櫃斷鉗',
    sourceRoom: 'room_50_warehouse1',
    useRoom: 'room_51_containers',
    missingHint: '貨櫃鋼絲封條堅硬，請回「一號碼頭倉庫」棧板旁檢驗箱取得貨櫃斷鉗。',
  },
  {
    itemId: 'winch_crank',
    name: '絞盤手搖桿',
    sourceRoom: 'room_51_containers',
    useRoom: 'room_53_dock',
    missingHint: '碼頭絞盤缺手搖桿，請先以斷鉗開啟「貨櫃迷陣場」C-07 貨櫃取得。',
  },
  {
    itemId: 'mooring_rope',
    name: '粗纜繩索',
    sourceRoom: 'room_53_dock',
    useRoom: 'room_54_plank',
    missingHint: '跨水跳板搖晃危險，請至「碼頭裝卸區」繫船樁旁取粗纜繩索固定。',
  },
  {
    itemId: 'dock_key_alpha',
    name: '港區主閘鑰匙 A',
    sourceRoom: 'room_55_office',
    useRoom: 'room_56_booth',
    missingHint: '控制室雙鑰核驗缺主閘鑰匙 A，請解開「港務辦公室」0819 保險櫃取得。',
  },
  {
    itemId: 'dock_key_beta',
    name: '港區主閘鑰匙 B',
    sourceRoom: 'room_56_booth',
    useRoom: 'room_57_gate',
    missingHint: '最終大閘放行缺主閘鑰匙 B，請於「港區控制室」完成 7062 核驗後領取。',
  },
];

// =============================================================================
// 2. Extra Clues per Room across all 47 exact RoomIds (4 layers balanced)
// =============================================================================
const ROOM_EXTRA_CLUE_BANK: Record<
  RoomId,
  Array<{ title: string; layer: '顯性' | '環境' | '隱藏' | '敘事'; source: string; body: string; highlight?: string }>
> = {
  // L1 (6)
  room_01_cell: [
    {
      title: '床腳刮痕日誌',
      layer: '敘事',
      source: '單人牢房・鐵床底框內側',
      body: '「第七日夜，鐵水箱後方總傳來細微回音；舊草蓆底下釘子早已鬆動，掀開床板可見前人暗格。」',
      highlight: '提示：先捲起草蓆再撬起床板，並檢查西牆水箱蓋。',
    },
    {
      title: '磚縫刮灰暗記',
      layer: '隱藏',
      source: '單人牢房・南牆磚縫暗格',
      body: '磚縫刻著「遞食口外掛物」與三道短劃，暗示取得鐵鉤後可自遞食口伸手撥開門外鎖閂。',
    },
  ],
  room_02_corridor: [
    {
      title: '巡更銅牌撞痕',
      layer: '環境',
      source: '走廊・梯間 B-04 門框',
      body: '走廊北段與東側儲藏室門前地磚磨損最深，地溝鐵格板邊緣有新近撬痕。',
    },
    {
      title: '儲藏室門縫低語紙條',
      layer: '隱藏',
      source: '走廊・梯間南段踢腳線暗縫',
      body: '「東側備品門通往監區儲藏室，裡頭封存著第一枚隱藏收集品——停擺的獄警懷錶。」',
    },
  ],
  room_03_guard: [
    {
      title: '值班桌底暗貼便籤',
      layer: '隱藏',
      source: '警衛值班室・木桌下沿夾層',
      body: '「鑰匙櫃四位數密碼由牆面符號與檔案筆錄推導，桌下暗格藏著開啟放風場後門的鑰匙卡。」',
      highlight: '提示：留意桌下暗格與檔案抽屜。',
    },
    {
      title: '茶漬監控交班簿',
      layer: '敘事',
      source: '警衛值班室・監控台側邊檔案夾',
      body: '「一九八四年秋，七號監區突發封鎖，重要檔案全數移往地下排水網方向。」',
    },
  ],
  room_04_yard: [
    {
      title: '高壓警示牌塗改痕跡',
      layer: '環境',
      source: '放風場・電網鐵柱基座',
      body: '警示牌背面被紅漆劃出箭頭，指向靠牆斷電箱；切斷高壓後再剪開鐵絲網或排水溝最為安全。',
      highlight: '提示：先拉下斷電箱閘刀，再剪開鐵絲網或排水溝。',
    },
    {
      title: '排水溝碎布條記號',
      layer: '隱藏',
      source: '放風場・角落鑄鐵地溝內',
      body: '溝內遺留一條舊警衛袖章，邊緣沾滿青苔，證實外牆之外即為大門警衛亭與下水道入口。',
    },
  ],
  room_05_gate: [
    {
      title: '警衛亭值班檯刻字',
      layer: '環境',
      source: '大門警衛亭・玻璃窗框下沿',
      body: '窗框刻著「先插雙鑰，再入黃銅密碼盤四碼」，一旁另標註可通往第二關集水井的檢修井口。',
      highlight: '核對登記簿四位數密碼（3405）並插入大門鑰匙與萬用鑰匙。',
    },
    {
      title: '封存轉移命令殘頁',
      layer: '敘事',
      source: '大門警衛亭・鐵櫃底層暗格',
      body: '「午夜後封閉全區，除集水井外其餘出入口一律加鎖。六枚信物分散於各章支線區域。」',
    },
  ],
  room_06_storage: [
    {
      title: '貨架底層鏽釘排列',
      layer: '環境',
      source: '監區儲藏室・北側鐵架立柱',
      body: '生鏽貨架底層有拖曳刮痕，取得儲藏室短撬棍後即可撬開木箱暗格取出獄警懷錶。',
      highlight: '儲藏室內藏有第一枚隱藏收集品。',
    },
    {
      title: '庫房點交清單殘片',
      layer: '顯性',
      source: '監區儲藏室・入口門後掛板',
      body: '清單載明：「儲藏室短撬棍一把、備用鐵鏈一組、封存懷錶一只（待移交七號碼頭）」。',
    },
  ],

  // L2 下水道 (8)
  room_10_well: [
    {
      title: '井壁潮濕水位刻線',
      layer: '環境',
      source: '集水井・弧形磚壁',
      body: '磚壁刻著三道水位線，井底工具箱中留有重型管鉗，是開啟前方交匯處主閥的關鍵工具。',
    },
    {
      title: '維修工鉛筆便條',
      layer: '隱藏',
      source: '集水井・鐵梯後方磚縫',
      body: '「重型管鉗已放回井底鐵箱，進入管線交匯處前務必隨身帶走。」',
    },
  ],
  room_11_junction: [
    {
      title: '分流閥門壓力刻度',
      layer: '環境',
      source: '管線交匯處・雙管壓力盤',
      body: '鏽死的主控水閥需以重型管鉗施力轉動，一旁檢修盒內收著積水泵房所需的陶瓷保險絲。',
      highlight: '需使用「重型管鉗」轉開交匯處主閥。',
    },
    {
      title: '泛潮工程日誌殘頁',
      layer: '敘事',
      source: '管線交匯處・吊架夾縫',
      body: '「一九八四年六月十八日封鎖當晚，管網流量異常上升，東段暗渠出現磚牆封堵。」',
    },
  ],
  room_12_pump: [
    {
      title: '排污泵絕緣測試卡',
      layer: '顯性',
      source: '積水泵房・配電箱內門',
      body: '卡片標記：「抽水主泵需裝入陶瓷保險絲（取自管線交匯處），通電抽乾後即可下行暗渠」。',
      highlight: '需使用「陶瓷保險絲」啟動排污泵。',
    },
    {
      title: '泵座下方油漬便籤',
      layer: '隱藏',
      source: '積水泵房・機座暗格',
      body: '「抽水啟動後水聲低沉許多，前方分叉暗渠留有鑿牆工具，切記檢查。」',
    },
  ],
  room_13_culvert: [
    {
      title: '暗渠分叉粉筆標記',
      layer: '環境',
      source: '分叉暗渠・磚拱交界處',
      body: '粉筆箭頭指向工具箱中的扁口磚鑿，並寫著「北段磚牆灰漿鬆軟，可鑿出缺口」。',
    },
    {
      title: '失蹤工頭遺言紙片',
      layer: '敘事',
      source: '分叉暗渠・石階側縫',
      body: '「地下過道深處藏有一塊鑄銅管網編號牌，是我們留給後來者的實物證據。」',
    },
  ],
  room_14_blocked: [
    {
      title: '鬆動灰漿敲擊記號',
      layer: '環境',
      source: '堵塞磚牆段・中央紅磚牆',
      body: '磚縫間有明顯空鼓聲與鑿痕，使用「扁口磚鑿」撬鑿開孔即可打通往地下過道與維修廊道。',
      highlight: '需使用「扁口磚鑿」破開堵塞磚牆。',
    },
    {
      title: '封牆工人刻寫數字',
      layer: '隱藏',
      source: '堵塞磚牆段・牆腳碎磚下',
      body: '碎磚背刻著「0618—維修廊道密碼」，正是六月十八日全面封鎖的日期。',
      highlight: '維修廊道密碼佐證：0618。',
    },
  ],
  room_15_passage: [
    {
      title: '過道拱頂青苔刻紋',
      layer: '環境',
      source: '地下過道・西壁石砌牆',
      body: '潮濕石縫中嵌入了一枚泛著暗金光澤的「鑄銅管網編號牌」，為第二枚隱藏收集品。',
      highlight: '地下過道藏有第二枚隱藏收集品。',
    },
    {
      title: '密運清點殘頁',
      layer: '敘事',
      source: '地下過道・排水槽暗格',
      body: '「第二箱監區檔冊由此過道搬出，轉入清河舊鎮老街與郵局暫存。」',
    },
  ],
  room_16_service: [
    {
      title: '檢修日誌日期印章',
      layer: '環境',
      source: '維修廊道・牆面配電記錄板',
      body: '檢修板反覆蓋印「0618」日期章，輸入密碼盤解鎖後可自櫃中取得備用閥門手輪。',
      highlight: '維修廊道密碼：0618。',
    },
    {
      title: '閥門手輪調用單',
      layer: '隱藏',
      source: '維修廊道・鐵櫃底層暗縫',
      body: '「下水道閘門室主閥手輪斷裂，務必攜帶本室備用閥門手輪前往開啟。」',
    },
  ],
  room_17_outgate: [
    {
      title: '閘門軸心六角磨痕',
      layer: '環境',
      source: '下水道閘門室・北側排污大閘',
      body: '閥桿頂端空缺手輪，裝上「備用閥門手輪」旋開閘門即可爬出下水道進入 L3 廢棄小鎮。',
      highlight: '需使用「備用閥門手輪」開啟 L2 出口閘門。',
    },
    {
      title: '舊鎮街口封鎖通告',
      layer: '敘事',
      source: '下水道閘門室・鐵梯旁暗盒',
      body: '「上方出口直通清河舊鎮霧夜舊街，全鎮商鋪於當夜緊急拉下鐵捲門撤離。」',
    },
  ],

  // L3 廢棄小鎮 (9)
  room_20_street: [
    {
      title: '霧夜路燈編號牌',
      layer: '環境',
      source: '霧夜舊街・生鏽街燈柱',
      body: '路燈底座旁的工具箱收著「捲門搖柄」，可用來搖起老式雜貨店緊閉的鐵捲門。',
    },
    {
      title: '撤離公告殘貼',
      layer: '敘事',
      source: '霧夜舊街・電線桿公告板',
      body: '「全鎮居民限時撤離，郵局儲藏室與鎮公所由警署派員接管封存。」',
    },
  ],
  room_21_grocery: [
    {
      title: '捲門齒條滑油痕',
      layer: '環境',
      source: '老式雜貨店・北側鐵捲門軌',
      body: '將「捲門搖柄」插入側壁齒槽即可捲起鐵門，櫃後鐵箱內另藏有鑄鐵井蓋鉤。',
      highlight: '需使用「捲門搖柄」開啟雜貨店捲門。',
    },
    {
      title: '雜貨帳本末頁夾條',
      layer: '隱藏',
      source: '老式雜貨店・木質櫃檯抽屜縫',
      body: '「後巷井蓋沉重無比，沒有鑄鐵井蓋鉤根本掀不動。」',
    },
  ],
  room_22_alley: [
    {
      title: '後巷石板鐵環刮痕',
      layer: '環境',
      source: '窄暗後巷・地溝鐵格柵',
      body: '生鏽格柵設有專用勾孔，使用「鑄鐵井蓋鉤」即可拉開通往廢棄藥房的暗巷通道。',
      highlight: '需使用「鑄鐵井蓋鉤」拉開後巷鐵格柵。',
    },
    {
      title: '藥房處方編號碎紙',
      layer: '隱藏',
      source: '窄暗後巷・磚牆排水管夾層',
      body: '殘紙上留有清晰藥房批號「3815」，似與前方廢棄藥房的密碼櫃相符。',
      highlight: '廢棄藥房密碼佐證：3815。',
    },
  ],
  room_23_pharmacy: [
    {
      title: '藥瓶架標號排列',
      layer: '環境',
      source: '廢棄藥房・玻璃藥品陳列架',
      body: '四只紅蓋藥瓶依序標註 3、8、1、5，正好對應藥房密碼鎖的四位組合。',
      highlight: '廢棄藥房密碼：3815。',
    },
    {
      title: '急診夜間值班紀錄',
      layer: '敘事',
      source: '廢棄藥房・配藥桌下暗盒',
      body: '「鎮公所側門鑰匙最後一次出現是在店鋪後廚，廚師撤離時匆忙塞進儲物櫃。」',
    },
  ],
  room_24_kitchen: [
    {
      title: '灶台煙灰掛鉤印',
      layer: '環境',
      source: '店鋪後廚・磚砌灶台側面',
      body: '儲物櫃內的掛鉤還掛著「鎮公所側門鑰匙」，帶上它便可推開舊鎮公所厚重側門。',
    },
    {
      title: '油紙包裹備忘條',
      layer: '隱藏',
      source: '店鋪後廚・碗櫥底板夾層',
      body: '「郵局儲藏室藏著鎮上最後一枚褪色郵局銅印，經過鎮公所時務必拐進去查探。」',
    },
  ],
  room_25_townhall: [
    {
      title: '鎮公所公告欄編號',
      layer: '環境',
      source: '舊鎮公所・木框布告欄',
      body: '使用「鎮公所側門鑰匙」解開廳內鎖栓，東側可通郵局儲藏室，北側通往二樓舊公寓。',
      highlight: '需使用「鎮公所側門鑰匙」啟動公所機關。',
    },
    {
      title: '鎮長撤離會議紀要',
      layer: '敘事',
      source: '舊鎮公所・會議桌抽屜暗格',
      body: '「一九八四年封鎖年份 1984 同時作為舊車站門廳緊急放行碼，離鎮前務必備齊轉轍拉桿。」',
      highlight: '舊車站密碼提示：1984。',
    },
  ],
  room_26_poststorage: [
    {
      title: '郵袋火漆印記堆疊',
      layer: '環境',
      source: '郵局儲藏室・中央郵包貨架',
      body: '解開儲藏室吊掛機關即可露出第三枚隱藏收集品「褪色郵局銅印」。',
      highlight: '郵局儲藏室藏有第三枚隱藏收集品。',
    },
    {
      title: '郵務長封存簽條',
      layer: '敘事',
      source: '郵局儲藏室・鐵皮檔案箱內',
      body: '「這枚銅印蓋過一九八四年全部加急密件，請務必連同其餘信物帶至七號碼頭。」',
    },
  ],
  room_27_flat: [
    {
      title: '舊公寓窗台鐵軌圖',
      layer: '環境',
      source: '二樓舊公寓・北側木窗台',
      body: '窗邊木箱內收著「轉轍器拉桿」，從窗外可望見舊車站門廳與警署大樓輪廓。',
    },
    {
      title: '站務員租屋日記',
      layer: '隱藏',
      source: '二樓舊公寓・衣櫃頂層暗盒',
      body: '「車站大廳密碼設為封鎖年份 1984，插上轉轍器拉桿就能放行前往清河警署。」',
      highlight: '舊車站密碼佐證：1984。',
    },
  ],
  room_28_station: [
    {
      title: '站台時刻表年份牌',
      layer: '環境',
      source: '舊車站門廳・候車大鐘下方',
      body: '停擺大鐘下方的年份牌刻著「1984」，輸入四位密碼並備妥轉轍器拉桿即可通往 L4 警署大樓。',
      highlight: '舊車站密碼：1984，並需「轉轍器拉桿」。',
    },
    {
      title: '警署交接電報抄件',
      layer: '顯性',
      source: '舊車站門廳・售票口金屬槽',
      body: '「車站外即是警署一樓大廳，大廳報案台留有內部門禁感應卡。」',
    },
  ],

  // L4 警署大樓 (8)
  room_30_lobby: [
    {
      title: '大廳門禁感應指示牌',
      layer: '環境',
      source: '警署一樓大廳・報案台側柱',
      body: '報案台後方的登記抽屜藏有「警署大廳門禁卡」，取卡後即可開啟前往值班室的通道。',
    },
    {
      title: '警署夜間值勤守則',
      layer: '敘事',
      source: '警署一樓大廳・石柱暗槽',
      body: '「封存證物室密碼按案件建檔月日 0409 編定，任何調閱均須登錄檔案庫。」',
      highlight: '封存證物室密碼提示：0409。',
    },
  ],
  room_31_duty: [
    {
      title: '執勤白板路線圈記',
      layer: '環境',
      source: '警署值班室・牆面磁力白板',
      body: '白板紅筆圈出「04/09 證物入庫」，操作值班室開關後即可開啟北側封存證物室。',
      highlight: '證物室密碼佐證：0409。',
    },
    {
      title: '值班警員對講紀錄',
      layer: '隱藏',
      source: '警署值班室・桌底檔案夾層',
      body: '「封存警務銅徽被移至高處檔案夾層，進入配電間後別忘了留意通往夾層的鐵梯。」',
    },
  ],
  room_32_evidence: [
    {
      title: '證物架入庫日期籤',
      layer: '環境',
      source: '封存證物室・A-04 證物櫃',
      body: '四張封條依序印著「0409」，解開密碼鎖即可自內層取得通往警署檔案庫的銅鑰。',
      highlight: '封存證物室密碼：0409。',
    },
    {
      title: '證物轉運批示單',
      layer: '隱藏',
      source: '封存證物室・鐵門旁暗格',
      body: '「取得檔案庫銅鑰後可北上警署檔案庫，並循線追查拘留區與配電間。」',
    },
  ],
  room_33_archive: [
    {
      title: '檔案架滑輪刮痕方向',
      layer: '環境',
      source: '警署檔案庫・中央滑軌鐵櫃',
      body: '推開檔案庫主機關可打通往警署拘留區之路，高處通風口隱約通向檔案夾層。',
    },
    {
      title: '一九八四案卷索引頁',
      layer: '敘事',
      source: '警署檔案庫・1984 案卷夾',
      body: '「七號監區夜間停電案原卷已裝上北站 09 號貨運專列，經由天台連通道直抵月台。」',
    },
  ],
  room_34_cells: [
    {
      title: '拘留柵欄編號刮痕',
      layer: '環境',
      source: '警署拘留區・值勤鐵櫃側面',
      body: '拘留區儲物櫃中收有「配電間維護鑰匙」，取得後即可開啟北側大樓配電間大門。',
    },
    {
      title: '拘留室牆角碎紙條',
      layer: '隱藏',
      source: '警署拘留區・長凳底座縫隙',
      body: '「配電間同時連通檔案夾層（藏有第四枚收集品）與頂層天台門廳。」',
    },
  ],
  room_35_utility: [
    {
      title: '主配電盤迴路標籤',
      layer: '環境',
      source: '大樓配電間・高壓配電櫃門',
      body: '扳動配電間總開關恢復天台與夾層供電，別忘了在工具箱取得「頂層通關密鑰」。',
    },
    {
      title: '夾層檢修通道圖',
      layer: '隱藏',
      source: '大樓配電間・電纜溝暗格',
      body: '「東側短梯直達檔案夾層，那裡藏著第四枚隱藏收集品——封存警務銅徽。」',
    },
  ],
  room_36_mezzanine: [
    {
      title: '夾層鋼架編號銘牌',
      layer: '環境',
      source: '檔案夾層・吊架橫樑',
      body: '啟動夾層升降吊架即可降下密匣，收錄第四枚隱藏收集品「封存警務銅徽」。',
      highlight: '檔案夾層藏有第四枚隱藏收集品。',
    },
    {
      title: '老督察留存手札',
      layer: '敘事',
      source: '檔案夾層・鐵皮舊公事包',
      body: '「我把警徽封進這層夾板，望後來者能登上 09 號貨運專列追回剩餘兩枚信物。」',
    },
  ],
  room_37_rooftop: [
    {
      title: '天台閘門密鑰插孔',
      layer: '環境',
      source: '頂層天台門廳・北側重鐵門',
      body: '使用「頂層通關密鑰」解除門廳防盜閘，即可自鐵道天橋躍上 L5 貨運專列 A 號車廂。',
      highlight: '需使用「頂層通關密鑰」開啟 L4 出口。',
    },
    {
      title: '北站夜間發車時刻牌',
      layer: '顯性',
      source: '頂層天台門廳・防風玻璃框',
      body: '「09 號夜班專列於凌晨三時停靠北站側線，A 號貨廂未鎖，可由此登車。」',
    },
  ],

  // L5 貨運列車 (7)
  room_40_carA: [
    {
      title: '車廂側板粉筆貨號',
      layer: '環境',
      source: 'A 號貨運車廂・波紋鋼板內壁',
      body: '白粉筆寫著「拆箱用貨運割繩刀置於木質貨箱，進入 B 廂前請先取用」。',
    },
    {
      title: '貨運保險單殘頁',
      layer: '隱藏',
      source: 'A 號貨運車廂・木箱夾縫',
      body: '「本列車運送七號監區雜項物資，冷廂內則壓封一九八四絕密底冊。」',
    },
  ],
  room_41_carB: [
    {
      title: '麻袋鉛封刀痕',
      layer: '環境',
      source: 'B 號補給車廂・油桶旁捆綁麻袋',
      body: '粗麻繩打著雙死結，必須以 A 廂取得的「貨運割繩刀」切斷，方可拿到裡面的車廂掛鉤銷。',
      highlight: '需使用「貨運割繩刀」割開麻袋。',
    },
    {
      title: '油料配給登記卡',
      layer: '敘事',
      source: 'B 號補給車廂・壁掛鐵夾',
      body: '「專列終點直達七號碼頭一號倉庫，各節車廂皆裝有氣壓插銷防範外人穿越。」',
    },
  ],
  room_42_gangway: [
    {
      title: '翻板鎖孔磨痕',
      layer: '環境',
      source: '車廂連接台・跨接鋼板鉸鏈',
      body: '翻板下放後必須插入「車廂掛鉤銷」方能承重通過，安全跨入前方機務室。',
      highlight: '需使用「車廂掛鉤銷」鎖定翻板。',
    },
    {
      title: '風蝕檢車章貼紙',
      layer: '隱藏',
      source: '車廂連接台・護欄立柱底槽',
      body: '「前方機務室氣壓主閥同時控制冷藏貨廂與夜間調車場側梯。」',
    },
  ],
  room_43_crew: [
    {
      title: '制動壓力錶紅線',
      layer: '環境',
      source: '列車機務室・主駕駛儀表盤',
      body: '扳動主制動氣壓釋放閥桿可同步解鎖北側冷藏貨廂與東側夜間調車場鐵梯。',
    },
    {
      title: '駕駛台抽屜夾層紙',
      layer: '隱藏',
      source: '列車機務室・儀表台下方抽屜',
      body: '「機務室氣閥鑰放在本抽屜內，開啟低溫冷藏貨廂內櫃務必使用。」',
    },
  ],
  room_44_reefer: [
    {
      title: '冷排霜層掛牌',
      layer: '環境',
      source: '冷藏貨廂・霜結鐵排管',
      body: '插入「機務室氣閥鑰」解除低溫氣壓櫃鎖，即可取出第五枚隱藏收集品「貨運鉛封編號牌」。',
      highlight: '冷藏貨廂藏有第五枚隱藏收集品。',
    },
    {
      title: '封存清單副頁',
      layer: '隱藏',
      source: '冷藏貨廂・底板排水溝蓋下',
      body: '「尾單核對尾碼 7062 已抄錄於車尾平台鐵盒，交港區控制室驗核。」',
      highlight: '碼頭控制室密碼預告：7062。',
    },
  ],
  room_45_yard: [
    {
      title: '道岔指示燈號對照',
      layer: '環境',
      source: '夜間調車場・轉轍器底座',
      body: '扳動鐵路道岔轉轍扳手可打通車尾平台動線，鐵皮工具箱內備有車尾雙栓扳手。',
    },
    {
      title: '調車員交接字條',
      layer: '隱藏',
      source: '夜間調車場・信號柱金屬盒',
      body: '「車尾雙插銷鏽得很死，沒帶道岔工具箱裡的車尾雙栓扳手根本轉不動。」',
    },
  ],
  room_46_tail: [
    {
      title: '尾門雙聯插銷刻紋',
      layer: '環境',
      source: '車尾煞車平台・北側防護鐵門',
      body: '以「車尾雙栓扳手」旋開雙聯插銷即可躍下進入 L6 七號碼頭一號倉庫。',
      highlight: '需使用「車尾雙栓扳手」開啟 L5 出口。',
    },
    {
      title: '七號碼頭入港憑條',
      layer: '敘事',
      source: '車尾煞車平台・尾燈下方暗格',
      body: '「卸貨口為一號碼頭倉庫，所有封條貨物均需以貨櫃斷鉗驗封。」',
    },
  ],

  // L6 碼頭倉庫 (8)
  room_50_warehouse1: [
    {
      title: '棧板驗貨粉筆號',
      layer: '環境',
      source: '一號碼頭倉庫・木棧板側面',
      body: '粉筆箭頭指向檢驗箱內的「貨櫃斷鉗」，標註用於剪斷北側貨櫃場 C-07 鋼絲封條。',
    },
    {
      title: '港務倉管交班單',
      layer: '隱藏',
      source: '一號碼頭倉庫・鐵捲門導軌縫',
      body: '「C 區貨櫃迷陣東側設有鐵梯可攀上吊具夾層，那裡藏著最後一件隱藏收集品。」',
    },
  ],
  room_51_containers: [
    {
      title: 'C-07 封條鋼絲剪痕',
      layer: '環境',
      source: '貨櫃迷陣場・C-07 藍色貨櫃門鎖',
      body: '以「貨櫃斷鉗」剪斷鋼絲封條，櫃內收著啟動碼頭裝卸區絞盤的「絞盤手搖桿」。',
      highlight: '需使用「貨櫃斷鉗」剪開封條。',
    },
    {
      title: '龍門吊機檢修梯牌',
      layer: '顯性',
      source: '貨櫃迷陣場・東側鋼梯立柱',
      body: '「登梯即達吊具夾層（支線），操作吊桿釋放鎖可回收第六枚高空封存證物。」',
    },
  ],
  room_52_hatch: [
    {
      title: '鋼索滑輪配重刻度',
      layer: '環境',
      source: '吊具夾層・起重機吊桿基座',
      body: '釋放吊桿插銷即可降下懸吊暗匣，取出第六枚隱藏收集品「港務黃銅指北針」。',
      highlight: '吊具夾層藏有第六枚隱藏收集品。',
    },
    {
      title: '港務長私密筆記',
      layer: '隱藏',
      source: '吊具夾層・配電箱內層夾袋',
      body: '「若已收齊六件跨章信物，請務必於港區大閘門東側石柱開啟封存檔案室暗門。」',
    },
  ],
  room_53_dock: [
    {
      title: '絞盤鐵鍊張力刻痕',
      layer: '環境',
      source: '碼頭裝卸區・鐵鍊滑軌底座',
      body: '插上「絞盤手搖桿」可吊開跳板入口障礙，並記得在繫船樁旁取走粗纜繩索。',
      highlight: '需使用「絞盤手搖桿」清除通道障礙。',
    },
    {
      title: '潮汐表油印紙',
      layer: '敘事',
      source: '碼頭裝卸區・繫船樁鐵盒',
      body: '「今夜 08/19 滿潮已退，跨水舊跳板木栓鬆脫，務必以粗纜拉緊。」',
    },
  ],
  room_54_plank: [
    {
      title: '固定樁纏纜刮痕',
      layer: '環境',
      source: '跨水舊跳板・北端繫纜木樁',
      body: '綁緊「粗纜繩索」即可穩固跳板通往港務辦公室，水尺標記著到港日 0819。',
      highlight: '需使用「粗纜繩索」固定跳板。',
    },
    {
      title: '浮木夾縫到港票根',
      layer: '隱藏',
      source: '跨水舊跳板・橋板縫隙',
      body: '浸濕的船票寫著「到港日 0819」，對應港務辦公室保險櫃四位密碼。',
      highlight: '保險櫃密碼佐證：0819。',
    },
  ],
  room_55_office: [
    {
      title: '港務月曆紅圈標記',
      layer: '環境',
      source: '港務辦公室・書桌玻璃墊下',
      body: '八月十九日被紅筆重重圈起，旁註「保險櫃核驗碼 0819，內存主閘鑰匙 A」。',
      highlight: '保險櫃密碼：0819。',
    },
    {
      title: '雙鑰系統交接備忘',
      layer: '隱藏',
      source: '港務辦公室・文件櫃底層暗格',
      body: '「取得港區主閘鑰匙 A 後，至北側港區控制室搭配尾碼 7062 領取鑰匙 B。」',
    },
  ],
  room_56_booth: [
    {
      title: '雙鑰指示燈對照表',
      layer: '環境',
      source: '港區控制室・操縱盤金屬銘牌',
      body: '左側插孔標示「鑰匙 A」，右側密碼盤標示「尾單碼 7062」，核驗通過即開鑰匙 B 匣。',
      highlight: '需「港區主閘鑰匙 A」＋密碼 7062。',
    },
    {
      title: '海港封鎖解除草案',
      layer: '敘事',
      source: '港區控制室・抽屜夾層',
      body: '「若有人能集齊六件信物並抵達大閘門，代表真相已無法再被港霧掩埋。」',
    },
  ],
  room_57_gate: [
    {
      title: '大閘放行開關銘牌',
      layer: '環境',
      source: '港區大閘門・控制柱鐵盒',
      body: '插入「港區主閘鑰匙 B」啟動放行開關即可迎來普通結局；東側暗門需集齊 6 枚收集品開啟。',
      highlight: '需使用「港區主閘鑰匙 B」升起最終大閘門。',
    },
    {
      title: '六信物凹槽石刻',
      layer: '敘事',
      source: '港區大閘門・東側門柱內壁',
      body: '石柱陰刻六種器物剪影：懷錶、編號牌、銅印、銅徽、鉛封與指北針，指引隱藏檔案室入口。',
    },
  ],

  // HIDDEN (1)
  room_99_archive: [
    {
      title: '六角展台方位銘文',
      layer: '環境',
      source: '封存隱藏檔案室・環形黃銅基座',
      body: '六座黃銅展台依章節一至六順時針排列，將對應信物全數歸位後即可啟動中央真相封存台。',
      highlight: '將 6 枚收集品歸位至六座展台，再啟動中央封存台。',
    },
    {
      title: '一九八四封鎖核心密函',
      layer: '隱藏',
      source: '封存隱藏檔案室・黑曜石牆暗匣',
      body: '密函蓋有六處機關聯署印章，揭露當夜監區停電與舊鎮撤離實為掩蓋機密移轉的聯合行動。',
    },
  ],
};

export const V7_EXTRA_CLUES_BY_ROOM: Record<RoomId, CampaignClueDef[]> = (() => {
  const result = {} as Record<RoomId, CampaignClueDef[]>;
  for (const roomId of Object.keys(CAMPAIGN_ROOMS) as RoomId[]) {
    const raw = ROOM_EXTRA_CLUE_BANK[roomId] || [];
    result[roomId] = raw.map((entry, idx) => ({
      id: `clue_v7_${roomId}_${idx + 1}`,
      roomId,
      title: entry.title,
      layer: entry.layer,
      source: entry.source,
      body: entry.body,
      highlight: entry.highlight,
    }));
  }
  return result;
})();

export const ALL_V7_CLUES: Record<string, CampaignClueDef> = (() => {
  const merged: Record<string, CampaignClueDef> = { ...ALL_CAMPAIGN_CLUES };
  for (const clues of Object.values(V7_EXTRA_CLUES_BY_ROOM)) {
    for (const c of clues) {
      merged[c.id] = c;
    }
  }
  return merged;
})();

export function getRoomAllClues(roomId: RoomId): CampaignClueDef[] {
  const base = CAMPAIGN_ROOMS[roomId]?.clues || [];
  const extra = V7_EXTRA_CLUES_BY_ROOM[roomId] || [];
  return [...base, ...extra];
}

// =============================================================================
// 3. Ambient / Decorative Pickups (3-4 per room -> 168+ ambient + 44 main = 212 total items)
// =============================================================================
const AMBIENT_POOL_BY_THEME: Record<
  string,
  Array<{
    name: string;
    shortName: string;
    description: string;
    shape: AmbientPickupDef['shape'];
  }>
> = {
  prison: [
    { name: '生鏽長鐵釘', shortName: '鏽鐵釘', description: '自床板縫隙落下的彎曲長釘，表面覆蓋紅褐色鏽屑。', shape: 'nail' },
    { name: '磨損灰布條', shortName: '舊布條', description: '撕自舊囚服下擺的粗糙棉布條，沾有微濕泥灰。', shape: 'rag' },
    { name: '捲邊搪瓷碎片', shortName: '搪瓷片', description: '剝落的藍白搪瓷餐具碎邊，隱約可見監區編號印記。', shape: 'shard' },
    { name: '皺折舊火柴盒', shortName: '火柴盒', description: '受潮變形的牛皮紙火柴盒，裡頭僅剩兩根斷裂木梗。', shape: 'note' },
    { name: '鏽蝕黃銅扣環', shortName: '銅扣環', description: '舊皮帶脫落的黃銅扣環，邊緣被長期摩擦得微亮。', shape: 'button' },
  ],
  sewer: [
    { name: '鑄鐵管道墊片', shortName: '鐵墊片', description: '法蘭接頭處脫落的厚重墊圈，佈滿濕冷青苔。', shape: 'seal' },
    { name: '舊式煤油瓶塞', shortName: '玻璃塞', description: '檢修工遺落的厚玻璃瓶塞，邊緣殘留煤油氣味。', shape: 'bottle' },
    { name: '潮濕麻繩短段', shortName: '麻繩段', description: '浸水發黑的粗麻繩頭，纖維緊繃且帶有打結痕跡。', shape: 'rope' },
    { name: '報廢陶管熔絲', shortName: '舊熔絲', description: '已燒斷的陶瓷保險絲管，銅帽處仍留有電弧燻痕。', shape: 'fuse' },
    { name: '壓扁鐵皮罐蓋', shortName: '鐵罐蓋', description: '機油罐剪下的鋸齒罐蓋，沾著黑褐色黏稠油漬。', shape: 'tin' },
  ],
  town: [
    { name: '褪色郵票殘角', shortName: '舊郵票', description: '印著一九八四年郵戳的泛黃票角，紙面微捲。', shape: 'note' },
    { name: '褐色空藥瓶', shortName: '舊藥瓶', description: '藥房遺留的棕色玻璃小藥瓶，標籤字跡半數剝落。', shape: 'bottle' },
    { name: '鏽斑銅門鈴鈕', shortName: '銅門鈕', description: '脫自木門框的圓形銅按鈕，刻有細密防滑紋。', shape: 'button' },
    { name: '碎裂瓷碗殘片', shortName: '碎瓷片', description: '舊民宅青花粗瓷碗的一角，斷面沾滿灰塵。', shape: 'shard' },
    { name: '油蠟封條殘段', shortName: '封條段', description: '封鎮時貼於門縫的暗紅蠟紙殘段，邊角已脆化。', shape: 'seal' },
  ],
  precinct: [
    { name: '打字機備用色帶軸', shortName: '色帶軸', description: '老式中文打字機的金屬色帶捲軸，墨粉已經乾涸。', shape: 'tin' },
    { name: '生鏽檔案夾鐵扣', shortName: '檔案扣', description: '案卷牛皮紙袋上的黃銅兩腳釘，刻有編號 84。', shape: 'nail' },
    { name: '碎裂警哨膠套', shortName: '哨套環', description: '巡警銅哨遺落的掛繩扣環，略帶磨損痕跡。', shape: 'button' },
    { name: '乾涸紫紅印泥蓋', shortName: '印泥蓋', description: '鐵製圓形印泥盒蓋，內緣凝結著暗紅色乾粉。', shape: 'seal' },
    { name: '報廢繼電器管', shortName: '舊繼電器', description: '自保安主控台拆下的透明外殼繼電器，接腳氧化。', shape: 'fuse' },
  ],
  train: [
    { name: '貨車鉛封廢扣', shortName: '鉛封扣', description: '剪斷的鐵絲鉛封扣，印著模糊的 09 號專列編碼。', shape: 'seal' },
    { name: '油浸棉紗抹布', shortName: '油棉布', description: '機務員擦拭齒輪用的厚棉紗布，滿是機油暗漬。', shape: 'rag' },
    { name: '鐵道道釘墊片', shortName: '道釘片', description: '厚實的鍛鐵方形墊片，敲擊時發出沉悶金屬聲。', shape: 'nail' },
    { name: '舊車票剪孔紙片', shortName: '舊車票', description: '硬卡紙夜間貨運押車憑證，邊緣留有檢票缺口。', shape: 'note' },
    { name: '破損信號燈玻璃', shortName: '紅燈片', description: '厚實的紅色凸紋玻璃碎片，自舊檢修提燈脫落。', shape: 'shard' },
  ],
  dock: [
    { name: '鹽蝕銅索夾', shortName: '銅索夾', description: '長年受海風侵蝕的 U 形銅索夾，覆著藍綠銅鏽。', shape: 'seal' },
    { name: '粗麻纜繩碎段', shortName: '纜繩段', description: '碼頭繫船樁旁割下的浸鹽粗麻繩段，質地粗糙。', shape: 'rope' },
    { name: '鐵皮報關牌', shortName: '報關牌', description: '壓印七號碼頭編號的薄鐵標籤，角落彎折生鏽。', shape: 'tin' },
    { name: '防潮油紙貨單角', shortName: '油紙單', description: '蠟質防潮紙撕角，隱約印著貨櫃 C-07 字樣。', shape: 'note' },
    { name: '舊式霧燈保險管', shortName: '霧燈絲', description: '港區探照燈備用玻璃保險絲，內部細絲尚完好。', shape: 'fuse' },
  ],
  archive: [
    { name: '暗紅火漆蠟塊', shortName: '火漆蠟', description: '壓印機密紋章的暗紅色硬蠟塊，散發淡淡松香。', shape: 'seal' },
    { name: '黃銅書籤夾', shortName: '銅書籤', description: '夾在絕密卷宗內的細長黃銅夾片，刻有羅馬數字。', shape: 'nail' },
    { name: '防塵絨布殘角', shortName: '絨布角', description: '展台墊布邊緣剪下的深色厚絨布，質地沉實。', shape: 'rag' },
    { name: '編號索引骨牌', shortName: '索引牌', description: '鑲於檔案櫃抽屜前的象牙色硬質索引標籤牌。', shape: 'note' },
  ],
};

export const V7_AMBIENT_ITEMS_BY_ROOM: Record<RoomId, AmbientPickupDef[]> = (() => {
  const out = {} as Record<RoomId, AmbientPickupDef[]>;
  const roomIds = Object.keys(CAMPAIGN_ROOMS) as RoomId[];
  roomIds.forEach((roomId, roomIdx) => {
    const spec = CAMPAIGN_ROOMS[roomId];
    const pool = AMBIENT_POOL_BY_THEME[spec.theme] || AMBIENT_POOL_BY_THEME.prison;
    const count = roomIdx % 3 === 0 ? 4 : 3;
    const [w, d] = spec.dimensions;
    const halfW = Math.max(0.85, w / 2 - 0.55);
    const halfD = Math.max(0.85, d / 2 - 0.55);
    const items: AmbientPickupDef[] = [];
    for (let i = 0; i < count; i++) {
      const tpl = pool[(roomIdx + i) % pool.length];
      const angle = (roomIdx * 1.7 + i * 2.15) % (Math.PI * 2);
      const sx = Math.cos(angle) * halfW * 0.72;
      const sz = Math.sin(angle) * halfD * 0.72;
      items.push({
        id: `ambient_${roomId}_${i + 1}`,
        roomId,
        name: `${tpl.name}（${spec.shortName}）`,
        shortName: tpl.shortName,
        description: tpl.description,
        shape: tpl.shape,
        slotOffset: [Number(sx.toFixed(2)), 0.04, Number(sz.toFixed(2))],
      });
    }
    out[roomId] = items;
  });
  return out;
})();

export const ALL_V7_AMBIENT_ITEMS: Record<string, AmbientPickupDef> = (() => {
  const map: Record<string, AmbientPickupDef> = {};
  for (const list of Object.values(V7_AMBIENT_ITEMS_BY_ROOM)) {
    for (const item of list) {
      map[item.id] = item;
    }
  }
  return map;
})();

// =============================================================================
// 4. Hidden Stash / Niche Definitions (2-3 per room across all 47 rooms)
// =============================================================================
const NICHE_KINDS: HiddenNicheDef['nicheKind'][] = [
  'brick_alcove',
  'floor_grate',
  'loose_plank',
  'wall_panel',
  'under_crate',
];

const NICHE_LABELS: Record<HiddenNicheDef['nicheKind'], string> = {
  brick_alcove: '鬆動磚縫暗格',
  floor_grate: '地溝鐵格柵暗槽',
  loose_plank: '鬆脫踢腳夾層',
  wall_panel: '鏽蝕牆面檢修暗板',
  under_crate: '木箱夾底暗盒',
};

export const V7_HIDDEN_NICHES_BY_ROOM: Record<RoomId, HiddenNicheDef[]> = (() => {
  const out = {} as Record<RoomId, HiddenNicheDef[]>;
  const roomIds = Object.keys(CAMPAIGN_ROOMS) as RoomId[];
  roomIds.forEach((roomId, roomIdx) => {
    const spec = CAMPAIGN_ROOMS[roomId];
    const usedSides = new Set(spec.connections.map((c) => c.side));
    const freeSides = (['west', 'east', 'south', 'north'] as const).filter((s) => !usedSides.has(s));
    const preferredSides: Array<'east' | 'west' | 'south' | 'north'> =
      freeSides.length >= 2 ? [...freeSides] : ['west', 'east', 'south'];

    const extraClues = V7_EXTRA_CLUES_BY_ROOM[roomId] || [];
    const ambientList = V7_AMBIENT_ITEMS_BY_ROOM[roomId] || [];
    const count = roomIdx % 4 === 0 ? 3 : 2;
    const niches: HiddenNicheDef[] = [];

    for (let i = 0; i < count; i++) {
      const kind = NICHE_KINDS[(roomIdx + i * 2) % NICHE_KINDS.length];
      const side = preferredSides[i % preferredSides.length];
      const clue = extraClues[i];
      const ambient = ambientList[i];
      niches.push({
        id: `hidden_${roomId}_${i + 1}`,
        roomId,
        label: NICHE_LABELS[kind],
        nicheKind: kind,
        contentsLabel: clue
          ? `內藏線索：${clue.title}`
          : ambient
            ? `內藏小物：${ambient.shortName}`
            : '暗格內留有磨痕與紙灰',
        clueId: clue?.id,
        ambientItemId: !clue ? ambient?.id : undefined,
        wallSide: side,
        offsetAlongWall: i === 0 ? -0.68 : i === 1 ? 0.64 : 0.08,
        heightY: kind === 'floor_grate' ? 0.04 : kind === 'loose_plank' ? 0.24 : 0.92,
      });
    }
    out[roomId] = niches;
  });
  return out;
})();

// =============================================================================
// 5. Formal Asset Catalogs (Materials >=30, Props >=200, Decals >=60, Doors >=20)
// =============================================================================
export const V7_MATERIAL_CATALOG: MaterialCatalogEntry[] = [
  { code: 'M01', id: 'blockWall', name: '舊水泥空心磚牆', surface: 'stone' },
  { code: 'M02', id: 'plasterWall', name: '潮濕剝落抹灰牆', surface: 'stone' },
  { code: 'M03', id: 'rustedIron', name: '鏽蝕鑄鐵構件', surface: 'metal' },
  { code: 'M04', id: 'agedWood', name: '舊化乾裂木板', surface: 'wood' },
  { code: 'M05', id: 'wornConcreteFloor', name: '磨損水泥地面', surface: 'stone' },
  { code: 'M06', id: 'strawMat', name: '泛黃編織草蓆', surface: 'fabric' },
  { code: 'M07', id: 'enamelware', name: '掉漆舊搪瓷器', surface: 'metal' },
  { code: 'M08', id: 'oldPaper', name: '泛黃水漬舊紙張', surface: 'fabric' },
  { code: 'M09', id: 'darkIron', name: '黑鍛重鐵五金', surface: 'metal' },
  { code: 'M10', id: 'agedBrass', name: '氧化舊黃銅', surface: 'metal' },
  { code: 'M11', id: 'copperPipe', name: '銅綠舊水管', surface: 'metal' },
  { code: 'M12', id: 'oldGlass', name: '蒙塵毛邊玻璃', surface: 'glass' },
  { code: 'M13', id: 'mirrorGlass', name: '斑駁水銀鏡面', surface: 'glass' },
  { code: 'M14', id: 'agedPorcelain', name: '裂紋發黃陶瓷', surface: 'stone' },
  { code: 'M15', id: 'murkyWater', name: '深色濁積水面', surface: 'water' },
  { code: 'M16', id: 'agedFabric', name: '受潮粗織舊棉布', surface: 'fabric' },
  { code: 'M17', id: 'darkLeather', name: '龜裂舊深棕皮革', surface: 'fabric' },
  { code: 'M18', id: 'agedRubber', name: '老化黑膠絕緣層', surface: 'stone' },
  { code: 'M19', id: 'redIron', name: '剝漆工業紅鐵', surface: 'metal' },
  { code: 'M20', id: 'cabinetIron', name: '灰綠烤漆檔案鐵櫃', surface: 'metal' },
  { code: 'M21', id: 'darkWood', name: '油漬深色硬木', surface: 'wood' },
  { code: 'M22', id: 'concreteTrim', name: '崩角混凝土踢腳線', surface: 'stone' },
  { code: 'M23', id: 'cardboard', name: '受潮瓦楞紙箱', surface: 'wood' },
  { code: 'M24', id: 'mossyBrick', name: '青苔滲水紅磚', surface: 'stone' },
  { code: 'M25', id: 'wetConcrete', name: '反光潮濕石地', surface: 'water' },
  { code: 'M26', id: 'gravelGround', name: '碎石砂礫地面', surface: 'gravel' },
  { code: 'M27', id: 'corrugatedSteel', name: '波紋貨運鋼板', surface: 'metal' },
  { code: 'M28', id: 'containerBlue', name: '海風鏽蝕藍貨櫃板', surface: 'metal' },
  { code: 'M29', id: 'containerRust', name: '剝漆紅棕貨櫃板', surface: 'metal' },
  { code: 'M30', id: 'precinctTile', name: '警署舊格紋地磚', surface: 'stone' },
  { code: 'M31', id: 'townStucco', name: '舊鎮斑駁灰泥牆', surface: 'stone' },
  { code: 'M32', id: 'tarpaulin', name: '防水舊油帆布', surface: 'fabric' },
  { code: 'M33', id: 'obsidianStone', name: '檔案室黑曜石面', surface: 'stone' },
  { code: 'M34', id: 'waxSealRed', name: '機密暗紅火漆蠟', surface: 'stone' },
  { code: 'M35', id: 'frostMetal', name: '寒霜覆冰鋼板', surface: 'metal' },
  { code: 'M36', id: 'weatheredRope', name: '鹽蝕粗麻纜繩', surface: 'fabric' },
];

export const V7_PROP_CATALOG: PropCatalogEntry[] = (() => {
  const entries: PropCatalogEntry[] = [];
  const pools: Array<{ pool: PropCatalogEntry['pool']; prefix: string; names: string[] }> = [
    {
      pool: 'common',
      prefix: 'prop_common',
      names: [
        '翻倒木椅', '缺腳木凳', '半開鐵抽屜櫃', '斜靠條板木箱A', '斜靠條板木箱B', '破損條板木箱C',
        '生鏽油桶A', '紅漆油桶B', '凹陷鐵桶C', '受潮瓦楞紙箱A', '開口瓦楞紙箱B', '塌角紙箱C',
        '牆角碎磚堆', '捲曲舊報紙團', '乾涸水漬斑', '天花角蛛網', '法蘭工業直管', '轉角彎頭鐵管',
        '牆面鐵皮電線槽', '老式拉線開關盒', '鏽蝕通風百葉格柵', '掛牆木置物架', '舊鐵絲網護罩', '滅火器紅瓶',
        '鐵皮工具箱', '捲盤舊麻繩', '生鏽鐵水桶', '破舊帆布罩', '倒地空酒瓶', '疊放硬殼舊書',
        '鐵皮廢紙簍', '鏽蝕吊環鋼鏈', '鑄鐵地漏蓋板', '積水反光窪地', '牆角霉斑抹灰', '老式琺瑯壁燈',
        '工業懸掛籠燈', '舊電表配電盒', '木質長條工作凳', '斜放鐵梯', '斷裂木拖把', '舊油漆鐵罐',
      ],
    },
    {
      pool: 'L1',
      prefix: 'prop_l1',
      names: [
        '單人鑄鐵牢床', '捲邊編織草蓆', '潮濕棉被疊', '凹陷舊布枕', '搪瓷洗臉盆', '老式鑄鐵水箱',
        '斑駁監室鏡面', '手銬牆面鐵環', '搪瓷飯碗與鐵勺', 'B04 搪瓷室號牌', '監區規章舊海報', '遞食口鐵閘門',
        '警衛值班木桌', '老式轉盤電話', '復古 CRT 監視器', '三色線路配電箱', '監區鑰匙掛板', '巡更打卡鐘',
        '放風場高壓電網柱', '探照燈支架塔', '破舊籃球框柱', '鏽蝕鐵絲網捲', '警衛亭操作主控台', '重型手推拉閘桿',
        '雜物儲藏室重貨架', '典獄長封存木匣', '囚犯布鞋一雙', '捲筒粗衛生紙',
      ],
    },
    {
      pool: 'L2',
      prefix: 'prop_l2',
      names: [
        '鑄鐵圓形閥門手輪', '拱頂滲水滴管', '青苔石砌護岸', '重型排污鐵格柵', '雙管壓力錶歧管', '舊離心排污泵體',
        '防水高壓配電箱', '檢修豎井爬梯', '生鏽污泥刮板', '半淹沒木棧橋板', '浮油水面反光膜', '防爆籠罩工作燈',
        '下水道編號鑄鐵牌', '腐蝕銅質閘閥座', '滲水側洞支撐方木', '廢棄橡膠雨靴', '裂紋排水陶管段', '檢修工頭燈電池盒',
        '鐵鍊懸吊擋水板', '沉砂池鐵欄杆', '鏽蝕液位標尺', '淤泥積堆角落', '舊帆布工具捲袋', '濕滑石階踏步',
        '排氣豎井百葉罩', '緊急抽水控制盒', '腐朽木箱浮片', '漏水法蘭滴水點',
      ],
    },
    {
      pool: 'L3',
      prefix: 'prop_l3',
      names: [
        '斑駁舊鎮街燈柱', '墨綠鑄鐵郵筒', '雜貨鋪木質櫃檯', '老式機械收銀機', '貨架空罐頭排', '褪色琺瑯店招',
        '民宅停擺木掛鐘', '傾斜木質百葉窗', '布簾褪色衣櫃', '藥房玻璃藥品櫃', '不鏽鋼診療托盤', '舊式聽診器盒',
        '棕色玻璃藥水瓶組', '郵局木質分揀格', '紫紅郵戳印台座', '粗麻郵包堆疊', '郵包秤重鐵秤', '火漆封蠟舊木盒',
        '鎮界風化石碑', '手繪路線公告板', '離鎮鐵柵絞盤機', '落葉堆積路緣', '破損木板圍籬', '廢棄腳踏車架',
        '乾涸井台石欄', '褪色門聯木框', '舊式煤球爐灶', '郵政編號鐵牌',
      ],
    },
    {
      pool: 'L4',
      prefix: 'prop_l4',
      names: [
        '警署大理石報案台', '金屬門禁刷卡柱', '審訊室重型鐵桌', '固定地錨鐵椅', '單向觀察玻璃鏡', '盤式舊錄音機',
        '高聳灰綠檔案鐵櫃', '1984 絕密封存卷盒', '滾輪檔案整理推車', '證物庫編號鐵貨架', '透明證物封存箱', '壁掛紅漆消防栓箱',
        '多螢幕監控控制台', '紅色警示迴轉燈', '警報解除鑰匙座', '執勤排班白板', '中文老式打字機', '桌面復古電風扇',
        '夾層鐵柵與木梯', '吊鉤檢修鐵箱', '天台防盜鐵閘門', '值勤崗亭玻璃窗', '警徽鑄銅牆匾', '對講機充電座',
        '散落筆錄紙疊', '手銬掛架鐵鉤', '封條捲軸膠台', '巡邏路線燈箱圖',
      ],
    },
    {
      pool: 'L5',
      prefix: 'prop_l5',
      names: [
        '波紋鋼板貨廂壁', '雙開貨運側滑門', '捆綁粗麻貨袋堆', '鐵箍軍綠油桶組', '車廂跨接鋼翻板', '掛鉤鐵銷鎖孔座',
        '連結器風管軟管', '機務室儀表操縱盤', '黃銅制動氣壓閥桿', '手搖煞車鐵輪', '車廂側掛檢修籠燈', '行車日誌夾板',
        '冷藏車廂霜結冷排', '低溫氣壓內櫃門', '溫度記錄銅掛牌', '冰霧結霜排水溝', '調車場道岔轉轍器', '紅綠鐵路信號燈柱',
        '枕木與生鏽道釘', '鐵皮調車工具箱', '車尾雙聯螺栓門', '列車尾部紅色示廓燈', '帆布覆蓋軍資箱', '鐵鍊固定木輪擋',
        '懸掛防風煤油提燈', '機油壺與銅漏斗', '舊式皮箱行李堆', '貨運鉛封檢驗夾',
      ],
    },
    {
      pool: 'L6',
      prefix: 'prop_l6',
      names: [
        '高跨距鋼架屋桁', '木質貨運棧板堆', 'C-07 藍色波紋貨櫃', '鏽棕海運貨櫃門', '貨櫃鋼絲封條鎖', '龍門吊機操作夾層',
        '鋼索滑輪吊桿組', '懸吊鐵質暗匣', '碼頭鑄鐵繫船樁', '巨型粗麻纜繩捲', '手動齒輪絞盤滑軌', '重型防撞橡膠輪胎',
        '跨水舊木跳板橋', '水位刻度木樁尺', '港務辦公木書桌', '綠色銀行家檯燈', '重型圓盤密碼保險櫃', '貨單分類掛架',
        '港區總控雙鑰盤', '雷達舊示波器箱', '海霧高桿探照燈', '紅白斑駁救生圈', '集裝箱堆高機托叉', '防潮油布貨垛',
        '港區出口電動大閘', '東側石柱六徽刻座', '生鏽錨鏈堆', '潮位警示牌',
      ],
    },
    {
      pool: 'HIDDEN',
      prefix: 'prop_archive',
      names: [
        '黑曜石環形穹頂柱', '一號黃銅懷錶展台', '二號黃銅銘牌展台', '三號黃銅銅印展台', '四號黃銅警徽展台', '五號黃銅鉛封展台',
        '六號黃銅指北針展台', '中央真相封存祭台', '黃銅星象刻紋圓盤', '絕密卷宗紅木書櫃', '火漆蠟封檔案木匣', '儀式體積光束燈筒',
      ],
    },
  ];

  const categories: PropCatalogEntry['category'][] = [
    'furniture',
    'container',
    'pipe_duct',
    'wall_prop',
    'debris',
    'theme',
  ];

  for (const group of pools) {
    group.names.forEach((name, idx) => {
      entries.push({
        id: `${group.prefix}_${String(idx + 1).padStart(2, '0')}`,
        name,
        pool: group.pool,
        category: group.pool === 'common' ? categories[idx % 5] : 'theme',
        wearLayers: 3,
      });
    });
  }
  return entries;
})();

export const V7_DECAL_CATALOG: DecalCatalogEntry[] = (() => {
  const kinds: DecalCatalogEntry['kind'][] = ['stain', 'carving', 'plaque', 'poster', 'crack', 'graffiti'];
  const themes: Array<DecalCatalogEntry['theme']> = ['common', 'L1', 'L2', 'L3', 'L4', 'L5', 'L6', 'HIDDEN'];
  const labels = [
    '牆腳滲水霉斑', '正字計數刻痕', '搪瓷室號編號牌', '褪色規章海報', '水泥地裂紋', '粉筆箭頭暗記',
    '油漬滴痕斑', '三符號幾何刻痕', '高壓警告搪瓷牌', '舊鎮封閉通告', '磚牆龜裂線', '紅漆序號噴字',
    '鐵鏽流掛痕', '床框日期刮痕', '水位標尺刻板', '失蹤尋人啟事', '瓷磚崩角裂縫', '炭筆路線簡圖',
    '水箱凝露污跡', '窗框數字刮印', '配電迴路銘牌', '舊郵政資費表', '門檻磨損凹槽', '牆角塗鴉遠山',
    '潮濕鹽析白霜', '門柱六徽陰刻', '消防檢驗鐵牌', '撤離時刻公告', '石階裂縫苔痕', '貨櫃 C-07 噴碼',
    '機油擴散黑斑', '釘頭劃記刻線', '冷廂溫度銅牌', '警署值勤守則', '抹灰剝落底層', '專列 09 號漆字',
    '泥漿飛濺印', '審訊鏡框刻碼', '道岔轉轍銘牌', '碼頭安全標語', '天花漏水紋', '郵袋編號油印',
    '蠟油滴落斑', '石碑風化刻字', '雙鑰操作鐵牌', '舊報紙剪貼頁', '木板乾裂縫', '警徽拓印痕',
    '積水邊緣灰環', '鎖孔刮擦刻痕', '貨單核對銅牌', '泛黃航運時刻表', '牆角結構斜裂', '鐵門禁止塗字',
    '青苔濕潤暗斑', '暗格邊緣撬痕', '檔案室分類牌', '老藥方張貼單', '地坪收縮縫', '出口引導箭頭',
    '煙燻焦黑斑', '黃銅展台銘刻', '封存年限鋼牌', '絕密封條紙貼',
  ];
  return labels.map((name, i) => ({
    id: `decal_${String(i + 1).padStart(2, '0')}`,
    name,
    theme: themes[i % themes.length],
    kind: kinds[i % kinds.length],
  }));
})();

export const V7_DOOR_HARDWARE_CATALOG: DoorHardwareEntry[] = [
  { id: 'dh_01', name: '牢房垂直鐵柵門與插銷', theme: 'L1', style: 'barred' },
  { id: 'dh_02', name: '鉚釘實心重鐵門與窺視孔', theme: 'L1', style: 'heavy_iron' },
  { id: 'dh_03', name: '雙開鐵絲網放風門', theme: 'L1', style: 'barred' },
  { id: 'dh_04', name: '警衛亭電磁滑門與磁卡槽', theme: 'L1', style: 'heavy_iron' },
  { id: 'dh_05', name: '儲藏室鐵框掛鎖門', theme: 'L1', style: 'heavy_iron' },
  { id: 'dh_06', name: '下水道圓輪水密艙門', theme: 'L2', style: 'watertight' },
  { id: 'dh_07', name: '排污粗鐵條閘柵', theme: 'L2', style: 'barred' },
  { id: 'dh_08', name: '泵站防潮鐵皮防火門', theme: 'L2', style: 'heavy_iron' },
  { id: 'dh_09', name: '檢修井雙頁地門蓋', theme: 'L2', style: 'watertight' },
  { id: 'dh_10', name: '舊鎮斑駁木板雙開門', theme: 'L3', style: 'wood_plank' },
  { id: 'dh_11', name: '雜貨鋪拉合鐵捲門', theme: 'L3', style: 'sliding_cargo' },
  { id: 'dh_12', name: '藥房毛玻璃木框門', theme: 'L3', style: 'wood_plank' },
  { id: 'dh_13', name: '鎮公所銅把手防盜鐵門', theme: 'L3', style: 'heavy_iron' },
  { id: 'dh_14', name: '舊車站齒輪絞盤大柵門', theme: 'L3', style: 'barred' },
  { id: 'dh_15', name: '警署門禁刷卡雙開玻璃門', theme: 'L4', style: 'heavy_iron' },
  { id: 'dh_16', name: '證物庫隔音重鐵門', theme: 'L4', style: 'vault' },
  { id: 'dh_17', name: '檔案室雙栓密碼金庫門', theme: 'L4', style: 'vault' },
  { id: 'dh_18', name: '天台門廳重鋼防盜門', theme: 'L4', style: 'vault' },
  { id: 'dh_19', name: '貨運車廂軌道重滑門', theme: 'L5', style: 'sliding_cargo' },
  { id: 'dh_20', name: '車廂端面氣壓連接門', theme: 'L5', style: 'watertight' },
  { id: 'dh_21', name: '冷藏車廂加厚密封門', theme: 'L5', style: 'watertight' },
  { id: 'dh_22', name: '海運貨櫃雙桿封條重門', theme: 'L6', style: 'sliding_cargo' },
  { id: 'dh_23', name: '港區雙鑰滑軌鋼大閘', theme: 'L6', style: 'heavy_iron' },
  { id: 'dh_24', name: '黑曜石六徽儀式暗門', theme: 'HIDDEN', style: 'vault' },
];

// =============================================================================
// 6. Per-Room Density Blueprints & Independent Geometric State Variant Registry
// =============================================================================
const THEME_MATERIAL_SLICE: Record<string, string[]> = {
  prison: ['M01', 'M02', 'M03', 'M04', 'M05', 'M06', 'M07', 'M08', 'M09', 'M10'],
  sewer: ['M01', 'M03', 'M05', 'M09', 'M11', 'M15', 'M19', 'M24', 'M25', 'M36'],
  town: ['M02', 'M04', 'M08', 'M10', 'M12', 'M14', 'M16', 'M21', 'M26', 'M31'],
  precinct: ['M02', 'M03', 'M08', 'M09', 'M10', 'M12', 'M13', 'M20', 'M21', 'M30'],
  train: ['M03', 'M04', 'M09', 'M11', 'M18', 'M19', 'M27', 'M32', 'M35', 'M36'],
  dock: ['M03', 'M04', 'M05', 'M15', 'M19', 'M25', 'M28', 'M29', 'M32', 'M36'],
  archive: ['M03', 'M08', 'M10', 'M12', 'M16', 'M21', 'M33', 'M34'],
};

export const ROOM_DENSITY_BLUEPRINTS: Record<RoomId, RoomDensityBlueprint> = (() => {
  const map = {} as Record<RoomId, RoomDensityBlueprint>;
  const roomIds = Object.keys(CAMPAIGN_ROOMS) as RoomId[];
  roomIds.forEach((roomId, idx) => {
    const spec = CAMPAIGN_ROOMS[roomId];
    const themePool = V7_PROP_CATALOG.filter((p) => p.pool === spec.levelId);
    const themeProps: string[] = [];
    for (let i = 0; i < 4; i++) {
      if (themePool.length > 0) {
        themeProps.push(themePool[(idx * 3 + i) % themePool.length].id);
      }
    }
    const hardwareForLevel = V7_DOOR_HARDWARE_CATALOG.filter((d) => d.theme === spec.levelId);
    const doorHardwareId =
      hardwareForLevel.length > 0
        ? hardwareForLevel[idx % hardwareForLevel.length].id
        : V7_DOOR_HARDWARE_CATALOG[0].id;

    const niches = V7_HIDDEN_NICHES_BY_ROOM[roomId] || [];
    const pickups = V7_AMBIENT_ITEMS_BY_ROOM[roomId] || [];
    const extraClues = V7_EXTRA_CLUES_BY_ROOM[roomId] || [];
    const mechCount = spec.mechanism ? 1 : 0;
    const stashCount = spec.stash ? 1 : 0;
    const relicCount = spec.collectibleId ? 1 : 0;
    const portalCount = spec.connections.length;

    const interactableCount = Math.min(
      10,
      Math.max(6, portalCount + mechCount + stashCount + relicCount + niches.length + pickups.length),
    );

    map[roomId] = {
      roomId,
      levelId: spec.levelId,
      staticTargetCount: 22 + (idx % 10),
      interactableTargetCount: interactableCount,
      inspectTargetCount: 11 + (idx % 6),
      hiddenNiches: niches,
      ambientPickups: pickups,
      extraClues,
      materialCodes: THEME_MATERIAL_SLICE[spec.theme] || THEME_MATERIAL_SLICE.prison,
      doorHardwareId,
      themeProps,
      repeatedPropVariants: 3,
    };
  });
  return map;
})();

export const V7_STATE_VARIANT_REGISTRY: StateVariantEntry[] = (() => {
  const list: StateVariantEntry[] = [];
  for (const roomId of Object.keys(CAMPAIGN_ROOMS) as RoomId[]) {
    const spec = CAMPAIGN_ROOMS[roomId];
    const bp = ROOM_DENSITY_BLUEPRINTS[roomId];

    // 1. Door leaf variants (closed / open_90)
    spec.connections.forEach((conn, ci) => {
      list.push({
        id: `${roomId}_door_${conn.side}_${ci}`,
        roomId,
        objectId: `portal__${roomId}__${conn.targetRoom}`,
        category: 'door_leaf',
        states: ['closed', 'open_90'],
        geometryDiff: '獨立門扇幾何與門栓狀態（閉合門扇／九十度開啟門扇）',
        stateKey: conn.requiresMech ? `${roomId}__mech` : `door_${roomId}_${conn.side}`,
      });
    });

    // 2. Primary mechanism independent geometry variant
    if (spec.mechanism) {
      const cat: StateVariantEntry['category'] =
        spec.mechanism.kind === 'valve'
          ? 'valve_wheel'
          : spec.mechanism.kind === 'pry_breach'
            ? 'pry_wall'
            : spec.mechanism.kind === 'hoist'
              ? 'hoist_hatch'
              : spec.mechanism.kind === 'archive_console'
                ? 'archive_console'
                : 'lever_breaker';
      const states =
        cat === 'valve_wheel'
          ? ['closed', 'open']
          : cat === 'pry_wall'
            ? ['sealed', 'pried']
            : cat === 'hoist_hatch'
              ? ['stowed', 'deployed']
              : cat === 'archive_console'
                ? ['idle', 'activated']
                : ['neutral', 'active'];
      list.push({
        id: `${roomId}_mech`,
        roomId,
        objectId: `${roomId}__mech`,
        category: cat,
        states,
        geometryDiff: `獨立幾何機關變體（${states[0]} / ${states[1]}）`,
        stateKey: `${roomId}__mech`,
      });
    }

    // 3. Stash container independent geometry variant
    if (spec.stash) {
      const cat: StateVariantEntry['category'] =
        spec.stash.containerType === 'crate'
          ? 'crate_lid'
          : spec.stash.containerType === 'barrel'
            ? 'barrel_can'
            : 'drawer_cabinet';
      const states =
        cat === 'crate_lid'
          ? ['shut', 'lid_open']
          : cat === 'barrel_can'
            ? ['sealed', 'opened']
            : ['closed', 'open'];
      list.push({
        id: `${roomId}_stash`,
        roomId,
        objectId: `${roomId}__stash`,
        category: cat,
        states,
        geometryDiff: `獨立容器開合與內壁磨損幾何（${states[0]} / ${states[1]}）`,
        stateKey: `${roomId}__stash`,
      });
    }

    // 4. Collectible slot variant
    if (spec.collectibleId) {
      list.push({
        id: `${roomId}_relic`,
        roomId,
        objectId: spec.collectibleId,
        category: 'collectible_slot',
        states: ['inplace', 'taken'],
        geometryDiff: '收集品在位立體件／取走後留空凹槽與灰印',
        stateKey: spec.collectibleId,
      });
    }

    // 5. Special L1 bed / mat / fence variants & Archive 6 slots
    if (roomId === 'room_01_cell') {
      list.push(
        {
          id: 'room_01_cell_mat',
          roomId,
          objectId: 'mat',
          category: 'bed_mat',
          states: ['flat', 'rolled'],
          geometryDiff: '平鋪草蓆／螺旋捲收草蓆獨立形態',
          stateKey: 'mat',
        },
        {
          id: 'room_01_cell_bed_board',
          roomId,
          objectId: 'bed_board',
          category: 'bed_mat',
          states: ['flat', 'lifted'],
          geometryDiff: '平放床板／掀起露出新聞紙暗格獨立形態',
          stateKey: 'bed_board',
        },
      );
    }
    if (roomId === 'room_04_yard') {
      list.push({
        id: 'room_04_yard_fence',
        roomId,
        objectId: 'fence',
        category: 'fence_bars',
        states: ['intact', 'cut'],
        geometryDiff: '完整帶刺鐵絲網／剪斷翻捲通行缺口獨立幾何',
        stateKey: 'fence',
      });
    }
    if (roomId === 'room_99_archive') {
      for (let slot = 1; slot <= 6; slot++) {
        list.push({
          id: `room_99_archive_slot_0${slot}`,
          roomId,
          objectId: `archive_slot_${slot}`,
          category: 'collectible_slot',
          states: ['empty', 'placed'],
          geometryDiff: '空置黃銅展台凹槽／信物歸位發光展台獨立幾何',
          stateKey: `placed_collectible_0${slot}`,
        });
      }
    }

    // 6. Hidden niche independent geometric state variants (2-3 per room)
    bp.hiddenNiches.forEach((niche) => {
      list.push({
        id: `${niche.id}_variant`,
        roomId,
        objectId: niche.id,
        category: 'hidden_niche',
        states: ['closed', 'open'],
        geometryDiff: `${niche.label}封閉蓋板／開啟空腔與內襯幾何`,
        stateKey: niche.id,
      });
    });

    // 7. Ambient pickup independent geometric state variants (3-4 per room)
    bp.ambientPickups.forEach((pickup) => {
      list.push({
        id: `${pickup.id}_variant`,
        roomId,
        objectId: pickup.id,
        category: 'pickup_item',
        states: ['inplace', 'taken'],
        geometryDiff: `${pickup.shortName}在位立體件／取走後留灰輪廓`,
        stateKey: pickup.id,
      });
    });
  }
  return list;
})();

export function getV7CampaignMetrics() {
  const totalRooms = Object.keys(CAMPAIGN_ROOMS).length;
  const totalClues = Object.keys(CLUE_META).length + Object.keys(ALL_V7_CLUES).length;
  const totalItems =
    Object.keys(ITEM_META).length +
    Object.keys(CAMPAIGN_ITEMS_META).length +
    Object.keys(ALL_V7_AMBIENT_ITEMS).length;
  const totalStateVariants = V7_STATE_VARIANT_REGISTRY.length;
  const totalHiddenNiches = Object.values(V7_HIDDEN_NICHES_BY_ROOM).reduce((s, a) => s + a.length, 0);
  const totalStaticsPlanned = Object.values(ROOM_DENSITY_BLUEPRINTS).reduce(
    (s, bp) => s + bp.staticTargetCount,
    0,
  );
  const totalInteractablesPlanned = Object.values(ROOM_DENSITY_BLUEPRINTS).reduce(
    (s, bp) => s + bp.interactableTargetCount,
    0,
  );
  const totalInspectPointsPlanned = Object.values(ROOM_DENSITY_BLUEPRINTS).reduce(
    (s, bp) => s + bp.inspectTargetCount,
    0,
  );

  const clueLayerCounts: Record<string, number> = { 顯性: 0, 環境: 0, 隱藏: 0, 敘事: 0 };
  for (const c of Object.values(ALL_V7_CLUES)) {
    clueLayerCounts[c.layer] = (clueLayerCounts[c.layer] || 0) + 1;
  }
  for (const c of Object.values(CLUE_META)) {
    clueLayerCounts[c.layer] = (clueLayerCounts[c.layer] || 0) + 1;
  }

  return {
    totalRooms,
    totalClues,
    totalItems,
    totalStateVariants,
    totalHiddenNiches,
    totalStaticsPlanned,
    totalInteractablesPlanned,
    totalInspectPointsPlanned,
    propCatalogCount: V7_PROP_CATALOG.length,
    materialCatalogCount: V7_MATERIAL_CATALOG.length,
    decalCatalogCount: V7_DECAL_CATALOG.length,
    doorHardwareCatalogCount: V7_DOOR_HARDWARE_CATALOG.length,
    clueLayerCounts,
  };
}

export function getMissingItemHintForRoom(roomId: RoomId, itemId: string): string | null {
  const entry = CROSS_ROOM_ITEM_CHAINS.find((c) => c.itemId === itemId && c.useRoom === roomId);
  if (entry) return entry.missingHint;
  const fallback = CROSS_ROOM_ITEM_CHAINS.find((c) => c.itemId === itemId);
  return fallback ? fallback.missingHint : null;
}
