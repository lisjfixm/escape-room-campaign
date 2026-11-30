import { CAMPAIGN_LEVELS, CAMPAIGN_ROOMS } from './campaignData';
import { ClueId, ItemId, LevelId, RoomId } from './types';

export interface RoomMeta {
  id: RoomId;
  levelId: LevelId;
  index: number;
  name: string;
  shortName: string;
  dimensions: string;
  lightingNote: string;
  isBranch?: boolean;
}

export const ROOM_ORDER: RoomId[] = CAMPAIGN_LEVELS.flatMap((lvl) => lvl.roomIds);

export const ROOM_META: Record<RoomId, RoomMeta> = (() => {
  const out = {} as Record<RoomId, RoomMeta>;
  for (const room of Object.values(CAMPAIGN_ROOMS)) {
    const [w, d, h] = room.dimensions;
    out[room.id] = {
      id: room.id,
      levelId: room.levelId,
      index: room.indexInLevel,
      name: room.name,
      shortName: room.shortName,
      dimensions: room.isOutdoor
        ? `${w.toFixed(1)}m × ${d.toFixed(1)}m 戶外`
        : `${w.toFixed(1)}m × ${d.toFixed(1)}m × ${h.toFixed(1)}m`,
      lightingNote: room.lightingNote,
      isBranch: room.isBranch,
    };
  }
  return out;
})();

export interface ItemMeta {
  id: ItemId;
  name: string;
  description: string;
  combinableWith?: ItemId[];
}

export const ITEM_META: Record<ItemId, ItemMeta> = {
  mug: {
    id: 'mug',
    name: '搪瓷杯',
    description: '米白鐵胎搪瓷杯，杯緣磕碰露出黑鐵，杯底殘留乾涸茶漬。',
  },
  metal_sliver: {
    id: 'metal_sliver',
    name: '薄鐵片',
    description: '藏在水箱死水中的生鏽鐵片，邊緣磨利，可用於撬開木縫、格板或磚縫。',
  },
  note_pillow: {
    id: 'note_pillow',
    name: '枕下字條',
    description: '泛黃捲曲的舊紙條，寫有前任囚犯留下的牢房逃脫提示。',
  },
  half_key: {
    id: 'half_key',
    name: '半截鑰匙（前段）',
    description: '床板夾層中的斷裂鐵鑰匙前半段，需與另一半拼合。',
    combinableWith: ['half_key_2'],
  },
  hook: {
    id: 'hook',
    name: '小鐵鉤',
    description: '藏於南牆磚縫中的細長彎鐵絲鉤，可穿過遞食口撥動門外鎖閂。',
  },
  half_key_2: {
    id: 'half_key_2',
    name: '半截鑰匙（後段）',
    description: '走廊地溝格板下尋獲的鑰匙柄部，與牢房裡的半截斷口吻合。',
    combinableWith: ['half_key'],
  },
  repaired_key: {
    id: 'repaired_key',
    name: '拼合鑰匙',
    description: '兩截斷鑰密合卡緊而成的完整鐵鑰，能開啟走廊鑰匙板的掛鎖。',
  },
  guard_key: {
    id: 'guard_key',
    name: '值班室鑰匙',
    description: '刻有「值班室」編號的氧化銅鑰，可開啟走廊盡頭鐵門。',
  },
  rope: {
    id: 'rope',
    name: '舊麻繩',
    description: '消防栓箱內藏放的粗舊麻繩，可與鐵鉤、繩索扣組合成攀牆工具。',
    combinableWith: ['iron_hook', 'rope_clip'],
  },
  main_key: {
    id: 'main_key',
    name: '大門鑰匙',
    description: '沉重的氧化黃銅主鑰，用於大門警衛亭雙鑰孔機構左側。',
  },
  master_key: {
    id: 'master_key',
    name: '萬用鑰匙',
    description: '警衛長配發的萬用鐵鑰，可開啟鎖具與大門雙鑰孔機構右側。',
  },
  breaker_map: {
    id: 'breaker_map',
    name: '斷電位置圖',
    description: '標示放風場北側圍牆斷電箱與瞭望台掃燈盲區的手繪草圖。',
  },
  pliers: {
    id: 'pliers',
    name: '生鏽鉗子',
    description: '值班室工具鉗，握把包覆老化黑膠，可夾持卡榫或折彎鐵絲。',
  },
  screwdriver: {
    id: 'screwdriver',
    name: '一字起子',
    description: '木柄斑駁的舊螺絲起子，可撬開生鏽卡死的工具箱鎖扣。',
  },
  flashlight: {
    id: 'flashlight',
    name: '手電筒',
    description: '老式金屬手電筒，按 [F] 鍵可切換暖黃光束照亮陰暗角落。',
  },
  key_card: {
    id: 'key_card',
    name: '警衛鑰匙卡',
    description: '桌下暗格中的褪色門禁卡，可開啟值班室通往放風場的後門。',
  },
  iron_hook: {
    id: 'iron_hook',
    name: '重型鐵鉤',
    description: '工具箱內的生鐵彎鉤，與舊麻繩及繩索扣組合後可鉤掛高牆。',
    combinableWith: ['rope', 'rope_clip'],
  },
  wire_cutter: {
    id: 'wire_cutter',
    name: '鋼絲剪鉗',
    description: '厚重剪鉗，斷電後可剪破圍牆鐵絲網或撬剪排水溝鐵柵。',
  },
  rope_clip: {
    id: 'rope_clip',
    name: '繩索扣環',
    description: '生鐵彈簧扣環，能將麻繩與重型鐵鉤牢牢固定。',
    combinableWith: ['rope', 'iron_hook'],
  },
  rope_hook: {
    id: 'rope_hook',
    name: '繩索攀鉤',
    description: '由麻繩、重型鐵鉤與繩索扣組裝完成的攀牆鉤索，可從放風場翻越圍牆。',
  },
  old_cloth: {
    id: 'old_cloth',
    name: '破舊棉布',
    description: '垃圾堆中拾得的乾燥厚棉布，可包裹銳利鐵絲避免割傷。',
  },
  spring: {
    id: 'spring',
    name: '生鏽彈簧',
    description: '廢棄機械拆下的生鐵螺旋彈簧。',
  },
};

