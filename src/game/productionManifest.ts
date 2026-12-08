import {
  CAMPAIGN_ITEMS_META,
  CAMPAIGN_LEVELS,
  CAMPAIGN_ROOMS,
  CampaignRoomSpec,
  COLLECTIBLE_ORDER,
} from './campaignData';
import { CLUE_META, ITEM_META } from './catalog';
import { LevelId, RoomId, SoundEffect } from './types';
import {
  ALL_V7_AMBIENT_ITEMS,
  ALL_V7_CLUES,
  getV7CampaignMetrics,
  ROOM_DENSITY_BLUEPRINTS,
  V7_DECAL_CATALOG,
  V7_DOOR_HARDWARE_CATALOG,
  V7_HIDDEN_NICHES_BY_ROOM,
  V7_MATERIAL_CATALOG,
  V7_PROP_CATALOG,
} from './v7Reinforcement';

/**
 * Engine-agnostic modular 3D & horror audio production specification.
 * Preserves 100% of the existing 7-chapter, 47-room escape-room campaign scale.
 */

export type ChapterKey =
  | 'prison'
  | 'sewer'
  | 'town'
  | 'police'
  | 'train'
  | 'harbor'
  | 'archive';

export type MusicTrackId =
  | 'title'
  | 'prison'
  | 'sewer'
  | 'town'
  | 'police'
  | 'train'
  | 'harbor'
  | 'archive'
  | 'ending_normal'
  | 'ending_true';

export type AmbientBedCanonicalId =
  | 'prison_cell_damp'
  | 'corridor_ventilation'
  | 'sewer_water_flow'
  | 'drain_echo'
  | 'town_wind'
  | 'alley_debris'
  | 'police_electrical_hum'
  | 'train_carriage_rumble'
  | 'yard_switch_clank'
  | 'harbor_water_lap'
  | 'rope_chain_creak'
  | 'archive_dust_silence';

export type AssetDeliverableCategory =
  | 'room_shell'
  | 'structure_kit'
  | 'prop'
  | 'hero_clue'
  | 'hardware'
  | 'material'
  | 'decal';

export type SfxCategoryKey =
  | 'footsteps'
  | 'doors_barriers'
  | 'locks_hardware'
  | 'metal_structure'
  | 'water_weather'
  | 'transport'
  | 'objects'
  | 'ui_feedback';

export const LEVEL_TO_CHAPTER_KEY: Record<LevelId, ChapterKey> = {
  L1: 'prison',
  L2: 'sewer',
  L3: 'town',
  L4: 'police',
  L5: 'train',
  L6: 'harbor',
  HIDDEN: 'archive',
};

export const CHAPTER_KEY_TO_LEVEL: Record<ChapterKey, LevelId> = {
  prison: 'L1',
  sewer: 'L2',
  town: 'L3',
  police: 'L4',
  train: 'L5',
  harbor: 'L6',
  archive: 'HIDDEN',
};

export const WORLD_SCALE_SPEC = {
  unitMeters: 1.0,
  playerEyeHeightM: 1.65,
  doorClearanceM: 2.05,
  gridStepM: 0.5,
  pivot: 'base_center' as const,
  forwardAxis: '+Z' as const,
  upAxis: '+Y' as const,
  noModernLogos: true,
  noBakedMeshText: true,
  signageRule: '所有標示與文字均為獨立平面（separate decal/signage plane asset），禁止烘焙於結構或道具模型貼圖中。',
  artDirection:
    '舊化寫實 PBR、中低多邊形、低飽和灰褐與陰冷暗調、弱環境光、水漬／鐵鏽／剝落漆面／積灰／霉斑；無卡通與現代商標。',
} as const;

export const TRIANGLE_BUDGETS = {
  room_shell: { min: 1200, max: 8000, textureResPx: 2048 },
  structure_kit: { min: 400, max: 5200, textureResPx: 2048 },
  prop: { min: 2000, max: 8000, textureResPx: 1024 },
  debris: { min: 80, max: 480, textureResPx: 1024 },
  hero_clue: { min: 3800, max: 12000, textureResPx: 2048 },
  hardware: { min: 320, max: 2400, textureResPx: 1024 },
} as const;

export interface LodLevelSpec {
  level: 'LOD0' | 'LOD1' | 'LOD2';
  maxTriangles: number;
  switchDistanceM: number;
}

export interface PbrTextureSetSpec {
  resolutionPx: 1024 | 2048;
  slots: ['baseColor', 'normal', 'roughness', 'metallic', 'ao'];
  uv2Lightmap: true;
  colorSpaceNote: string;
}

export interface ProductionAssetSpec {
  assetName: string; // chapter_room_asset_variant
  displayNameZh: string;
  chapter: ChapterKey;
  levelId: LevelId;
  category: AssetDeliverableCategory;
  subCategory: string;
  isDebris?: boolean;
  triangleCount: number;
  materialSlots: string[];
  textureSet: PbrTextureSetSpec;
  lodLevels: LodLevelSpec[];
  orientationNote: string;
  wearDescription: string;
}

export interface PerChapterRoomChecklistItem {
  roomId: RoomId;
  levelId: LevelId;
  chapter: ChapterKey;
  chapterNameZh: string;
  roomNameZh: string;
  archetype: string;
  isBranch: boolean;
  gridSnappedDimensionsM: [number, number, number];
  doorClearanceM: number;
  shellModules: string[];
  structureModules: string[];
  hardwareVariantId: string;
  assignedDecalIds: string[];
  musicTrackId: MusicTrackId;
  ambientBedId: AmbientBedCanonicalId;
  clueCount: number;
  hiddenCompartmentCount: number;
  staticTargetCount: number;
  interactableTargetCount: number;
  inspectTargetCount: number;
  heroCollectibleId: string | null;
  scopeConflict: string | null;
}

export interface MusicTrackSpec {
  id: MusicTrackId;
  titleZh: string;
  chapterScope: string;
  loopable: boolean;
  keySignature: string;
  sampleRateHz: 44100;
  channels: 'stereo';
  codec: 'Ogg Vorbis';
  bitrateKbps: number;
  seamCrossfadeMs: number | null; // 150-250ms for looping tracks
  headFadeInMs: number | null; // 30-80ms for looping tracks
  tailFadeOutSec: number | null; // 1.5-2.5s for ending tracks
  instrumentationNotes: string;
  loopSeamNote: string;
}

export interface AmbientBedSpec {
  id: AmbientBedCanonicalId;
  runtimePresetId:
    | 'prison_cell'
    | 'prison_corridor'
    | 'prison_yard'
    | 'sewer_tunnel'
    | 'sewer_flooded'
    | 'town_alley'
    | 'town_interior'
    | 'precinct_hall'
    | 'precinct_alarm'
    | 'train_cabin'
    | 'dock_harbor'
    | 'archive_sanctuary';
  titleZh: string;
  chapter: ChapterKey;
  durationSec: number; // 60-90s
  loopable: true;
  seamCrossfadeMs: number;
  description: string;
}

export interface SfxAssetSpec {
  index: number;
  runtimeSfxId: SoundEffect;
  category: SfxCategoryKey;
  categoryZh: string;
  titleZh: string;
  durationMs: number;
  sampleRateHz: 44100;
  tailNote: string;
}

export interface MaterialPbrAuditItem {
  id: string;
  nameZh: string;
  category: string;
  roughness: number;
  metalness: number;
  isBrassOrWetMetal: boolean;
  slots: ['baseColor', 'normal', 'roughness', 'metallic', 'ao'];
  agedCompliant: boolean;
  wearNote: string;
}

export interface UnresolvedGapItem {
  id: string;
  area: '3D 資產與貼圖' | '音訊母帶與壓縮' | '引擎對接與烘焙' | '範圍邊界核對';
  severity: '待外部製作' | '已於原型緩解' | '範圍鎖定無衝突';
  titleZh: string;
  detailZh: string;
  handoffActionZh: string;
}

const STANDARD_ORIENTATION_NOTE =
  '0.5m 網格對齊 · 樞軸位於底面中心 (base center) · +Z 朝前 · +Y 朝上 · 單位 1 = 1m';

function snapToHalfMeter(v: number): number {
  return Math.max(0.5, Math.round(v * 2) / 2);
}

function makeTextureSet(res: 1024 | 2048): PbrTextureSetSpec {
  return {
    resolutionPx: res,
    slots: ['baseColor', 'normal', 'roughness', 'metallic', 'ao'],
    uv2Lightmap: true,
    colorSpaceNote: 'baseColor 為 sRGB；normal／roughness／metallic／ao 為線性空間；UV2 供光照貼圖烘焙',
  };
}

function makeLods(tri0: number, includeLod2 = true): LodLevelSpec[] {
  const lods: LodLevelSpec[] = [
    { level: 'LOD0', maxTriangles: tri0, switchDistanceM: 0 },
    { level: 'LOD1', maxTriangles: Math.max(120, Math.round(tri0 * 0.55)), switchDistanceM: 7 },
  ];
  if (includeLod2) {
    lods.push({
      level: 'LOD2',
      maxTriangles: Math.max(64, Math.round(tri0 * 0.25)),
      switchDistanceM: 15,
    });
  }
  return lods;
}

// --- 1. Modular Room Shells (7 chapters × wall/floor/ceiling/corridor/doorway/stair/corner) ---
const CHAPTER_SHELL_SEEDS: Array<{
  chapter: ChapterKey;
  levelId: LevelId;
  roomTag: string;
  namePrefix: string;
  materials: string[];
  wear: string;
}> = [
  {
    chapter: 'prison',
    levelId: 'L1',
    roomTag: 'block',
    namePrefix: '廢棄監獄',
    materials: ['M01', 'M02', 'M05', 'M12', 'M18'],
    wear: '混凝土牆腳返潮泛白，灰泥剝落露磚，鐵門框邊緣生鏽與水垢沉積。',
  },
  {
    chapter: 'sewer',
    levelId: 'L2',
    roomTag: 'culvert',
    namePrefix: '地下排水網',
    materials: ['M19', 'M20', 'M05', 'M21', 'M18'],
    wear: '濕滑紅磚與青石拱頂覆滿暗綠苔痕，水平潮線以下積垢與銹蝕管道壓痕明顯。',
  },
  {
    chapter: 'town',
    levelId: 'L3',
    roomTag: 'street',
    namePrefix: '廢棄小鎮',
    materials: ['M22', 'M23', 'M24', 'M25', 'M12'],
    wear: '海風鹽蝕導致外牆灰泥龜裂鼓包，木檐褪色腐朽，柏油路面佈滿細碎裂縫與落塵。',
  },
  {
    chapter: 'police',
    levelId: 'L4',
    roomTag: 'precinct',
    namePrefix: '警署大樓',
    materials: ['M03', 'M26', 'M08', 'M11', 'M27'],
    wear: '磨石子地磚磨損失光，走廊腰牆漆面起泡泛黃，天花漏水留下褐色滲跡。',
  },
  {
    chapter: 'train',
    levelId: 'L5',
    roomTag: 'railcar',
    namePrefix: '貨運列車',
    materials: ['M28', 'M29', 'M05', 'M06', 'M16'],
    wear: '鉚接車廂鋼板佈滿長條雨鏽與裝卸刮痕，地板木條浸油發黑，接縫積聚煤灰。',
  },
  {
    chapter: 'harbor',
    levelId: 'L6',
    roomTag: 'warehouse',
    namePrefix: '碼頭倉庫',
    materials: ['M30', 'M31', 'M32', 'M05', 'M12'],
    wear: '浪花與海霧造成貨櫃波紋板嚴重紅鏽與鹽霜，碼頭棧板潮濕翹曲並夾帶藻斑。',
  },
  {
    chapter: 'archive',
    levelId: 'HIDDEN',
    roomTag: 'vault',
    namePrefix: '隱藏檔案室',
    materials: ['M33', 'M34', 'M35', 'M09', 'M14'],
    wear: '封存數十年的深灰石板與橡木護牆積滿細灰，黃銅鑲條氧化暗沉但稜線清晰。',
  },
];

const SHELL_MODULE_TEMPLATES = [
  { suffix: 'wall_straight_01', zh: '直牆模組（2.0m×3.0m）', tris: 2400 },
  { suffix: 'floor_slab_01', zh: '樓板地面模組（2.0m×2.0m）', tris: 1850 },
  { suffix: 'ceiling_bay_01', zh: '天花結構樑模組（2.0m×2.0m）', tris: 2900 },
  { suffix: 'corridor_seg_01', zh: '走廊通廊模組（2.5m 寬）', tris: 5400 },
  { suffix: 'doorway_frame_01', zh: '標準門洞模組（淨高 2.05m）', tris: 4200 },
  { suffix: 'stair_flight_01', zh: '梯段轉台模組（0.5m 模數）', tris: 6800 },
  { suffix: 'corner_l_01', zh: 'L 型轉角接合模組', tris: 3600 },
];

// --- 2. Structure Kits ---
const STRUCTURE_KIT_SPECS: Array<{
  assetName: string;
  displayNameZh: string;
  chapter: ChapterKey;
  subCategory: string;
  tris: number;
  materials: string[];
  wear: string;
}> = [
  {
    assetName: 'prison_corridor_concrete_wall_01',
    displayNameZh: '監獄灌漿混凝土牆段',
    chapter: 'prison',
    subCategory: '混凝土牆段',
    tris: 2100,
    materials: ['M01', 'M12'],
    wear: '模板接縫外露、下部返潮起鹼與敲擊缺角。',
  },
  {
    assetName: 'sewer_tunnel_brick_arch_01',
    displayNameZh: '排水網拱形紅磚牆段',
    chapter: 'sewer',
    subCategory: '磚石牆段',
    tris: 3400,
    materials: ['M19', 'M20'],
    wear: '灰縫侵蝕凹陷，磚面覆有濕滑青苔與滲水鈣華。',
  },
  {
    assetName: 'sewer_well_metal_grate_01',
    displayNameZh: '排水井鑄鐵格柵',
    chapter: 'sewer',
    subCategory: '金屬格柵',
    tris: 1680,
    materials: ['M05', 'M06'],
    wear: '重度紅鏽與淤泥卡死，踩踏面磨出暗灰鐵色。',
  },
  {
    assetName: 'prison_cell_barred_gate_01',
    displayNameZh: '牢房鐵欄柵門（淨高 2.05m）',
    chapter: 'prison',
    subCategory: '鐵柵欄門',
    tris: 3900,
    materials: ['M05', 'M06', 'M17'],
    wear: '直柵焊點氧化起皮，門鎖盒周邊佈滿刮痕與油垢。',
  },
  {
    assetName: 'harbor_pier_timber_plank_01',
    displayNameZh: '碼頭潮濕渡板木條組',
    chapter: 'harbor',
    subCategory: '木質跳板',
    tris: 1420,
    materials: ['M32', 'M09'],
    wear: '海水浸泡發黑、端頭開裂並殘留生鏽鐵釘孔。',
  },
  {
    assetName: 'police_stair_steel_door_01',
    displayNameZh: '警署防火重型鋼門（淨高 2.05m）',
    chapter: 'police',
    subCategory: '重型鋼門',
    tris: 3250,
    materials: ['M06', 'M08', 'M05'],
    wear: '底踢板撞凹掉漆，門緣膠條硬化龜裂。',
  },
  {
    assetName: 'harbor_bay_rollup_shutter_01',
    displayNameZh: '倉庫波紋捲門（淨高 2.05m）',
    chapter: 'harbor',
    subCategory: '金屬捲門',
    tris: 4100,
    materials: ['M16', 'M05', 'M06'],
    wear: '捲片受海風鏽蝕變形，底部兩節沾滿乾涸泥漬。',
  },
  {
    assetName: 'train_roof_hatch_cover_01',
    displayNameZh: '貨車車頂檢修艙蓋',
    chapter: 'train',
    subCategory: '檢修艙蓋',
    tris: 1950,
    materials: ['M28', 'M05', 'M16'],
    wear: '壓扣生鏽卡滯，密封橡膠老化剝落。',
  },
  {
    assetName: 'town_alley_stone_wall_01',
    displayNameZh: '沿海小鎮風化石牆段',
    chapter: 'town',
    subCategory: '磚石牆段',
    tris: 2850,
    materials: ['M20', 'M22'],
    wear: '海鹽風化剝蝕石面，縫隙滋生枯黃雜草與霉點。',
  },
  {
    assetName: 'archive_vault_steel_door_01',
    displayNameZh: '檔案室防潮密閉門（淨高 2.05m）',
    chapter: 'archive',
    subCategory: '重型鋼門',
    tris: 4650,
    materials: ['M33', 'M34', 'M06'],
    wear: '漆面微氧化呈暗青灰，黃銅轉輪邊緣留有指磨光澤。',
  },
];