export interface ClueMeta {
  id: ClueId;
  title: string;
  layer: '顯性' | '環境' | '隱藏' | '敘事';
  room: RoomId;
  source: string;
  body: string;
  highlight?: string;
}

export const CLUE_META: Record<ClueId, ClueMeta> = {
  clue_wall_carving: {
    id: 'clue_wall_carving',
    title: '南牆幾何刻痕',
    layer: '環境',
    room: 'room_01_cell',
    source: '單人牢房・南牆抹灰處',
    body: '牆面留有三枚以指甲與鐵片深深刻下的符號：三角形（3邊）、正方形（4邊）、圓形（0角）。旁邊有一道細微箭頭指向順序。',
    highlight: '刻痕序列：△（3） → □（4） → ○（0）',
  },
  clue_note_pillow: {
    id: 'clue_note_pillow',
    title: '前任囚犯的字條',
    layer: '顯性',
    room: 'room_01_cell',
    source: '單人牢房・枕頭下方',
    body: '「水箱裡藏著磨利的鐵片，別讓守衛看見。掀開草蓆，撬起床板夾層就能拿到前半截鑰匙；南牆氣窗下方磚縫裡塞著小鐵鉤。打開遞食小閘，把鐵鉤伸出去撥動門鎖，就能溜進走廊。」',
    highlight: '順序：水箱鐵片 → 床板夾層＋南牆鐵鉤 → 開遞食口撥開牢門',
  },
  clue_duty_roster: {
    id: 'clue_duty_roster',
    title: '走廊值班表與巡邏圖',
    layer: '顯性',
    room: 'room_02_corridor',
    source: '走廊・軟木告示板',
    body: '泛黃值班表記錄巡邏探照燈每十秒掃過長廊一次，遇光時可躲入木壁櫥避開視線。備註欄潦草寫道：「鑰匙板掛鎖鑰匙斷成兩半，另半掉入地溝格板下；消防栓內備有麻繩。」',
    highlight: '拼合兩截斷鑰開啟鑰匙板掛鎖 → 取得值班室鑰匙',
  },
  clue_stair_peephole: {
    id: 'clue_stair_peephole',
    title: '樓梯門觀察孔刻字',
    layer: '環境',
    room: 'room_02_corridor',
    source: '走廊・生鐵樓梯門',
    body: '鐵門已從外側焊死無法通行，但掀開觀察孔鐵蓋時，門框內緣刻著兩位模糊數字，旁邊註記「值班室鑰匙櫃前兩碼」。',
    highlight: '鑰匙櫃密碼前兩碼：4 7 _ _',
  },
  clue_file_note: {
    id: 'clue_file_note',
    title: '檔案抽屜殘頁',
    layer: '顯性',
    room: 'room_03_guard',
    source: '警衛值班室・灰綠檔案櫃',
    body: '抽屜最深處壓著一張沾有菸灰的備忘紙：「本季鑰匙櫃四碼已更新，前兩碼沿用梯間門框刻號，後兩碼改為第三碼 2、第四碼 9。門禁卡收在辦公桌下暗格。」',
    highlight: '鑰匙櫃密碼後兩碼：_ _ 2 9（完整密碼：4729）',
  },
  clue_hidden_note: {
    id: 'clue_hidden_note',
    title: '暗格門禁備忘',
    layer: '隱藏',
    room: 'room_03_guard',
    source: '警衛值班室・辦公桌下暗格',
    body: '暗格內除了警衛鑰匙卡之外，還寫著放風場守則：「晚班進入放風場前先切斷監視器畫面確認掃燈週期，再以起子打開棚下工具箱。」',
    highlight: '後門需使用警衛鑰匙卡開啟',
  },
  clue_monitor_yard: {
    id: 'clue_monitor_yard',
    title: '監視器放風場畫面',
    layer: '環境',
    room: 'room_03_guard',
    source: '警衛值班室・監視器螢幕',
    body: '切換至放風場鏡頭後，畫面顯示北牆鐵絲網處於通電狀態，西北牆段掛有生鐵斷電箱，而瞭望台掃燈每隔數秒來回掃射中央空地。',
    highlight: '斷電前切勿碰觸高壓鐵絲網，先避開掃燈拉下斷電箱閘刀',
  },
  clue_breaker_map: {
    id: 'clue_breaker_map',
    title: '放風場斷電位置圖',
    layer: '顯性',
    room: 'room_03_guard',
    source: '警衛值班室・鑰匙櫃內部',
    body: '手繪平面圖標出放風場三個逃離點：拉下牆邊斷電箱閘刀後，可用剪鉗剪開北側鐵絲網、用剪鉗開啟牆腳排水溝鐵蓋，或組合「麻繩＋重型鐵鉤＋繩索扣」攀越圍牆進入大門警衛亭。',
    highlight: '閘刀拉下後：剪鐵絲網 / 剪排水溝 / 繩索攀鉤 皆可通往警衛亭',
  },
  clue_gate_logbook: {
    id: 'clue_gate_logbook',
    title: '警衛亭出入登記簿',
    layer: '敘事',
    room: 'room_05_gate',
    source: '大門警衛亭・木貼皮小桌',
    body: '登記簿末頁留著交班公式：「開啟外大門須先於機構牆插入大門鑰匙與萬用鑰匙，再於黃銅密碼盤輸入四碼：前三碼取牢房南牆幾何邊數順序（△ □ ○），末碼取監區房號總數（5）。」',
    highlight: '大門密碼盤：3 4 0 5（雙鑰插入＋解鎖密碼盤即可放行）',
  },
};

export const CODES = {
  key_locker: '4729',
  gate_keypad: '3405',
} as const;