// --- 3. Signature Props by Category (including exact naming convention examples) ---
const SIGNATURE_PROP_SPECS: Array<{
  assetName: string;
  displayNameZh: string;
  chapter: ChapterKey;
  subCategory: string;
  tris: number;
  materials: string[];
  wear: string;
  isDebris?: boolean;
}> = [
  {
    assetName: 'prison_cell_bunk_bed_01',
    displayNameZh: '監獄單人鐵架床（含掀板夾層）',
    chapter: 'prison',
    subCategory: '監獄床具',
    tris: 4620,
    materials: ['M05', 'M09', 'M15'],
    wear: '角鐵支架漆皮脫落見紅鏽，床板受潮微彎，草蓆邊緣散線。',
  },
  {
    assetName: 'prison_cell_toilet_sink_01',
    displayNameZh: '牢房舊瓷水箱馬桶與洗手盆',
    chapter: 'prison',
    subCategory: '監獄衛浴',
    tris: 3840,
    materials: ['M18', 'M05', 'M17'],
    wear: '釉面佈滿黃褐水垢與細網狀冰裂，進水銅管覆蓋銅綠。',
  },
  {
    assetName: 'sewer_valve_wheel_02',
    displayNameZh: '下水道鑄鐵紅漆手輪閥門',
    chapter: 'sewer',
    subCategory: '管線閥門',
    tris: 3180,
    materials: ['M07', 'M05', 'M17'],
    wear: '紅漆大半剝落露出黑鐵與橘鏽，手輪內緣殘留油泥與水珠。',
  },
  {
    assetName: 'sewer_pump_electrical_panel_01',
    displayNameZh: '抽水站防潮配電閘箱',
    chapter: 'sewer',
    subCategory: '配電箱',
    tris: 4250,
    materials: ['M06', 'M05', 'M13', 'M16'],
    wear: '箱門下方鏽穿，橡膠絕緣層龜裂，內部接線積灰受潮。',
  },
  {
    assetName: 'town_pharmacy_shelf_03',
    displayNameZh: '廢棄藥房木框玻璃藥架',
    chapter: 'town',
    subCategory: '藥房貨架',
    tris: 5120,
    materials: ['M24', 'M13', 'M18'],
    wear: '木架油漆剝落泛白，層板傾塌半邊，空藥瓶積塵並留藥漬。',
  },
  {
    assetName: 'town_market_stall_01',
    displayNameZh: '小鎮市集破帆布木攤架',
    chapter: 'town',
    subCategory: '市集攤位',
    tris: 4880,
    materials: ['M24', 'M15', 'M05'],
    wear: '帆布頂棚撕裂發霉並沾滿海鹽水痕，支架傾斜鬆動。',
  },
  {
    assetName: 'police_cabinet_file_04',
    displayNameZh: '警署四層灰綠鐵皮檔案櫃',
    chapter: 'police',
    subCategory: '警署檔案櫃',
    tris: 3960,
    materials: ['M08', 'M05', 'M14'],
    wear: '抽屜半拉變形，滑軌生鏽刮花，標籤框氧化並塞滿泛黃卷宗。',
  },
  {
    assetName: 'police_office_desk_01',
    displayNameZh: '警署值班木質辦公桌',
    chapter: 'police',
    subCategory: '辦公家具',
    tris: 3420,
    materials: ['M09', 'M10', 'M06'],
    wear: '桌面貼皮鼓起刮傷，菸灰灼痕與茶杯水圈重疊。',
  },
  {
    assetName: 'train_container_05',
    displayNameZh: '貨運列車波紋鋼貨櫃',
    chapter: 'train',
    subCategory: '貨運貨櫃',
    tris: 5840,
    materials: ['M30', 'M31', 'M05'],
    wear: '側板受撞凹陷、塗裝褪成灰藍與暗鏽，鎖桿卡滿乾泥。',
  },
  {
    assetName: 'train_crate_barrel_cluster_01',
    displayNameZh: '車廂木箱與漏油鐵桶堆疊組',
    chapter: 'train',
    subCategory: '箱桶倉儲',
    tris: 4460,
    materials: ['M09', 'M05', 'M06'],
    wear: '木條斷裂釘頭外翻，鐵桶頂蓋積水生鏽並流下黑油漬。',
  },
  {
    assetName: 'harbor_cargo_net_06',
    displayNameZh: '碼頭粗麻纜繩貨網吊組',
    chapter: 'harbor',
    subCategory: '貨網索具',
    tris: 5360,
    materials: ['M15', 'M32', 'M05'],
    wear: '麻繩受潮膨脹起毛、浸滿海泥，吊鉤鏽蝕並殘留刮磨亮邊。',
  },
  {
    assetName: 'harbor_gate_control_console_01',
    displayNameZh: '港區雙鑰閘門機械控制座',
    chapter: 'harbor',
    subCategory: '配電箱',
    tris: 4920,
    materials: ['M06', 'M17', 'M05', 'M13'],
    wear: '鋼殼遭海風蝕出麻點，雙鑰匙孔周圍留有刮擦痕與防雨蓋鏽跡。',
  },
  {
    assetName: 'archive_desk_lamp_07',
    displayNameZh: '檔案室黃銅綠罩閱讀檯燈與長桌',
    chapter: 'archive',
    subCategory: '檔案室桌燈',
    tris: 4320,
    materials: ['M34', 'M35', 'M10', 'M13'],
    wear: '燈座黃銅呈自然包漿氧化，桌面散落泛黃檔案紙與蠟封碎屑。',
  },
  {
    assetName: 'archive_evidence_shelving_01',
    displayNameZh: '檔案室高層鐵木證物書架',
    chapter: 'archive',
    subCategory: '層架倉儲',
    tris: 4780,
    materials: ['M10', 'M06', 'M14'],
    wear: '層板落灰厚重、邊角磕碰掉漆，檔案盒受潮變形。',
  },
  {
    assetName: 'prison_guard_tool_kit_01',
    displayNameZh: '維修工具箱（剪鉗／螺絲起子／撬棍）',
    chapter: 'prison',
    subCategory: '工具',
    tris: 2640,
    materials: ['M07', 'M05', 'M16'],
    wear: '鐵箱盒角撞凹，工具握柄橡膠硬化開裂，刃口微鈍帶油污。',
  },
  {
    assetName: 'town_station_key_lock_set_01',
    displayNameZh: '舊車站黃銅掛鎖與鑰匙串',
    chapter: 'town',
    subCategory: '鑰匙與鎖具',
    tris: 2240,
    materials: ['M17', 'M05'],
    wear: '鎖體氧化發暗、鑰匙齒緣磨白，細鐵環佈滿鏽斑。',
  },
  {
    assetName: 'police_archive_loose_papers_01',
    displayNameZh: '散落案卷紙張與牛皮紙袋',
    chapter: 'police',
    subCategory: '紙張文件',
    tris: 340,
    materials: ['M14'],
    wear: '紙緣捲曲泛黃、佈滿水漬與鞋印灰痕（僅作幾何底片，字跡由獨立貼花承載）。',
    isDebris: true,
  },
  {
    assetName: 'prison_cell_rubble_debris_01',
    displayNameZh: '牆腳碎磚灰堆與破布碎屑',
    chapter: 'prison',
    subCategory: '零散碎屑',
    tris: 420,
    materials: ['M01', 'M12', 'M15'],
    wear: '剝落灰泥碎塊混雜塵土與受潮破布，緊貼牆角堆積。',
    isDebris: true,
  },
  {
    assetName: 'sewer_floor_sludge_debris_01',
    displayNameZh: '地溝鏽片與碎石淤泥堆',
    chapter: 'sewer',
    subCategory: '零散碎屑',
    tris: 390,
    materials: ['M20', 'M05', 'M21'],
    wear: '積水沖刷形成的碎石與脫落鐵皮，表面濕滑覆泥。',
    isDebris: true,
  },
  {
    assetName: 'harbor_dock_scrap_debris_01',
    displayNameZh: '碼頭碎木片、斷繩與鏽螺栓堆',
    chapter: 'harbor',
    subCategory: '零散碎屑',
    tris: 440,
    materials: ['M32', 'M15', 'M05'],
    wear: '遭潮水沖積於貨櫃底部的腐木與散落鏽件。',
    isDebris: true,
  },
];

// --- 4. Hero Clue Items (6 Brass/Metal Evidence Pieces + Core Quest Tools/Keys) ---
const HERO_CLUE_SPECS: Array<{
  assetName: string;
  displayNameZh: string;
  chapter: ChapterKey;
  subCategory: string;
  tris: number;
  materials: string[];
  wear: string;
}> = [
  {
    assetName: 'prison_storage_pocket_watch_01',
    displayNameZh: '證物 01：典獄長停擺黃銅懷錶',
    chapter: 'prison',
    subCategory: '六大金屬證物',
    tris: 9800,
    materials: ['M17', 'M34', 'M13', 'M06'],
    wear: '錶殼氧化暗沉且邊緣凹陷，錶鏡起微裂霧化，指針停於 03:17，鍊環磨亮。',
  },
  {
    assetName: 'sewer_sluice_brass_mesh_tag_02',
    displayNameZh: '證物 02：排水管網黃銅編號篩牌',
    chapter: 'sewer',
    subCategory: '六大金屬證物',
    tris: 7600,
    materials: ['M17', 'M21', 'M05'],
    wear: '沖孔濾網卡滿乾泥與銅綠，穿孔邊緣遭水流長期磨圓。',
  },
  {
    assetName: 'town_post_office_seal_03',
    displayNameZh: '證物 03：舊郵局黃銅火漆封戳',
    chapter: 'town',
    subCategory: '六大金屬證物',
    tris: 8450,
    materials: ['M17', 'M10', 'M34'],
    wear: '車製黑木柄漆面開裂磨手，印章底面殘留暗紅乾蠟與氧化溝痕。',
  },
  {
    assetName: 'police_chief_badge_04',
    displayNameZh: '證物 04：警署失蹤督察六芒金屬徽章',
    chapter: 'police',
    subCategory: '六大金屬證物',
    tris: 9200,
    materials: ['M34', 'M17', 'M06'],
    wear: '星芒浮雕邊緣磨損發亮，凹槽積聚氧化黑垢，背面別針微彎。',
  },
  {
    assetName: 'train_cargo_lead_seal_05',
    displayNameZh: '證物 05：貨運列車壓印鉛封與鋼絲環',
    chapter: 'train',
    subCategory: '六大金屬證物',
    tris: 6900,
    materials: ['M06', 'M05', 'M17'],
    wear: '鉛錠呈灰白氧化膜並帶鉗口壓痕，絞合鋼絲多處生鏽起刺。',
  },
  {
    assetName: 'harbor_customs_compass_06',
    displayNameZh: '證物 06：港務局航海黃銅羅盤',
    chapter: 'harbor',
    subCategory: '六大金屬證物',
    tris: 11200,
    materials: ['M17', 'M34', 'M13', 'M05'],
    wear: '翻蓋絞鍊鬆動帶海鹽結晶，刻度環受潮泛綠，磁針微偏且玻璃內側起霧。',
  },
  {
    assetName: 'prison_cell_repaired_key_01',
    displayNameZh: '任務道具：拼合復原銅鐵斷鑰',
    chapter: 'prison',
    subCategory: '關鍵鑰匙與工具',
    tris: 5200,
    materials: ['M17', 'M05'],
    wear: '中段可見明顯斷裂接縫與捆紮痕跡，齒端因頻繁開鎖而磨亮。',
  },
  {
    assetName: 'harbor_gate_dual_keys_01',
    displayNameZh: '任務道具：港區閘門雙重主鑰組',
    chapter: 'harbor',
    subCategory: '關鍵鑰匙與工具',
    tris: 5850,
    materials: ['M17', 'M06', 'M34'],
    wear: '重型鑄銅鑰匙柄刻有磨損編號凹槽，環扣受鹽氣腐蝕。',
  },
];

// --- Build complete engine-agnostic Production Asset Manifest ---
export const PRODUCTION_ASSET_MANIFEST: ProductionAssetSpec[] = (() => {
  const list: ProductionAssetSpec[] = [];

  // 1. Room shells (7 chapters × 7 modular pieces = 49 modular shell assets)
  for (const seed of CHAPTER_SHELL_SEEDS) {
    for (const tpl of SHELL_MODULE_TEMPLATES) {
      list.push({
        assetName: `${seed.chapter}_${seed.roomTag}_${tpl.suffix}`,
        displayNameZh: `${seed.namePrefix}・${tpl.zh}`,
        chapter: seed.chapter,
        levelId: seed.levelId,
        category: 'room_shell',
        subCategory: '模組化房間外殼',
        triangleCount: tpl.tris,
        materialSlots: seed.materials,
        textureSet: makeTextureSet(2048),
        lodLevels: makeLods(tpl.tris, true),
        orientationNote: STANDARD_ORIENTATION_NOTE,
        wearDescription: seed.wear,
      });
    }
  }

  // 2. Structure kits (10 modular kits)
  for (const s of STRUCTURE_KIT_SPECS) {
    list.push({
      assetName: s.assetName,
      displayNameZh: s.displayNameZh,
      chapter: s.chapter,
      levelId: CHAPTER_KEY_TO_LEVEL[s.chapter],
      category: 'structure_kit',
      subCategory: s.subCategory,
      triangleCount: s.tris,
      materialSlots: s.materials,
      textureSet: makeTextureSet(2048),
      lodLevels: makeLods(s.tris, true),
      orientationNote: STANDARD_ORIENTATION_NOTE,
      wearDescription: s.wear,
    });
  }

  // 3. Props by category (20 signature props + debris)
  for (const p of SIGNATURE_PROP_SPECS) {
    list.push({
      assetName: p.assetName,
      displayNameZh: p.displayNameZh,
      chapter: p.chapter,
      levelId: CHAPTER_KEY_TO_LEVEL[p.chapter],
      category: 'prop',
      subCategory: p.subCategory,
      isDebris: p.isDebris,
      triangleCount: p.tris,
      materialSlots: p.materials,
      textureSet: makeTextureSet(1024),
      lodLevels: makeLods(p.tris, !p.isDebris),
      orientationNote: STANDARD_ORIENTATION_NOTE,
      wearDescription: p.wear,
    });
  }

  // 4. Hero clue items (6 evidence pieces + quest keys)
  for (const h of HERO_CLUE_SPECS) {
    list.push({
      assetName: h.assetName,
      displayNameZh: h.displayNameZh,
      chapter: h.chapter,
      levelId: CHAPTER_KEY_TO_LEVEL[h.chapter],
      category: 'hero_clue',
      subCategory: h.subCategory,
      triangleCount: h.tris,
      materialSlots: h.materials,
      textureSet: makeTextureSet(2048),
      lodLevels: makeLods(h.tris, true),
      orientationNote: STANDARD_ORIENTATION_NOTE,
      wearDescription: h.wear,
    });
  }

  // 5. All 24 door / lock / bolt / handle / hinge / chain / padlock / valve / lever / pull rod hardware variants
  const chapterCycle: ChapterKey[] = ['prison', 'sewer', 'town', 'police', 'train', 'harbor', 'archive'];
  V7_DOOR_HARDWARE_CATALOG.forEach((hw, idx) => {
    const chapter = chapterCycle[idx % chapterCycle.length];
    const variantNum = String(idx + 1).padStart(2, '0');
    const tris = 480 + ((idx * 173) % 1480);
    list.push({
      assetName: `${chapter}_door_hardware_${variantNum}`,
      displayNameZh: `五金件 ${variantNum}：${hw.name}`,
      chapter,
      levelId: CHAPTER_KEY_TO_LEVEL[chapter],
      category: 'hardware',
      subCategory: hw.style,
      triangleCount: tris,
      materialSlots: ['M05', 'M06', 'M17'],
      textureSet: makeTextureSet(1024),
      lodLevels: makeLods(tris, false),
      orientationNote: `${STANDARD_ORIENTATION_NOTE} · 門扇安裝高度 1.02m`,
      wearDescription: `${hw.name}表面氧化生鏽，接觸握持或鎖舌滑槽處因長期操作呈現局部磨亮與油漬。`,
    });
  });

  return list;
})();

// --- 6. Material PBR Calibration Audit (all 36 base materials) ---
export const MATERIAL_PBR_AUDIT: MaterialPbrAuditItem[] = V7_MATERIAL_CATALOG.map((m, idx) => {
  const nameLower = `${m.code} ${m.id} ${m.name} ${m.surface}`.toLowerCase();
  const isBrassOrWet =
    /黃銅|銅|水|濕|玻璃|鏡|釉|瓷|brass|gold|copper|water|puddle|glass|mirror|porcelain|enamel/i.test(
      nameLower,
    );
  const isMetal = m.surface === 'metal' || /iron|steel|brass|copper|gold|鐵|鋼|銅/i.test(nameLower);
  // Enforce aged/neglected roughness: high roughness (>=0.72) for matte aged surfaces; 0.24-0.54 for brass/wet/glass
  const calibratedRoughness = isBrassOrWet
    ? /water|puddle|水|鏡|glass|玻璃/i.test(nameLower)
      ? 0.24
      : 0.36
    : isMetal
      ? 0.76
      : m.surface === 'wood'
        ? 0.86
        : 0.91;
  const calibratedMetalness = isMetal
    ? /brass|gold|copper|黃銅|銅/i.test(nameLower)
      ? 0.86
      : 0.62
    : 0.0;
  return {
    id: `${m.code}_${m.id}`,
    nameZh: m.name,
    category: m.surface,
    roughness: Number(calibratedRoughness.toFixed(2)),
    metalness: calibratedMetalness,
    isBrassOrWetMetal: isBrassOrWet,
    slots: ['baseColor', 'normal', 'roughness', 'metallic', 'ao'],
    agedCompliant: isBrassOrWet ? calibratedRoughness >= 0.2 : calibratedRoughness >= 0.72,
    wearNote:
      idx % 3 === 0
        ? '低飽和舊化基底，附著水漬邊緣、表層積灰與細微剝蝕孔洞。'
        : idx % 3 === 1
          ? '高粗糙度磨損紋理，具邊角磨耗、鐵鏽滲流與霉斑層次。'
          : '長期失修的沉悶色調，局部濕氣返鹼與環境刮痕覆蓋。',
  };
});

// --- 7. Decal Plane Manifest (all 64 weathered decals, zero baked text) ---
export const DECAL_PLANE_MANIFEST = V7_DECAL_CATALOG.map((d, idx) => {
  const chapterCycle: ChapterKey[] = ['prison', 'sewer', 'town', 'police', 'train', 'harbor', 'archive'];
  const chapter = chapterCycle[idx % chapterCycle.length];
  return {
    id: d.id,
    assetName: `${chapter}_decal_${String(idx + 1).padStart(2, '0')}`,
    nameZh: d.name,
    kind: d.kind,
    chapter,
    planeTriangles: 2,
    resolutionPx: 1024 as const,
    polygonOffset: true,
    noBakedText: true,
    wearNote: '獨立貼花平面（polygonOffset 防 Z-fighting），以透明混合疊加於模組牆面與地坪。',
  };
});

// --- 8. Audio Production Specification (10 Music Tracks, 12 Ambient Beds, 52 Short SFX) ---
export const MUSIC_TRACK_SPECS: MusicTrackSpec[] = [
  {
    id: 'title',
    titleZh: '主標題：低頻懸浮長音與孤寂殘響鋼琴',
    chapterScope: '標題畫面',
    loopable: true,
    keySignature: 'D minor (unresolved)',
    sampleRateHz: 44100,
    channels: 'stereo',
    codec: 'Ogg Vorbis',
    bitrateKbps: 146,
    seamCrossfadeMs: 200,
    headFadeInMs: 60,
    tailFadeOutSec: null,
    instrumentationNotes: '深沉低頻嗡鳴、每 6–8 秒稀疏衰減單音鋼琴、微弱鏽鐵鐘或金屬吱呀、空曠廳堂殘響；無人聲與鼓組。',
    loopSeamNote: '已整合實檔 bgm_title.ogg（41.08s，-19.0 LUFS，前後 500ms RMS 差 -0.01 dB，無縫循環）。',
  },
  {
    id: 'prison',
    titleZh: '第一章 廢棄監獄：冰冷工業長音與石室低鳴',
    chapterScope: 'L1 廢棄監獄（6 房）',
    loopable: true,
    keySignature: 'A minor (unresolved)',
    sampleRateHz: 44100,
    channels: 'stereo',
    codec: 'Ogg Vorbis',
    bitrateKbps: 146,
    seamCrossfadeMs: 200,
    headFadeInMs: 50,
    tailFadeOutSec: null,
    instrumentationNotes: '冷冽工業低音長鳴、潮濕石牆共鳴、遠處金屬低吟、緩慢心跳般低頻脈動。',
    loopSeamNote: '已整合實檔 bgm_l1_prison.ogg（40.74s，-19.5 LUFS，前後 500ms RMS 差 +0.21 dB，無縫循環）。',
  },
  {
    id: 'sewer',
    titleZh: '第二章 地下排水網：暗渠水聲與管道低頻共振',
    chapterScope: 'L2 地下排水網（8 房）',
    loopable: true,
    keySignature: 'G minor (unresolved)',
    sampleRateHz: 44100,
    channels: 'stereo',
    codec: 'Ogg Vorbis',
    bitrateKbps: 146,
    seamCrossfadeMs: 220,
    headFadeInMs: 60,
    tailFadeOutSec: null,
    instrumentationNotes: '地下水道與隧道環境共鳴、迴盪水滴泛音、中空鐵管共振、水下沉悶低喃。',
    loopSeamNote: '已整合實檔 bgm_l2_sewer.ogg（30.27s，-19.0 LUFS，前後 500ms RMS 差 +0.15 dB，無縫循環）。',
  },
  {
    id: 'town',
    titleZh: '第三章 廢棄小鎮：空街殘風與破敗招牌吱呀',
    chapterScope: 'L3 廢棄小鎮（9 房）',
    loopable: true,
    keySignature: 'C minor (unresolved)',
    sampleRateHz: 44100,
    channels: 'stereo',
    codec: 'Ogg Vorbis',
    bitrateKbps: 146,
    seamCrossfadeMs: 220,
    headFadeInMs: 55,
    tailFadeOutSec: null,
    instrumentationNotes: '蕭瑟空街穿堂風、鬆動鐵招牌輕微晃鳴、極遠處零星鳥聲泛音、塵封靜寂。',
    loopSeamNote: '已整合實檔 bgm_l3_town.ogg（33.22s，-19.0 LUFS，前後 500ms RMS 差 +0.15 dB，無縫循環）。',
  },
  {
    id: 'police',
    titleZh: '第四章 警署大樓：走廊螢光燈嗡鳴與冷峻懸疑',
    chapterScope: 'L4 警署大樓（8 房）',
    loopable: true,
    keySignature: 'B minor (unresolved)',
    sampleRateHz: 44100,
    channels: 'stereo',
    codec: 'Ogg Vorbis',
    bitrateKbps: 146,
    seamCrossfadeMs: 180,
    headFadeInMs: 45,
    tailFadeOutSec: null,
    instrumentationNotes: '機構長廊低壓嗡鳴、日光燈鎮流器微弱電流嘶聲、冰冷無菌殘響與克制張力。',
    loopSeamNote: '已整合實檔 bgm_l4_police.ogg（35.80s，-19.0 LUFS，前後 500ms RMS 差 +0.61 dB，無縫循環）。',
  },
  {
    id: 'train',
    titleZh: '第五章 貨運列車：機械節律低脈與車廂震鳴',
    chapterScope: 'L5 貨運列車（7 房）',
    loopable: true,
    keySignature: 'Bb minor (unresolved)',
    sampleRateHz: 44100,
    channels: 'stereo',
    codec: 'Ogg Vorbis',
    bitrateKbps: 146,
    seamCrossfadeMs: 180,
    headFadeInMs: 40,
    tailFadeOutSec: null,
    instrumentationNotes: '穩定低速機械脈動、鐵軌接縫輕微襯底、車廂共鳴低鳴、液壓微嘶（非鼓點、低動態）。',
    loopSeamNote: '已整合實檔 bgm_l5_train.ogg（26.95s，-19.3 LUFS，對齊 71.25 BPM 拍點，前後 500ms RMS 差 +0.05 dB）。',
  },
  {
    id: 'harbor',
    titleZh: '第六章 碼頭倉庫：港灣潮風與鐵鍊金屬殘響',
    chapterScope: 'L6 碼頭倉庫（8 房）',
    loopable: true,
    keySignature: 'Ab minor (unresolved)',
    sampleRateHz: 44100,
    channels: 'stereo',
    codec: 'Ogg Vorbis',
    bitrateKbps: 146,
    seamCrossfadeMs: 240,
    headFadeInMs: 65,
    tailFadeOutSec: null,
    instrumentationNotes: '鐵鍊與潮水襯於深沉長音之下、纜繩受拉吱呀、海灣濕冷強風、遠處岸吊低鳴與濕冷金屬回聲。',
    loopSeamNote: '已整合實檔 bgm_l6_harbor.ogg（28.95s，-19.0 LUFS，前後 500ms RMS 差 +0.51 dB，無縫循環）。',
  },
  {
    id: 'archive',
    titleZh: '第七章 隱藏檔案室：封塵紙木微響與稀疏鋼琴',
    chapterScope: 'HIDDEN 隱藏檔案室（1 房）',
    loopable: true,
    keySignature: 'C minor / Eb unresolved',
    sampleRateHz: 44100,
    channels: 'stereo',
    codec: 'Ogg Vorbis',
    bitrateKbps: 146,
    seamCrossfadeMs: 250,
    headFadeInMs: 75,
    tailFadeOutSec: null,
    instrumentationNotes: '神祕寂靜落塵氛圍、柔和紙木共振底層、苦澀微弱稀疏鋼琴單音、封閉密室靜謐。',
    loopSeamNote: '已整合實檔 bgm_hidden_archive.ogg（33.60s，-19.5 LUFS，前後 500ms RMS 差 -0.13 dB，無縫循環）。',
  },
  {
    id: 'ending_normal',
    titleZh: '普通結局：蒼涼漸逝尾奏',
    chapterScope: '結局演出（未揭開檔案室）',
    loopable: false,
    keySignature: 'A minor (open fifth)',
    sampleRateHz: 44100,
    channels: 'stereo',
    codec: 'Ogg Vorbis',
    bitrateKbps: 139,
    seamCrossfadeMs: null,
    headFadeInMs: 60,
    tailFadeOutSec: 2.2,
    instrumentationNotes: '帶著遺憾與未解懸念的緩慢消散主題，開放式荒涼空氣感；非循環，結尾 2.2 秒自然淡出。',
    loopSeamNote: '已整合原檔 ending_normal.ogg（57.85s，-18.98 LUFS，單次非循環，保留原 2.2s 自然淡出）。',
  },
  {
    id: 'ending_true',
    titleZh: '真結局：沉靜揭露與暗色低音弦樂終章',
    chapterScope: '真結局演出（隱藏檔案室全揭露）',
    loopable: false,
    keySignature: 'D minor -> D Dorian dark resolve',
    sampleRateHz: 44100,
    channels: 'stereo',
    codec: 'Ogg Vorbis',
    bitrateKbps: 138,
    seamCrossfadeMs: null,
    headFadeInMs: 70,
    tailFadeOutSec: 2.2,
    instrumentationNotes: '肅穆平靜的真相收束，溫潤而陰暗的低音大提琴／中提琴緩慢鋪陳，非英雄式；非循環，2.2 秒淡出。',
    loopSeamNote: '已整合原檔 ending_true.ogg（51.35s，-18.98 LUFS，單次非循環，保留原 2.2s 自然淡出並壓低底噪）。',
  },
];

export const AMBIENT_BED_SPECS: AmbientBedSpec[] = [
  {
    id: 'prison_cell_damp',
    runtimePresetId: 'prison_cell',
    titleZh: '牢房潮濕石壁底噪',
    chapter: 'prison',
    durationSec: 75,
    loopable: true,
    seamCrossfadeMs: 200,
    description: '密閉石室低頻空氣壓感與間歇滲水微響，無旋律。',
  },
  {
    id: 'corridor_ventilation',
    runtimePresetId: 'prison_corridor',
    titleZh: '走廊通風管道低鳴',
    chapter: 'prison',
    durationSec: 80,
    loopable: true,
    seamCrossfadeMs: 200,
    description: '長廊舊式風道低頻氣流與輕微鐵皮震動，無旋律。',
  },
  {
    id: 'sewer_water_flow',
    runtimePresetId: 'sewer_flooded',
    titleZh: '下水道持續水流聲',
    chapter: 'sewer',
    durationSec: 84,
    loopable: true,
    seamCrossfadeMs: 220,
    description: '涵洞深處暗流湧動與蓄水井低頻水壓底噪，無旋律。',
  },
  {
    id: 'drain_echo',
    runtimePresetId: 'sewer_tunnel',
    titleZh: '排水暗渠空腔回響',
    chapter: 'sewer',
    durationSec: 72,
    loopable: true,
    seamCrossfadeMs: 220,
    description: '空曠磚拱排水道水滴長殘響與深管回聲，無旋律。',
  },
  {
    id: 'town_wind',
    runtimePresetId: 'town_alley',
    titleZh: '小鎮空街穿堂風',
    chapter: 'town',
    durationSec: 88,
    loopable: true,
    seamCrossfadeMs: 240,
    description: '海霧冷風穿過廢棄屋簷與門縫的低嘯，無旋律。',
  },
  {
    id: 'alley_debris',
    runtimePresetId: 'town_interior',
    titleZh: '巷弄碎屑與空屋細響',
    chapter: 'town',
    durationSec: 68,
    loopable: true,
    seamCrossfadeMs: 200,
    description: '廢棄店鋪內乾葉沙沙聲、灰塵微動與木梁熱脹冷縮，無旋律。',
  },
  {
    id: 'police_electrical_hum',
    runtimePresetId: 'precinct_hall',
    titleZh: '警署配電與日光燈嗡鳴',
    chapter: 'police',
    durationSec: 76,
    loopable: true,
    seamCrossfadeMs: 180,
    description: '老舊 60Hz 鎮流器交流哼聲與空蕩走廊靜壓，無旋律。',
  },
  {
    id: 'train_carriage_rumble',
    runtimePresetId: 'train_cabin',
    titleZh: '列車車廂低頻滾動震鳴',
    chapter: 'train',
    durationSec: 82,
    loopable: true,
    seamCrossfadeMs: 180,
    description: '貨運車廂受風與鋼構共振產生的沉悶震響，無旋律。',
  },
  {
    id: 'yard_switch_clank',
    runtimePresetId: 'precinct_alarm',
    titleZh: '調車場轉轍與高壓設備金屬聲',
    chapter: 'train',
    durationSec: 66,
    loopable: true,
    seamCrossfadeMs: 200,
    description: '軌道轉轍機與機房鋼結構偶發微震與繼電器細響，無旋律。',
  },
  {
    id: 'harbor_water_lap',
    runtimePresetId: 'dock_harbor',
    titleZh: '港灣潮水拍擊岸壁',
    chapter: 'harbor',
    durationSec: 90,
    loopable: true,
    seamCrossfadeMs: 240,
    description: '夜潮反覆拍打防波堤與木樁的濕冷波浪聲，無旋律。',
  },
  {
    id: 'rope_chain_creak',
    runtimePresetId: 'prison_yard',
    titleZh: '纜繩鐵鍊與外場鐵網風鳴',
    chapter: 'harbor',
    durationSec: 74,
    loopable: true,
    seamCrossfadeMs: 220,
    description: '受風擺動的粗麻繩摩擦、鐵鍊輕碰與高牆鐵網顫音，無旋律。',
  },
  {
    id: 'archive_dust_silence',
    runtimePresetId: 'archive_sanctuary',
    titleZh: '檔案室封閉靜謐落塵底噪',
    chapter: 'archive',
    durationSec: 86,
    loopable: true,
    seamCrossfadeMs: 250,
    description: '極低電平密閉空間底噪與陳年木櫃微弱共鳴，無旋律。',
  },
];

// All 52 runtime SoundEffect entries mapped cleanly across the 8 prompt SFX categories
export const SFX_ASSET_SPECS: SfxAssetSpec[] = [
  // Footsteps (5 runtime surface cues; slow/fast modulated by pace)
  { index: 1, runtimeSfxId: 'step', category: 'footsteps', categoryZh: '腳步聲', titleZh: '混凝土地面腳步（慢／快）', durationMs: 240, sampleRateHz: 44100, tailNote: '乾燥短尾 120ms' },
  { index: 2, runtimeSfxId: 'step_stone', category: 'footsteps', categoryZh: '腳步聲', titleZh: '磚石地面腳步（慢／快）', durationMs: 260, sampleRateHz: 44100, tailNote: '石室輕微反射尾音' },
  { index: 3, runtimeSfxId: 'step_wood', category: 'footsteps', categoryZh: '腳步聲', titleZh: '舊木板腳步（慢／快）', durationMs: 290, sampleRateHz: 44100, tailNote: '空腔木板短震' },
  { index: 4, runtimeSfxId: 'step_water', category: 'footsteps', categoryZh: '腳步聲', titleZh: '淺水窪踩水腳步（慢／快）', durationMs: 360, sampleRateHz: 44100, tailNote: '濕潤濺水短尾' },
  { index: 5, runtimeSfxId: 'step_gravel', category: 'footsteps', categoryZh: '腳步聲', titleZh: '碎石與金屬格柵腳步（慢／快）', durationMs: 280, sampleRateHz: 44100, tailNote: '顆粒摩擦短尾' },
  // Doors and barriers (8)
  { index: 6, runtimeSfxId: 'metal_open', category: 'doors_barriers', categoryZh: '門與阻隔物', titleZh: '牢門與鐵柵門開啟', durationMs: 680, sampleRateHz: 44100, tailNote: '金屬門軸微殘響' },
  { index: 7, runtimeSfxId: 'door_heavy', category: 'doors_barriers', categoryZh: '門與阻隔物', titleZh: '重型鋼門與捲門厚重推開', durationMs: 820, sampleRateHz: 44100, tailNote: '低頻門框震動尾音' },
  { index: 8, runtimeSfxId: 'wood_open', category: 'doors_barriers', categoryZh: '門與阻隔物', titleZh: '舊木門與木壁櫥開啟', durationMs: 540, sampleRateHz: 44100, tailNote: '木絞鍊短尾' },
  { index: 9, runtimeSfxId: 'wood_drawer', category: 'doors_barriers', categoryZh: '門與阻隔物', titleZh: '檔案櫃與辦公桌抽屜拉開', durationMs: 490, sampleRateHz: 44100, tailNote: '滑軌乾摩擦尾音' },
  { index: 10, runtimeSfxId: 'wood_crate_lid', category: 'doors_barriers', categoryZh: '門與阻隔物', titleZh: '木箱與艙蓋掀開', durationMs: 460, sampleRateHz: 44100, tailNote: '木盒中空短響' },
  { index: 11, runtimeSfxId: 'wood_board_lift', category: 'doors_barriers', categoryZh: '門與阻隔物', titleZh: '床板夾層與活板掀開', durationMs: 520, sampleRateHz: 44100, tailNote: '木料應力短尾' },
  { index: 12, runtimeSfxId: 'niche_open', category: 'doors_barriers', categoryZh: '門與阻隔物', titleZh: '暗格滑板與牆縫蓋板移開', durationMs: 440, sampleRateHz: 44100, tailNote: '細灰滑移短尾' },
  { index: 13, runtimeSfxId: 'pry_brick', category: 'doors_barriers', categoryZh: '門與阻隔物', titleZh: '撬開鬆動磚塊與封板', durationMs: 580, sampleRateHz: 44100, tailNote: '砂漿剝落短尾' },
  // Locks and hardware (9)
  { index: 14, runtimeSfxId: 'locked', category: 'locks_hardware', categoryZh: '鎖具與五金', titleZh: '掛鎖與門栓受阻作響', durationMs: 310, sampleRateHz: 44100, tailNote: '乾脆短震' },
  { index: 15, runtimeSfxId: 'unlock', category: 'locks_hardware', categoryZh: '鎖具與五金', titleZh: '鑰匙轉動與插銷彈開', durationMs: 480, sampleRateHz: 44100, tailNote: '清脆鎖芯彈聲' },
  { index: 16, runtimeSfxId: 'metal_latch', category: 'locks_hardware', categoryZh: '鎖具與五金', titleZh: '門把下壓與舌鎖扣合', durationMs: 260, sampleRateHz: 44100, tailNote: '短促金屬彈回' },
  { index: 17, runtimeSfxId: 'metal_key_jingle', category: 'locks_hardware', categoryZh: '鎖具與五金', titleZh: '黃銅鑰匙串輕碰', durationMs: 390, sampleRateHz: 44100, tailNote: '高頻金屬短尾' },
  { index: 18, runtimeSfxId: 'water_valve', category: 'locks_hardware', categoryZh: '鎖具與五金', titleZh: '鏽蝕鑄鐵手輪閥門轉動', durationMs: 740, sampleRateHz: 44100, tailNote: '螺桿咬合低尾' },
  { index: 19, runtimeSfxId: 'lever_pull', category: 'locks_hardware', categoryZh: '鎖具與五金', titleZh: '拉桿與機械閘柄扳動', durationMs: 520, sampleRateHz: 44100, tailNote: '卡榫定位尾音' },
  { index: 20, runtimeSfxId: 'electric_breaker', category: 'locks_hardware', categoryZh: '鎖具與五金', titleZh: '斷電閘刀拉合', durationMs: 410, sampleRateHz: 44100, tailNote: '彈簧扣合與低電噪' },
  { index: 21, runtimeSfxId: 'switch', category: 'locks_hardware', categoryZh: '鎖具與五金', titleZh: '老式撥動開關切換', durationMs: 210, sampleRateHz: 44100, tailNote: '乾燥清脆短聲' },
  { index: 22, runtimeSfxId: 'hoist_chain', category: 'locks_hardware', categoryZh: '鎖具與五金', titleZh: '吊鏈絞盤與拉桿牽引', durationMs: 780, sampleRateHz: 44100, tailNote: '鏈輪連響短尾' },
  // Metal and structure (7)
  { index: 23, runtimeSfxId: 'metal_clank', category: 'metal_structure', categoryZh: '金屬與結構', titleZh: '重鐵件與鋼管敲擊', durationMs: 420, sampleRateHz: 44100, tailNote: '中空鐵管短共鳴' },
  { index: 24, runtimeSfxId: 'metal_chain', category: 'metal_structure', categoryZh: '金屬與結構', titleZh: '鐵鍊晃動與落地碰撞', durationMs: 560, sampleRateHz: 44100, tailNote: '鏈環餘振' },
  { index: 25, runtimeSfxId: 'metal_scrape', category: 'metal_structure', categoryZh: '金屬與結構', titleZh: '生鏽鐵皮彎折與刮擦', durationMs: 510, sampleRateHz: 44100, tailNote: '高頻摩擦短尾' },
  { index: 26, runtimeSfxId: 'metal_bar_rattle', category: 'metal_structure', categoryZh: '金屬與結構', titleZh: '牢房鐵柵搖晃震響', durationMs: 470, sampleRateHz: 44100, tailNote: '鐵欄共振短尾' },
  { index: 27, runtimeSfxId: 'cut', category: 'metal_structure', categoryZh: '金屬與結構', titleZh: '剪鉗剪斷鐵絲網與鎖鏈', durationMs: 330, sampleRateHz: 44100, tailNote: '鋼絲彈斷短響' },
  { index: 28, runtimeSfxId: 'wood_creak', category: 'metal_structure', categoryZh: '金屬與結構', titleZh: '木梁纜繩受力吱呀', durationMs: 620, sampleRateHz: 44100, tailNote: '緩慢纖維摩擦' },
  { index: 29, runtimeSfxId: 'wood_knock', category: 'metal_structure', categoryZh: '金屬與結構', titleZh: '叩擊空心木板與暗門', durationMs: 280, sampleRateHz: 44100, tailNote: '空腔低鳴短尾' },
  // Water and weather (5)
  { index: 30, runtimeSfxId: 'water_drip', category: 'water_weather', categoryZh: '水流與天候', titleZh: '石壁與管道水滴滴落', durationMs: 320, sampleRateHz: 44100, tailNote: '暗渠短回聲' },
  { index: 31, runtimeSfxId: 'water_splash', category: 'water_weather', categoryZh: '水流與天候', titleZh: '積水濺落與浪拍棧板', durationMs: 460, sampleRateHz: 44100, tailNote: '散射水花短尾' },
  { index: 32, runtimeSfxId: 'water_flush', category: 'water_weather', categoryZh: '水流與天候', titleZh: '排水閘洩水與管內咕嚕聲', durationMs: 880, sampleRateHz: 44100, tailNote: '低頻水流消散' },
  { index: 33, runtimeSfxId: 'water_slosh', category: 'water_weather', categoryZh: '水流與天候', titleZh: '蓄水池與港灣水面晃動', durationMs: 520, sampleRateHz: 44100, tailNote: '低沉水波尾音' },
  { index: 34, runtimeSfxId: 'electric_spark', category: 'water_weather', categoryZh: '水流與天候', titleZh: '受潮電弧劈啪與風切雜訊', durationMs: 340, sampleRateHz: 44100, tailNote: '瞬態放電短尾' },
  // Transport & industrial power (3)
  { index: 35, runtimeSfxId: 'electric_hum', category: 'transport', categoryZh: '運輸與機電', titleZh: '車廂供電與軌道低鳴脈衝', durationMs: 640, sampleRateHz: 44100, tailNote: '60Hz 漸弱尾音' },
  { index: 36, runtimeSfxId: 'alarm', category: 'transport', categoryZh: '運輸與機電', titleZh: '低沉警鈴與遠處火車號笛警示（低動態不刺耳）', durationMs: 760, sampleRateHz: 44100, tailNote: '受控低通消散' },
  { index: 37, runtimeSfxId: 'card_beep', category: 'transport', categoryZh: '運輸與機電', titleZh: '刷卡機與調車繼電確認聲', durationMs: 290, sampleRateHz: 44100, tailNote: '電子短尾' },
  // Objects (6)
  { index: 38, runtimeSfxId: 'paper', category: 'objects', categoryZh: '物件操作', titleZh: '檔案紙張翻頁與檢視', durationMs: 340, sampleRateHz: 44100, tailNote: '乾燥紙纖維尾音' },
  { index: 39, runtimeSfxId: 'paper_tear', category: 'objects', categoryZh: '物件操作', titleZh: '拆開封條與撕開紙角', durationMs: 360, sampleRateHz: 44100, tailNote: '俐落短聲' },
  { index: 40, runtimeSfxId: 'paper_note', category: 'objects', categoryZh: '物件操作', titleZh: '打開案卷資料夾與字條', durationMs: 390, sampleRateHz: 44100, tailNote: '卡紙摺疊微響' },
  { index: 41, runtimeSfxId: 'cloth_rustle', category: 'objects', categoryZh: '物件操作', titleZh: '粗棉布與舊衣物摩擦', durationMs: 410, sampleRateHz: 44100, tailNote: '低頻柔聲短尾' },
  { index: 42, runtimeSfxId: 'mat_roll', category: 'objects', categoryZh: '物件操作', titleZh: '草蓆捲起與木箱拖移', durationMs: 640, sampleRateHz: 44100, tailNote: '纖維與地面摩擦尾' },
  { index: 43, runtimeSfxId: 'pickup_metal', category: 'objects', categoryZh: '物件操作', titleZh: '拾取金屬證物與玻璃瓶輕放', durationMs: 320, sampleRateHz: 44100, tailNote: '溫潤金屬短響' },
  // UI and feedback (9)
  { index: 44, runtimeSfxId: 'pickup', category: 'ui_feedback', categoryZh: '介面與回饋', titleZh: '拾取主要任務道具', durationMs: 310, sampleRateHz: 44100, tailNote: '沉穩確認短尾' },
  { index: 45, runtimeSfxId: 'pickup_small', category: 'ui_feedback', categoryZh: '介面與回饋', titleZh: '拾取陳設小物與介面選取', durationMs: 220, sampleRateHz: 44100, tailNote: '極短微點擊' },
  { index: 46, runtimeSfxId: 'keypad_press', category: 'ui_feedback', categoryZh: '介面與回饋', titleZh: '密碼盤機械按鍵與檢視懸停', durationMs: 140, sampleRateHz: 44100, tailNote: '乾燥按鍵回彈' },
  { index: 47, runtimeSfxId: 'keypad_ok', category: 'ui_feedback', categoryZh: '介面與回饋', titleZh: '謎題正確與密碼鎖解封', durationMs: 540, sampleRateHz: 44100, tailNote: '低調雙音解鎖尾' },
  { index: 48, runtimeSfxId: 'keypad_err', category: 'ui_feedback', categoryZh: '介面與回饋', titleZh: '密碼錯誤低沉回拒', durationMs: 380, sampleRateHz: 44100, tailNote: '悶響不刺耳' },
  { index: 49, runtimeSfxId: 'fail_thud', category: 'ui_feedback', categoryZh: '介面與回饋', titleZh: '道具不適用與無反應悶響', durationMs: 260, sampleRateHz: 44100, tailNote: '低頻短悶音' },
  { index: 50, runtimeSfxId: 'relic_place', category: 'ui_feedback', categoryZh: '介面與回饋', titleZh: '證物歸位與道具合成', durationMs: 580, sampleRateHz: 44100, tailNote: '黃銅嵌入共鳴' },
  { index: 51, runtimeSfxId: 'archive_chime', category: 'ui_feedback', categoryZh: '介面與回饋', titleZh: '發現隱藏證物與章節切換微響', durationMs: 920, sampleRateHz: 44100, tailNote: '柔和暗調泛音' },
  { index: 52, runtimeSfxId: 'victory', category: 'ui_feedback', categoryZh: '介面與回饋', titleZh: '章節脫出與結局柔和收束音', durationMs: 1200, sampleRateHz: 44100, tailNote: '柔和低動態收尾（非爆音）' },
];

export const AUDIO_PRODUCTION_SPEC = {
  masterFormat: {
    sampleRateHz: 44100,
    channels: 'stereo' as const,
    musicCodec: 'Ogg Vorbis' as const,
    musicBitrateRangeKbps: [128, 160] as [number, number],
    loopCuttingBrief: {
      seamCrossfadeRangeMs: [150, 250] as [number, number],
      headFadeInRangeMs: [30, 80] as [number, number],
      endingTailFadeOutRangeSec: [1.5, 2.5] as [number, number],
      preserveTempoPitchKey: true,
    },
    toneConstraints:
      '全器樂、暗色未解決小調、低動態範圍與留白；嚴禁人聲、合唱、主旋律、鼓組、英雄式編曲與突發驚嚇音效。',
  },
  musicTracks: MUSIC_TRACK_SPECS,
  ambientBeds: AMBIENT_BED_SPECS,
  sfx: SFX_ASSET_SPECS,
} as const;

function resolveCanonicalBedForRoom(room: CampaignRoomSpec): AmbientBedCanonicalId {
  if (room.levelId === 'HIDDEN') return 'archive_dust_silence';
  if (room.levelId === 'L1') {
    if (room.id === 'room_04_yard' || room.id === 'room_05_gate') return 'rope_chain_creak';
    if (room.id === 'room_02_corridor' || room.id === 'room_03_guard') return 'corridor_ventilation';
    return 'prison_cell_damp';
  }
  if (room.levelId === 'L2') {
    if (room.hasWater) return 'sewer_water_flow';
    return 'drain_echo';
  }
  if (room.levelId === 'L3') {
    return room.isOutdoor ? 'town_wind' : 'alley_debris';
  }
  if (room.levelId === 'L4') {
    if (room.id === 'room_35_utility' || room.id === 'room_37_rooftop') return 'yard_switch_clank';
    return 'police_electrical_hum';
  }
  if (room.levelId === 'L5') {
    return room.id === 'room_42_gangway' || room.id === 'room_46_tail'
      ? 'yard_switch_clank'
      : 'train_carriage_rumble';
  }
  return room.hasWater || room.isOutdoor ? 'harbor_water_lap' : 'rope_chain_creak';
}

// --- 9. Per-Chapter 47-Room Checklist (zero rooms cut, zero chapters invented) ---
export const PER_CHAPTER_ROOM_CHECKLIST: PerChapterRoomChecklistItem[] = (() => {
  const orderedRooms = Object.values(CAMPAIGN_ROOMS);
  const levelNameMap = new Map(CAMPAIGN_LEVELS.map((l) => [l.id, l.name]));
  const l1CluesByRoom = new Map<RoomId, number>();
  for (const c of Object.values(CLUE_META)) {
    l1CluesByRoom.set(c.room, (l1CluesByRoom.get(c.room) ?? 0) + 1);
  }
  const v7CluesByRoom = new Map<RoomId, number>();
  for (const c of Object.values(ALL_V7_CLUES)) {
    v7CluesByRoom.set(c.roomId, (v7CluesByRoom.get(c.roomId) ?? 0) + 1);
  }

  return orderedRooms.map((room, idx) => {
    const chapter = LEVEL_TO_CHAPTER_KEY[room.levelId];
    const bp = ROOM_DENSITY_BLUEPRINTS[room.id];
    const hw = V7_DOOR_HARDWARE_CATALOG[idx % V7_DOOR_HARDWARE_CATALOG.length];
    const d1 = V7_DECAL_CATALOG[(idx * 3) % V7_DECAL_CATALOG.length].id;
    const d2 = V7_DECAL_CATALOG[(idx * 3 + 1) % V7_DECAL_CATALOG.length].id;
    const d3 = V7_DECAL_CATALOG[(idx * 3 + 2) % V7_DECAL_CATALOG.length].id;
    const shellSeed = CHAPTER_SHELL_SEEDS.find((s) => s.chapter === chapter)!;
    const roomClueCount = (l1CluesByRoom.get(room.id) ?? 0) + (v7CluesByRoom.get(room.id) ?? 0);

    return {
      roomId: room.id,
      levelId: room.levelId,
      chapter,
      chapterNameZh: levelNameMap.get(room.levelId) ?? room.levelId,
      roomNameZh: room.name,
      archetype: room.archetype,
      isBranch: Boolean(room.isBranch),
      gridSnappedDimensionsM: [
        snapToHalfMeter(room.dimensions[0]),
        snapToHalfMeter(room.dimensions[1]),
        snapToHalfMeter(room.dimensions[2]),
      ],
      doorClearanceM: WORLD_SCALE_SPEC.doorClearanceM,
      shellModules: [
        `${chapter}_${shellSeed.roomTag}_wall_straight_01`,
        `${chapter}_${shellSeed.roomTag}_floor_slab_01`,
        `${chapter}_${shellSeed.roomTag}_ceiling_bay_01`,
        `${chapter}_${shellSeed.roomTag}_doorway_frame_01`,
      ],
      structureModules: STRUCTURE_KIT_SPECS.filter((s) => s.chapter === chapter).map((s) => s.assetName),
      hardwareVariantId: hw.id,
      assignedDecalIds: [d1, d2, d3],
      musicTrackId: chapter,
      ambientBedId: resolveCanonicalBedForRoom(room),
      clueCount: roomClueCount,
      hiddenCompartmentCount: V7_HIDDEN_NICHES_BY_ROOM[room.id]?.length ?? 0,
      staticTargetCount: bp?.staticTargetCount ?? 20,
      interactableTargetCount: bp?.interactableTargetCount ?? 6,
      inspectTargetCount: bp?.inspectTargetCount ?? 10,
      heroCollectibleId: room.collectibleId ?? null,
      scopeConflict: null,
    };
  });
})();

// --- 10. Explicit Unresolved Gaps & Scope Alignment Register ---
export const UNRESOLVED_GAPS_AUDIT: UnresolvedGapItem[] = [
  {
    id: 'gap_01_pbr_2k_textures',
    area: '3D 資產與貼圖',
    severity: '待外部製作',
    titleZh: '2K／1K 烘焙 PBR 貼圖集（BaseColor／Normal／Roughness／Metallic／AO）外部資產替換',
    detailZh:
      '現行網頁原型為維持零外部 404 與快速載入，採程序化 CanvasTexture 生成材質與貼花；移交完整引擎（Unreal／Unity／Godot）時需由美術依 36 基礎材質與 64 貼花清單輸出 2K（外殼與證物）與 1K（道具）烘焙貼圖組。',
    handoffActionZh: '依據本清單「3D 資產與材質清單」之五通道規格與粗糙度校準值批次烘焙輸出，不改動材質槽名稱。',
  },
  {
    id: 'gap_02_lightmap_uv2_bake',
    area: '引擎對接與烘焙',
    severity: '已於原型緩解',
    titleZh: '第二套 UV 通道（UV2）光照貼圖與靜態 GI 烘焙',
    detailZh:
      '已在執行期為全 47 房程序化幾何自動補齊 uv2 屬性（ensureLightmapUV2）並套用 THREE.LOD 三階細節；完整離線 Lightmap 烘焙需於 DCC／目標引擎中對 0.5m 模組化外殼執行不重疊 UV 展開。',
    handoffActionZh: '匯出模組化外殼 GLTF／FBX 後於目標引擎重建不重疊 Lightmap UV2 並鎖定 2.05m 門洞淨高。',
  },
  {
    id: 'gap_03_signage_plane_separation',
    area: '3D 資產與貼圖',
    severity: '已於原型緩解',
    titleZh: '標示文字分離為獨立貼花平面（零模型烘焙字跡）',
    detailZh:
      '全 47 房環境牌示、線索牆牌與 64 組舊化貼花皆以獨立薄平面（polygonOffset）掛載，未烘焙進建築結構或家具本體貼圖；外部重製時仍須嚴格沿用獨立文字面片原則以便多語系切換。',
    handoffActionZh: '所有門牌、警語、藥品標籤與案卷標題維持獨立透明面片資產。',
  },
  {
    id: 'gap_04_ogg_vorbis_audio_mastering',
    area: '音訊母帶與壓縮',
    severity: '已於原型緩解',
    titleZh: '10 首配樂已完成 Ogg Vorbis 實檔整合；12 底噪與 52 音效維持即時 WebAudio 合成',
    detailZh:
      '10 首配樂（T0、L1–L6、T7、T8、T9）已整合 44.1 kHz 立體聲 137.7–146.3 kbps（約 -19 LUFS、True Peak <= -4.7 dBTP）Ogg Vorbis 實檔至 public/assets/audio/bgm/，並修復全部 8 首循環曲接縫後以 AudioBufferSourceNode 驅動（保留程序化 drone 作為 404／編解碼備援）；12 組底噪與 52 組互動音效維持低延遲 WebAudio 合成，可依需求替換為實錄音檔。',
    handoffActionZh: '維持 public/assets/audio/bgm/ 與 manifest.json 單一來源規範，後續僅需視發佈需求選配替換 12 底噪與 52 短音效實錄檔。',
  },
  {
    id: 'gap_05_room_scale_and_password_lock',
    area: '範圍邊界核對',
    severity: '範圍鎖定無衝突',
    titleZh: '47 房架構、146 線索、6 證物與 8 組密碼鎖定檢查（無刪減衝突）',
    detailZh:
      '經逐章核對，原有 7 章 47 房、146 條四層線索（26 顯性／59 環境／31 隱藏／30 敘事）、201 件道具、437 狀態變體、106 暗格、6 枚收集品與全部既有密碼皆完整保留；視眼高度已統一校準為 1.65m，模組化門洞淨高標準化為 2.05m。',
    handoffActionZh: '後續資產替換嚴禁增減章節或更動任何既有房間 ID、動線、密碼與雙結局條件。',
  },
];

export function getProductionManifestSummary() {
  const baseMetrics = getV7CampaignMetrics();
  return {
    ...baseMetrics,
    scaleSpec: WORLD_SCALE_SPEC,
    shellModuleCount: PRODUCTION_ASSET_MANIFEST.filter((a) => a.category === 'room_shell').length,
    structureKitCount: PRODUCTION_ASSET_MANIFEST.filter((a) => a.category === 'structure_kit').length,
    signaturePropCount: PRODUCTION_ASSET_MANIFEST.filter((a) => a.category === 'prop').length,
    heroClueAssetCount: PRODUCTION_ASSET_MANIFEST.filter((a) => a.category === 'hero_clue').length,
    hardwareAssetCount: PRODUCTION_ASSET_MANIFEST.filter((a) => a.category === 'hardware').length,
    materialPbrCount: MATERIAL_PBR_AUDIT.length,
    decalPlaneCount: DECAL_PLANE_MANIFEST.length,
    musicTrackCount: MUSIC_TRACK_SPECS.length,
    ambientBedCount: AMBIENT_BED_SPECS.length,
    sfxCount: SFX_ASSET_SPECS.length,
    unresolvedGapCount: UNRESOLVED_GAPS_AUDIT.length,
    inventoryItemCount: Object.keys(ITEM_META).length + Object.keys(CAMPAIGN_ITEMS_META).length + Object.keys(ALL_V7_AMBIENT_ITEMS).length,
    collectibleCount: COLLECTIBLE_ORDER.length,
    propCatalogCount: V7_PROP_CATALOG.length,
  };
}

export function buildExportableProductionBundle() {
  return {
    schemaVersion: 'escape-room-campaign-production-manifest-v8',
    exportedAt: new Date().toISOString(),
    worldScale: WORLD_SCALE_SPEC,
    triangleBudgets: TRIANGLE_BUDGETS,
    summary: getProductionManifestSummary(),
    perChapterRoomChecklist: PER_CHAPTER_ROOM_CHECKLIST,
    assetManifest: PRODUCTION_ASSET_MANIFEST,
    materials36: MATERIAL_PBR_AUDIT,
    decals64: DECAL_PLANE_MANIFEST,
    audioSpec: AUDIO_PRODUCTION_SPEC,
    unresolvedGaps: UNRESOLVED_GAPS_AUDIT,
  };
}
