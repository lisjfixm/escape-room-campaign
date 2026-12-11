import { GameState, LevelId } from './types';
import { CAMPAIGN_ROOMS } from './campaignData';
import type { LanguageCode } from './i18n';
import { toSimplifiedChinese } from './zhConvert';

export type AchievementCategory = 'exploration' | 'investigation' | 'mastery' | 'stealth' | 'endings';

export interface AchievementDef {
  id: string;
  category: AchievementCategory;
  tier: 'bronze' | 'silver' | 'gold';
  title: { zhHant: string; en: string; ja: string };
  description: { zhHant: string; en: string; ja: string };
  check: (state: GameState, stats: CampaignRuntimeStats) => boolean;
}

export interface CampaignRuntimeStats {
  totalInteractions: number;
  pulseScans: number;
  photosTaken: number;
  crouchUses: number;
  zoomUses: number;
  modelsInspected: number;
  commandsOpened: number;
  hardcoreActive: boolean;
  uvUses?: number;
  bookmarksCreated?: number;
  galleryVisits?: number;
  hintsUsed?: number;
  deductionVisits?: number;
  xrayUses?: number;
  gallerySnapshots?: number;
  radioAuditions?: number;
  splitTimerUses?: number;
  timelineVisits?: number;
  notesCreated?: number;
  blueprintUses?: number;
  matrixVisits?: number;
  cinemaOrbitUses?: number;
  acousticChanges?: number;
}

export const DEFAULT_RUNTIME_STATS: CampaignRuntimeStats = {
  totalInteractions: 0,
  pulseScans: 0,
  photosTaken: 0,
  crouchUses: 0,
  zoomUses: 0,
  modelsInspected: 0,
  commandsOpened: 0,
  hardcoreActive: false,
  uvUses: 0,
  bookmarksCreated: 0,
  galleryVisits: 0,
  hintsUsed: 0,
  deductionVisits: 0,
  xrayUses: 0,
  gallerySnapshots: 0,
  radioAuditions: 0,
  splitTimerUses: 0,
  timelineVisits: 0,
  notesCreated: 0,
  blueprintUses: 0,
  matrixVisits: 0,
  cinemaOrbitUses: 0,
  acousticChanges: 0,
};

function hasCleared(state: GameState, lvl: LevelId): boolean {
  return state.clearedLevels.includes(lvl);
}

function totalClues(state: GameState): number {
  return state.discoveredClues.length + state.campaignClues.length;
}

function visitedInChapter(state: GameState, lvl: LevelId): number {
  return state.visitedRooms.filter((r) => CAMPAIGN_ROOMS[r]?.levelId === lvl).length;
}

function totalRoomsInChapter(lvl: LevelId): number {
  return Object.values(CAMPAIGN_ROOMS).filter((r) => r.levelId === lvl).length;
}

export const ACHIEVEMENTS: AchievementDef[] = [
  // --- EXPLORATION (10) ---
  {
    id: 'ach_first_step',
    category: 'exploration',
    tier: 'bronze',
    title: { zhHant: '推開鐵門', en: 'First Threshold', ja: '最初の扉' },
    description: { zhHant: '離開 01 號囚室，踏入廢棄監獄走廊', en: 'Leave Cell 01 and step into the prison corridor.', ja: '監房01を出て廊下へ踏み出す。' },
    check: (s) => s.visitedRooms.length >= 2,
  },
  {
    id: 'ach_explore_10',
    category: 'exploration',
    tier: 'bronze',
    title: { zhHant: '戰役踏查者', en: 'Sector Surveyor', ja: '区画踏査者' },
    description: { zhHant: '探索至少 10 座獨立房間', en: 'Visit at least 10 distinct campaign rooms.', ja: '10か所以上の部屋を探索する。' },
    check: (s) => s.visitedRooms.length >= 10,
  },
  {
    id: 'ach_explore_25',
    category: 'exploration',
    tier: 'silver',
    title: { zhHant: '深層迷宮行者', en: 'Labyrinth Walker', ja: '深層迷宮の踏破者' },
    description: { zhHant: '探索至少 25 座獨立房間', en: 'Visit at least 25 distinct campaign rooms.', ja: '25か所以上の部屋を探索する。' },
    check: (s) => s.visitedRooms.length >= 25,
  },
  {
    id: 'ach_explore_all_47',
    category: 'exploration',
    tier: 'gold',
    title: { zhHant: '四十七房全圖鑑', en: 'Cartographer of 47', ja: '全四十七室の製図師' },
    description: { zhHant: '踏足七大章節全部 47 座相連場景', en: 'Visit all 47 connected rooms across all 7 chapters.', ja: '全7章・全47室をすべて踏破する。' },
    check: (s) => s.visitedRooms.length >= 47,
  },
  {
    id: 'ach_l1_full',
    category: 'exploration',
    tier: 'bronze',
    title: { zhHant: '監獄建築師', en: 'Prison Wing Mapped', ja: '監獄棟完全踏破' },
    description: { zhHant: '探索 L1 廢棄監獄全數房間（含支線儲藏室）', en: 'Explore every room in Chapter I including the storage branch.', ja: '第1章の分岐保管庫を含む全室を探索する。' },
    check: (s) => visitedInChapter(s, 'L1') >= totalRoomsInChapter('L1'),
  },
  {
    id: 'ach_l2_full',
    category: 'exploration',
    tier: 'bronze',
    title: { zhHant: '地下排水專家', en: 'Sewer Cartographer', ja: '排水網の案内人' },
    description: { zhHant: '探索 L2 地下排水網全數 8 座房間', en: 'Explore all 8 rooms of the Underground Sewer.', ja: '第2章・地下排水網の全8室を探索する。' },
    check: (s) => visitedInChapter(s, 'L2') >= totalRoomsInChapter('L2'),
  },
  {
    id: 'ach_l3_full',
    category: 'exploration',
    tier: 'silver',
    title: { zhHant: '荒鎮夜行者', en: 'Ghost Town Drifter', ja: '廃墟の町の夜行者' },
    description: { zhHant: '探索 L3 廢棄小鎮全數 9 座場景', en: 'Explore all 9 scenes in the Abandoned Town.', ja: '第3章・廃墟の町の全9室を探索する。' },
    check: (s) => visitedInChapter(s, 'L3') >= totalRoomsInChapter('L3'),
  },
  {
    id: 'ach_l4_full',
    category: 'exploration',
    tier: 'silver',
    title: { zhHant: '警署內部查核', en: 'Precinct Inspector', ja: '警察署の内部査察' },
    description: { zhHant: '探索 L4 警署大樓全數 8 座樓層與房間', en: 'Explore all 8 rooms in the Police Precinct.', ja: '第4章・警察署ビルの全8室を探索する。' },
    check: (s) => visitedInChapter(s, 'L4') >= totalRoomsInChapter('L4'),
  },
  {
    id: 'ach_l5_full',
    category: 'exploration',
    tier: 'silver',
    title: { zhHant: '午夜列車長', en: 'Midnight Conductor', ja: '深夜列車の車掌' },
    description: { zhHant: '探索 L5 貨運列車全數 7 節車廂與調車場', en: 'Explore all 7 cars and yards of the Freight Train.', ja: '第5章・貨物列車の全7区画を探索する。' },
    check: (s) => visitedInChapter(s, 'L5') >= totalRoomsInChapter('L5'),
  },
  {
    id: 'ach_l6_full',
    category: 'exploration',
    tier: 'silver',
    title: { zhHant: '海港守望者', en: 'Harbor Watchman', ja: '港湾の監視者' },
    description: { zhHant: '探索 L6 碼頭倉庫全數 8 座區域', en: 'Explore all 8 zones of the Harbor Warehouse.', ja: '第6章・港湾倉庫の全8区画を探索する。' },
    check: (s) => visitedInChapter(s, 'L6') >= totalRoomsInChapter('L6'),
  },

  // --- INVESTIGATION (10) ---
  {
    id: 'ach_first_clue',
    category: 'investigation',
    tier: 'bronze',
    title: { zhHant: '初見端倪', en: 'First Lead', ja: '最初の手掛かり' },
    description: { zhHant: '發現並記錄第 1 份調查線索', en: 'Discover and log your first clue.', ja: '最初の手掛かりを1件発見する。' },
    check: (s) => totalClues(s) >= 1,
  },
  {
    id: 'ach_clues_10',
    category: 'investigation',
    tier: 'bronze',
    title: { zhHant: '檔案整理員', en: 'Dossier Clerk', ja: '記録整理官' },
    description: { zhHant: '累積蒐集 10 份以上線索檔案', en: 'Collect 10 or more investigation clues.', ja: '10件以上の手掛かりを収集する。' },
    check: (s) => totalClues(s) >= 10,
  },
  {
    id: 'ach_clues_30',
    category: 'investigation',
    tier: 'silver',
    title: { zhHant: '真相拼圖師', en: 'Forensic Archivist', ja: '真相の鑑識官' },
    description: { zhHant: '累積蒐集 30 份以上線索檔案', en: 'Collect 30 or more investigation clues.', ja: '30件以上の手掛かりを収集する。' },
    check: (s) => totalClues(s) >= 30,
  },
  {
    id: 'ach_clues_60',
    category: 'investigation',
    tier: 'gold',
    title: { zhHant: '全卷宗破譯者', en: 'Master Investigator', ja: '全調書の解読者' },
    description: { zhHant: '累積蒐集 60 份以上跨章節線索檔案', en: 'Collect 60 or more clues across the campaign.', ja: '60件以上の手掛かりを収集する。' },
    check: (s) => totalClues(s) >= 60,
  },
  {
    id: 'ach_first_niche',
    category: 'investigation',
    tier: 'bronze',
    title: { zhHant: '牆後暗格', en: 'Behind the Masonry', ja: '壁の隠し棚' },
    description: { zhHant: '開啟第 1 處隱藏暗格或鬆動磚塊', en: 'Open your first hidden niche or loose brick.', ja: '最初の隠し収納を1か所開く。' },
    check: (s) => (s.openedNiches?.length ?? 0) >= 1,
  },
  {
    id: 'ach_niches_15',
    category: 'investigation',
    tier: 'silver',
    title: { zhHant: '密藏獵人', en: 'Cache Hunter', ja: '隠し場所の達人' },
    description: { zhHant: '累計開啟 15 處以上隱藏暗格', en: 'Open 15 or more hidden niches.', ja: '15か所以上の隠し収納を開く。' },
    check: (s) => (s.openedNiches?.length ?? 0) >= 15,
  },
  {
    id: 'ach_ambient_10',
    category: 'investigation',
    tier: 'bronze',
    title: { zhHant: '細節收藏家', en: 'Curio Collector', ja: '遺物の収集家' },
    description: { zhHant: '拾取 10 件以上場景環境舊物', en: 'Pick up 10 or more ambient environmental curios.', ja: '10個以上の環境遺物を拾う。' },
    check: (s) => (s.ambientItems?.length ?? 0) >= 10,
  },
  {
    id: 'ach_first_relic',
    category: 'investigation',
    tier: 'silver',
    title: { zhHant: '黃銅證物', en: 'First Brass Relic', ja: '最初の真鍮証拠' },
    description: { zhHant: '在支線場景中尋獲第 1 枚隱藏證物', en: 'Recover your first hidden relic from a branch room.', ja: '隠し証拠を1つ見つける。' },
    check: (s) => s.collectibles.length >= 1,
  },
  {
    id: 'ach_half_relics',
    category: 'investigation',
    tier: 'silver',
    title: { zhHant: '三枚印信', en: 'Three Seals', ja: '三つの印章' },
    description: { zhHant: '蒐集 3 枚以上隱藏證物', en: 'Recover at least 3 hidden relics.', ja: '隠し証拠を3つ以上集める。' },
    check: (s) => s.collectibles.length >= 3,
  },
  {
    id: 'ach_all_relics',
    category: 'investigation',
    tier: 'gold',
    title: { zhHant: '六證齊聚', en: 'Sixfold Witness', ja: '六つの証拠' },
    description: { zhHant: '集齊全部 6 枚跨章節隱藏證物', en: 'Recover all 6 hidden campaign relics.', ja: '全6つの隠し証拠をすべて揃える。' },
    check: (s) => s.collectibles.length >= 6,
  },

  // --- MASTERY & TOOLS (8) ---
  {
    id: 'ach_first_pulse',
    category: 'mastery',
    tier: 'bronze',
    title: { zhHant: '鑑識共鳴', en: 'Forensic Resonance', ja: '鑑識パルス起動' },
    description: { zhHant: '首次啟動 3D 鑑識脈衝掃描儀（T 鍵）', en: 'Activate the 3D Forensic Sonar Pulse (T key).', ja: '3D鑑識パルススキャナー（Tキー）を初めて使用する。' },
    check: (_s, st) => st.pulseScans >= 1,
  },
  {
    id: 'ach_pulse_10',
    category: 'mastery',
    tier: 'silver',
    title: { zhHant: '聲納鑑識師', en: 'Sonar Specialist', ja: 'ソナー鑑識士' },
    description: { zhHant: '累計啟動鑑識脈衝 10 次以上', en: 'Trigger the Forensic Pulse 10 or more times.', ja: '鑑識パルスを10回以上使用する。' },
    check: (_s, st) => st.pulseScans >= 10,
  },
  {
    id: 'ach_photographer',
    category: 'mastery',
    tier: 'bronze',
    title: { zhHant: '現場存證攝影', en: 'Crime Scene Photographer', ja: '現場記録カメラマン' },
    description: { zhHant: '使用攝影模式（P 鍵）拍攝一張 3D 現場照片', en: 'Capture a screenshot using Photo Mode (P key).', ja: 'フォトモード（Pキー）で現場写真を撮影する。' },
    check: (_s, st) => st.photosTaken >= 1,
  },
  {
    id: 'ach_low_angle',
    category: 'mastery',
    tier: 'bronze',
    title: { zhHant: '俯身細查', en: 'Low-Angle Sweep', ja: '低姿勢の捜査' },
    description: { zhHant: '使用蹲下姿態（C 鍵）檢查低處角落', en: 'Crouch (C key) to inspect low spaces.', ja: 'しゃがみ姿勢（Cキー）で低い場所を調べる。' },
    check: (_s, st) => st.crouchUses >= 1,
  },
  {
    id: 'ach_eagle_eye',
    category: 'mastery',
    tier: 'bronze',
    title: { zhHant: '光學聚焦', en: 'Optical Focus', ja: '光学ズーム観察' },
    description: { zhHant: '使用光學變焦（Z 鍵或右鍵）遠距細看場景', en: 'Use Optical Focus Zoom (Z or Right-Click).', ja: '光学フォーカスズーム（Zまたは右クリック）を使用する。' },
    check: (_s, st) => st.zoomUses >= 1,
  },
  {
    id: 'ach_model_curator',
    category: 'mastery',
    tier: 'bronze',
    title: { zhHant: '3D 檔案策展人', en: '3D Model Curator', ja: '3Dモデル学芸員' },
    description: { zhHant: '開啟 3D 模型展廳檢視精細文物構造', en: 'Open the 3D Asset Gallery to inspect models.', ja: '3Dモデルギャラリーを開いて造形を鑑賞する。' },
    check: (_s, st) => st.modelsInspected >= 1,
  },
  {
    id: 'ach_command_pro',
    category: 'mastery',
    tier: 'bronze',
    title: { zhHant: '快速指令官', en: 'Command Tactician', ja: 'コマンド司令官' },
    description: { zhHant: '開啟快速指令面板（Tab 或 Ctrl+K）', en: 'Open the Quick Command Palette (Tab or Ctrl+K).', ja: 'クイックコマンドパレット（Tab / Ctrl+K）を開く。' },
    check: (_s, st) => st.commandsOpened >= 1,
  },
  {
    id: 'ach_craftsman',
    category: 'mastery',
    tier: 'silver',
    title: { zhHant: '鐵匠手作', en: 'Field Tinkerer', ja: '現場の工作員' },
    description: { zhHant: '成功合成修復鑰匙或鉤索工具', en: 'Successfully combine items into a repaired key or rope hook.', ja: 'アイテムを合成して鍵またはフック付きロープを作成する。' },
    check: (s) => s.inventory.includes('repaired_key') || s.inventory.includes('rope_hook'),
  },

  // --- STEALTH & PRECISION (4) ---
  {
    id: 'ach_flashlight',
    category: 'stealth',
    tier: 'bronze',
    title: { zhHant: '破暗微光', en: 'Beacon in the Dark', ja: '闇を裂く光' },
    description: { zhHant: '取得並點亮 1984 復古鋼殼手電筒', en: 'Acquire and switch on the 1984 steel flashlight.', ja: '1984年製の懐中電灯を入手し点灯する。' },
    check: (s) => s.inventory.includes('flashlight') && s.flashlightOn,
  },
  {
    id: 'ach_shadow_hide',
    category: 'stealth',
    tier: 'bronze',
    title: { zhHant: '屏息藏身', en: 'Breath in the Dark', ja: '息を潜めて' },
    description: { zhHant: '躲入儲物櫃避開走廊巡邏守衛', en: 'Hide inside the closet to evade the corridor patrol.', ja: 'ロッカーに隠れて巡回看守をやり過ごす。' },
    check: (s) => s.isHidingInCloset,
  },
  {
    id: 'ach_ghost_escape',
    category: 'stealth',
    tier: 'gold',
    title: { zhHant: '零警報幽靈', en: 'Zero-Alert Ghost', ja: '無警報の幽霊' },
    description: { zhHant: '在未觸發任何警報的情況下逃出 L1 廢棄監獄', en: 'Escape Chapter I without triggering a single alert.', ja: '警報を一度も鳴らさずに第1章を脱出する。' },
    check: (s) => hasCleared(s, 'L1') && s.alertsTriggered === 0,
  },
  {
    id: 'ach_hardcore_clear',
    category: 'stealth',
    tier: 'gold',
    title: { zhHant: '硬派 noir 逃脫者', en: 'Hardcore Noir Survivor', ja: 'ハードコア脱出者' },
    description: { zhHant: '於硬派難度下通過任意一個戰役章節', en: 'Clear any campaign chapter on Hardcore Noir difficulty.', ja: 'ハードコア難易度でいずれかの章をクリアする。' },
    check: (s, st) => st.hardcoreActive && s.clearedLevels.length >= 1,
  },

  // --- ENDINGS & CHAPTER CLEARS (4) ---
  {
    id: 'ach_clear_l1',
    category: 'endings',
    tier: 'bronze',
    title: { zhHant: '重見夜空', en: 'Out of the Cellblock', ja: '監獄脱出' },
    description: { zhHant: '完成第一章：廢棄監獄', en: 'Clear Chapter I: Abandoned Prison.', ja: '第1章「廃墟の監獄」をクリアする。' },
    check: (s) => hasCleared(s, 'L1'),
  },
  {
    id: 'ach_clear_three',
    category: 'endings',
    tier: 'silver',
    title: { zhHant: '漫長逃亡路', en: 'Halfway to Freedom', ja: '逃亡の折り返し' },
    description: { zhHant: '累計通關 3 個以上戰役章節', en: 'Clear 3 or more campaign chapters.', ja: '3つ以上の章をクリアする。' },
    check: (s) => s.clearedLevels.length >= 3,
  },
  {
    id: 'ach_normal_ending',
    category: 'endings',
    tier: 'silver',
    title: { zhHant: '破曉逃生', en: 'Dawn Escape', ja: '夜明けの脱出' },
    description: { zhHant: '衝破碼頭大門，達成一般結局', en: 'Break past the harbor gate to reach the Normal Ending.', ja: '港湾ゲートを突破し通常エンディングに到達する。' },
    check: (s) => s.endingType === 'normal' || hasCleared(s, 'L6'),
  },
  {
    id: 'ach_true_ending',
    category: 'endings',
    tier: 'gold',
    title: { zhHant: '檔案館真相大白', en: 'Archive Truth Revealed', ja: '真実の記録保管庫' },
    description: { zhHant: '在隱藏檔案室歸位六枚證物，達成真結局', en: 'Place all 6 relics in the Hidden Archive for the True Ending.', ja: '隠し保管庫に6つの証拠を収め真エンディングを達成する。' },
    check: (s) => s.endingType === 'true' || s.placedCollectibles.length >= 6,
  },
  // --- v1.2.0 EXPANSION MEDALS (12 -> TOTAL 48) ---
  {
    id: 'ach_uv_forensics',
    category: 'investigation',
    tier: 'bronze',
    title: { zhHant: '紫光鑑識師', en: 'Ultraviolet Sleuth', ja: '紫外線鑑識官' },
    description: { zhHant: '首次切換 365nm 紫外鑑識手電筒模式', en: 'Activate the 365nm UV blacklight flashlight mode.', ja: '365nm 紫外線ブラックライトに切り替える。' },
    check: (_s, st) => (st.uvUses ?? 0) >= 1,
  },
  {
    id: 'ach_uv_veteran',
    category: 'investigation',
    tier: 'silver',
    title: { zhHant: '光譜獵人', en: 'Spectrum Hunter', ja: 'スペクトル追跡者' },
    description: { zhHant: '累計切換或使用紫外光鑑識達 8 次以上', en: 'Toggle or scan with UV blacklight at least 8 times.', ja: '紫外線ライトを累計8回以上使用する。' },
    check: (_s, st) => (st.uvUses ?? 0) >= 8,
  },
  {
    id: 'ach_first_bookmark',
    category: 'exploration',
    tier: 'bronze',
    title: { zhHant: '現場標記員', en: 'Field Cartographer', ja: '現場マーキング' },
    description: { zhHant: '於探索中留下第 1 筆現場座標書籤', en: 'Pin your first field investigation bookmark.', ja: '最初の現場調査ブックマークを記録する。' },
    check: (_s, st) => (st.bookmarksCreated ?? 0) >= 1,
  },
  {
    id: 'ach_bookmark_collector',
    category: 'exploration',
    tier: 'silver',
    title: { zhHant: '卷宗座標師', en: 'Archive Wayfinder', ja: '座標の記録官' },
    description: { zhHant: '累計建立 5 筆以上現場調查書籤', en: 'Pin at least 5 field investigation bookmarks.', ja: '現場調査ブックマークを累計5件以上作成する。' },
    check: (_s, st) => (st.bookmarksCreated ?? 0) >= 5,
  },
  {
    id: 'ach_gallery_curator',
    category: 'mastery',
    tier: 'bronze',
    title: { zhHant: '工藝鑑賞家', en: '3D Craft Curator', ja: '造形モデル鑑賞家' },
    description: { zhHant: '進入 3D 精細模型展廳檢視高工藝場景道具', en: 'Open the 3D Craft Model Gallery to inspect props.', ja: '3D精密モデル展覧室を開いて造形を鑑賞する。' },
    check: (_s, st) => (st.galleryVisits ?? 0) >= 1,
  },
  {
    id: 'ach_crime_photographer',
    category: 'investigation',
    tier: 'silver',
    title: { zhHant: '檔案攝影師', en: 'Archival Photographer', ja: '現場写真技師' },
    description: { zhHant: '於攝影模式拍攝累計 3 張以上現場存證照片', en: 'Capture 3 or more forensic screenshots in Photo Mode.', ja: 'フォトモードで証拠写真を3枚以上撮影する。' },
    check: (_s, st) => st.photosTaken >= 3,
  },
  {
    id: 'ach_pulse_master',
    category: 'investigation',
    tier: 'silver',
    title: { zhHant: '聲納共振專家', en: 'Sonar Resonance Master', ja: 'ソナー共鳴の達人' },
    description: { zhHant: '累計發動 3D 鑑識脈衝掃描達 10 次以上', en: 'Trigger the 3D Forensic Sonar Pulse 10 times.', ja: '3D鑑識パルスを累計10回以上発動する。' },
    check: (_s, st) => st.pulseScans >= 10,
  },
  {
    id: 'ach_stealth_ghost',
    category: 'stealth',
    tier: 'silver',
    title: { zhHant: '無聲潛影', en: 'Silent Silhouette', ja: '無音の影' },
    description: { zhHant: '通關 L1 廢棄監獄且未觸發任何一次警戒', en: 'Clear Chapter I without triggering a single alert.', ja: '第1章を警戒ゼロでクリアする。' },
    check: (s) => hasCleared(s, 'L1') && s.alertsTriggered === 0,
  },
  {
    id: 'ach_no_hint_clear',
    category: 'mastery',
    tier: 'gold',
    title: { zhHant: '獨立推理大師', en: 'Unaided Detective', ja: '単独推理の達人' },
    description: { zhHant: '在未使用任何提示的情況下完成至少 3 個章節', en: 'Clear at least 3 chapters without requesting hints.', ja: 'ヒントを使わず3章以上をクリアする。' },
    check: (s, st) => s.clearedLevels.length >= 3 && (st.hintsUsed ?? 0) === 0,
  },
  {
    id: 'ach_speed_prison',
    category: 'mastery',
    tier: 'silver',
    title: { zhHant: '迅雷越獄', en: 'Swift Breakout', ja: '電光石火の脱獄' },
    description: { zhHant: '於 10 分鐘（600 秒）內突破 L1 廢棄監獄', en: 'Escape Chapter I in under 10 minutes (600s).', ja: '10分（600秒）以内に第1章を脱出する。' },
    check: (s) => hasCleared(s, 'L1') && s.elapsedSeconds > 0 && s.elapsedSeconds <= 600,
  },
  {
    id: 'ach_hardcore_veteran',
    category: 'mastery',
    tier: 'gold',
    title: { zhHant: '鐵血硬核探員', en: 'Hardcore Operative', ja: 'ハードコア捜査官' },
    description: { zhHant: '於硬核難度下完成至少 2 個章節', en: 'Clear at least 2 chapters on Hardcore difficulty.', ja: 'ハードコア難易度で2章以上をクリアする。' },
    check: (s, st) => st.hardcoreActive && s.clearedLevels.length >= 2,
  },
  {
    id: 'ach_niche_completionist',
    category: 'exploration',
    tier: 'gold',
    title: { zhHant: '秘庫全開', en: 'Vault Opener', ja: '隠し区画の制覇者' },
    description: { zhHant: '累計開啟 35 處以上隱藏暗格與機關夾層', en: 'Open 35 or more hidden niches across the campaign.', ja: '隠し収納や仕掛けを累計35か所以上開放する。' },
    check: (s) => (s.openedNiches?.length ?? 0) >= 35,
  },
  // --- v1.3.0 Director's Cut Expansion (12 New Medals -> 60 Total) ---
  {
    id: 'deduction_board_opened',
    category: 'investigation',
    tier: 'bronze',
    title: { zhHant: '案情拼圖師', en: 'Case Cartographer', ja: '事件推演家' },
    description: { zhHant: '開啟「1984 案件線索推演板」檢視跨章節關聯', en: 'Open the 1984 Case Deduction Corkboard in the Notebook', ja: 'ノートで「1984 事件推演ボード」を開く' },
    check: (_s, st) => (st.deductionVisits ?? 0) >= 1,
  },
  {
    id: 'deduction_board_veteran',
    category: 'investigation',
    tier: 'silver',
    title: { zhHant: '真相連線者', en: 'Thread Weaver', ja: '真相の紡ぎ手' },
    description: { zhHant: '檢視推演板並同時蒐集至少 3 枚遺落證物', en: 'Consult the Deduction Board while holding at least 3 hidden relics', ja: '遺留証拠を3個以上集めた状態で推演ボードを精査する' },
    check: (s, st) => (st.deductionVisits ?? 0) >= 1 && s.collectibles.length >= 3,
  },
  {
    id: 'uv_cipher_hunter',
    category: 'investigation',
    tier: 'silver',
    title: { zhHant: '螢光密文破譯者', en: 'Phosphor Decipherer', ja: '蛍光暗号の解読者' },
    description: { zhHant: '啟動 365nm 紫外鑑識燈至少 5 次檢視隱形牆面密文', en: 'Toggle the 365nm UV Blacklight 5 times to inspect hidden wall ciphers', ja: '365nm紫外線灯を5回切替え、隠し壁面暗号を照らす' },
    check: (_s, st) => (st.uvUses ?? 0) >= 5,
  },
  {
    id: 'xray_architect',
    category: 'mastery',
    tier: 'bronze',
    title: { zhHant: '透視結構師', en: 'X-Ray Structuralist', ja: 'X線構造技師' },
    description: { zhHant: '在 3D 精細模型展廳啟用「X 光透視」檢視機械內部結構', en: 'Activate X-Ray Ghost Mode inside the 3D Model Craft Gallery', ja: '3Dモデル展覧室でX線透過モードを有効化する' },
    check: (_s, st) => (st.xrayUses ?? 0) >= 1,
  },
  {
    id: 'gallery_photographer',
    category: 'mastery',
    tier: 'bronze',
    title: { zhHant: '文物建檔攝影師', en: 'Curator Archivist', ja: '標本写真家' },
    description: { zhHant: '於 3D 模型展廳拍攝並匯出一張高畫質模型快照', en: 'Capture a PNG snapshot directly from the 3D Model Craft Gallery', ja: '3Dモデル展覧室からPNGスナップショットを保存する' },
    check: (_s, st) => (st.gallerySnapshots ?? 0) >= 1,
  },
  {
    id: 'gallery_connoisseur_20',
    category: 'mastery',
    tier: 'gold',
    title: { zhHant: '二十器物鑑賞大師', en: 'Master of Twenty Crafts', ja: '二十造形鑑賞の達人' },
    description: { zhHant: '在 3D 模型展廳鑑賞至少 10 件不同模型', en: 'Inspect at least 10 different 3D models inside the Model Craft Gallery', ja: '3Dモデル展覧室で10種以上のモデルを鑑賞する' },
    check: (_s, st) => st.modelsInspected >= 10,
  },
  {
    id: 'field_radio_listener',
    category: 'exploration',
    tier: 'bronze',
    title: { zhHant: '檔案室留聲機', en: 'Archival Audiophile', ja: '書庫の蓄音機' },
    description: { zhHant: '在暫停選單的現場電台試聽任一首戰役配樂', en: 'Audition any campaign BGM track via the Field Radio Jukebox', ja: '設定のフィールドラジオで任意のBGMを試聴する' },
    check: (_s, st) => (st.radioAuditions ?? 0) >= 1,
  },
  {
    id: 'field_radio_collector',
    category: 'exploration',
    tier: 'silver',
    title: { zhHant: '黑膠唱片收藏家', en: 'Soundtrack Connoisseur', ja: '原盤コレクター' },
    description: { zhHant: '透過現場電台試聽至少 4 首不同章節原聲配樂', en: 'Audition at least 4 tracks through the Field Radio Jukebox', ja: 'フィールドラジオで4曲以上の戦役BGMを試聴する' },
    check: (_s, st) => (st.radioAuditions ?? 0) >= 4,
  },
  {
    id: 'split_timer_runner',
    category: 'stealth',
    tier: 'bronze',
    title: { zhHant: '分秒必爭計時員', en: 'Split Timer Runner', ja: 'スプリット計測者' },
    description: { zhHant: '按 F4 開啟速通章節分段計時器檢視進度', en: 'Toggle the Speedrun Chapter Split Timer (F4) during gameplay', ja: '探索中にF4キーでチャプター区間タイマーを表示する' },
    check: (_s, st) => (st.splitTimerUses ?? 0) >= 1,
  },
  {
    id: 'bookmark_cartographer',
    category: 'exploration',
    tier: 'silver',
    title: { zhHant: '多點測繪專家', en: 'Multi-Point Surveyor', ja: '多点測量士' },
    description: { zhHant: '於戰役探索中累積標記至少 3 筆現場調查書籤', en: 'Pin at least 3 Field Investigation Bookmarks during exploration', ja: '探索中に現場調査ブックマークを3件以上記録する' },
    check: (_s, st) => (st.bookmarksCreated ?? 0) >= 3,
  },
  {
    id: 'silent_speedster',
    category: 'endings',
    tier: 'gold',
    title: { zhHant: '無聲極速脫出', en: 'Phantom Speedrunner', ja: '無音の最速脱出' },
    description: { zhHant: '於 30 分鐘內完成戰役且全程未使用提示', en: 'Complete the campaign in under 30 minutes without using any hints', ja: 'ヒント未使用のまま30分以内に戦役をクリアする' },
    check: (s, st) => (s.endingType === 'normal' || s.endingType === 'true') && s.elapsedSeconds <= 1800 && (st.hintsUsed ?? 0) === 0,
  },
  {
    id: 'grand_archivist_1984',
    category: 'endings',
    tier: 'gold',
    title: { zhHant: '1984 終極檔案總監', en: '1984 Grand Director', ja: '1984 究極アーカイブ総監' },
    description: { zhHant: '探索 40 間以上房間、集齊 6 枚證物並達成真結局', en: 'Explore 40+ rooms, collect all 6 relics, and unlock the True Ending', ja: '40室以上探索・全6証拠回収の上でトゥルーエンドに到達する' },
    check: (s) => (s.endingType === 'true') && s.visitedRooms.length >= 40 && s.collectibles.length >= 6,
  },
  // --- v1.4.0 DIRECTOR'S CUT EXPANSION (12 NEW MEDALS -> 72 TOTAL) ---
  {
    id: 'ach_v14_timeline_open',
    category: 'investigation',
    tier: 'bronze',
    title: { zhHant: '歷史檔案考據者', en: 'Case Chronologist', ja: '事件時系列の記録官' },
    description: { zhHant: '開啟 1984 案件時序檔案軸檢視歷史節點', en: 'Open the 1984 Case Chronology Timeline in the Notebook.', ja: 'ノートで1984年事件時系列タイムラインを開く。' },
    check: (_s, st) => (st.timelineVisits ?? 0) >= 1,
  },
  {
    id: 'ach_v14_first_note',
    category: 'investigation',
    tier: 'bronze',
    title: { zhHant: '現場速記員', en: 'Field Stenographer', ja: '現場速記官' },
    description: { zhHant: '在偵探調查便箋中記錄第一則現場筆記', en: 'Record your first observation in the Detective Field Scratchpad.', ja: '調査メモ帳に最初の現場メモを記録する。' },
    check: (_s, st) => (st.notesCreated ?? 0) >= 1,
  },
  {
    id: 'ach_v14_five_notes',
    category: 'investigation',
    tier: 'silver',
    title: { zhHant: '精密辦案手札', en: 'Detailed Casebook', ja: '精密捜査手帖' },
    description: { zhHant: '累積撰寫至少 5 則偵探調查便箋', en: 'Write at least 5 notes in the Detective Field Scratchpad.', ja: '調査メモ帳に5件以上のメモを記録する。' },
    check: (_s, st) => (st.notesCreated ?? 0) >= 5,
  },
  {
    id: 'ach_v14_blueprint_mode',
    category: 'mastery',
    tier: 'bronze',
    title: { zhHant: '工程藍圖檢驗師', en: 'Blueprint Inspector', ja: '設計青図の検査官' },
    description: { zhHant: '在 3D 模型展廳啟用藍圖網格檢視模式', en: 'Activate Blueprint Technical Grid mode in the 3D Model Gallery.', ja: '3Dモデル展覧室で青図グリッドモードを有効化する。' },
    check: (_s, st) => (st.blueprintUses ?? 0) >= 1,
  },
  {
    id: 'ach_v14_model_curator_15',
    category: 'mastery',
    tier: 'silver',
    title: { zhHant: '二十六工坊鑑賞家', en: 'Master Model Curator', ja: '造形工房の鑑定家' },
    description: { zhHant: '在 3D 模型展廳切換鑑賞至少 15 款精密模型', en: 'Inspect at least 15 models in the 26-model 3D Craft Gallery.', ja: '3Dモデル展覧室で15種以上の精密モデルを鑑賞する。' },
    check: (_s, st) => st.modelsInspected >= 15,
  },
  {
    id: 'ach_v14_uv_veteran',
    category: 'investigation',
    tier: 'silver',
    title: { zhHant: '紫光鑑識專家', en: 'UV Forensics Veteran', ja: '紫外線鑑識の達人' },
    description: { zhHant: '切換使用 365nm UV 紫外鑑識燈達 5 次以上', en: 'Toggle the 365nm UV Forensic Light at least 5 times.', ja: '365nm紫外線鑑識ライトを5回以上使用する。' },
    check: (_s, st) => (st.uvUses ?? 0) >= 5,
  },
  {
    id: 'ach_v14_pulse_master',
    category: 'exploration',
    tier: 'silver',
    title: { zhHant: '聲納回波大師', en: 'Sonar Echo Master', ja: 'ソナー反響の達人' },
    description: { zhHant: '在戰役中發動 3D 鑑識脈衝掃描達 8 次', en: 'Trigger the 3D Forensic Sonar Pulse 8 times.', ja: '3D鑑識パルススキャンを8回発動する。' },
    check: (_s, st) => st.pulseScans >= 8,
  },
  {
    id: 'ach_v14_bookmark_cartographer',
    category: 'exploration',
    tier: 'bronze',
    title: { zhHant: '座標定標員', en: 'Waypoint Cartographer', ja: '座標マーキング技師' },
    description: { zhHant: '建立至少 3 個現場調査書籤座標', en: 'Pin at least 3 field investigation bookmarks.', ja: '現場調査ブックマークを3か所以上登録する。' },
    check: (_s, st) => (st.bookmarksCreated ?? 0) >= 3,
  },
  {
    id: 'ach_v14_photo_archivist',
    category: 'mastery',
    tier: 'silver',
    title: { zhHant: '1984 現場攝影師', en: '1984 Crime Photographer', ja: '1984 現場報道写真家' },
    description: { zhHant: '使用攝影模式或模型展廳拍攝 3 張以上檔案照片', en: 'Capture at least 3 photos across Photo Mode or the 3D Gallery.', ja: 'フォトモードまたは展覧室で3枚以上撮影する。' },
    check: (_s, st) => st.photosTaken + (st.gallerySnapshots ?? 0) >= 3,
  },
  {
    id: 'ach_v14_stealth_ghost',
    category: 'stealth',
    tier: 'silver',
    title: { zhHant: '低姿潛行幽影', en: 'Low-Profile Phantom', ja: '低姿勢の隠密影' },
    description: { zhHant: '累計使用蹲下潛行姿態 5 次以上並探索 5 個房間', en: 'Use Crouch Stance 5+ times while exploring at least 5 rooms.', ja: 'しゃがみ姿勢を5回以上使い5室以上探索する。' },
    check: (s, st) => st.crouchUses >= 5 && s.visitedRooms.length >= 5,
  },
  {
    id: 'ach_v14_four_chapters',
    category: 'exploration',
    tier: 'silver',
    title: { zhHant: '跨越半程封鎖線', en: 'Past the Halfway Seal', ja: '封鎖線の折り返し' },
    description: { zhHant: '解鎖至少 4 個戰役章節', en: 'Unlock at least 4 chapters of the campaign.', ja: 'キャンペーンの4章以上を解放する。' },
    check: (s) => s.clearedLevels.length >= 3,
  },
  {
    id: 'ach_v14_grand_archivist',
    category: 'endings',
    tier: 'gold',
    title: { zhHant: 'v1.4 全紀錄檔案學家', en: 'v1.4 Complete Archivist', ja: 'v1.4 完全アーカイブ学者' },
    description: { zhHant: '踏遍 47 室、撰寫便箋、查閱時間軸並達成真結局', en: 'Visit all 47 rooms, write a field note, check the timeline, and achieve True Ending.', ja: '全47室踏破・メモ記録・時系列確認の上で真エンディングを達成する。' },
    check: (s, st) =>
      s.endingType === 'true' &&
      s.visitedRooms.length >= 47 &&
      (st.timelineVisits ?? 0) >= 1 &&
      (st.notesCreated ?? 0) >= 1,
  },
  // --- v1.5.0 DIRECTOR'S CUT EXPANSION (12 NEW MEDALS -> 84 TOTAL) ---
  {
    id: 'ach_v15_matrix_open',
    category: 'investigation',
    tier: 'bronze',
    title: { zhHant: '關係人圖譜分析師', en: 'Suspect Matrix Analyst', ja: '重要人物マトリクス分析官' },
    description: { zhHant: '開啟 1984 關鍵人物與證據矩陣檢視五名關係人', en: 'Open the 1984 Suspect & Evidence Matrix in the Case Notebook.', ja: 'ノートで1984年重要人物・証拠マトリクスを開く。' },
    check: (_s, st) => (st.matrixVisits ?? 0) >= 1,
  },
  {
    id: 'ach_v15_cinema_orbit',
    category: 'mastery',
    tier: 'bronze',
    title: { zhHant: '電影級運鏡鑑賞師', en: 'Cinema Orbit Director', ja: 'シネマ軌道ディレクター' },
    description: { zhHant: '在 32 款 3D 模型展廳啟用電影環繞俯仰鏡頭', en: 'Activate Cinema Orbit camera sweep in the 32-model 3D Gallery.', ja: '32種3Dモデル展覧室でシネマ軌道カメラを起動する。' },
    check: (_s, st) => (st.cinemaOrbitUses ?? 0) >= 1,
  },
  {
    id: 'ach_v15_acoustic_tuning',
    category: 'mastery',
    tier: 'bronze',
    title: { zhHant: '聲學調音工程師', en: 'Acoustic Profile Engineer', ja: '音響プロファイル技師' },
    description: { zhHant: '在設定中切換聲學均衡模式（均衡／深夜／鑑識）', en: 'Switch the Acoustic EQ Profile in Pause Settings.', ja: '設定で音響プロファイル（バランス・深夜・鑑識）を切替える。' },
    check: (_s, st) => (st.acousticChanges ?? 0) >= 1,
  },
  {
    id: 'ach_v15_model_curator_24',
    category: 'mastery',
    tier: 'gold',
    title: { zhHant: '三十二件藏品館長', en: 'Grand Gallery Curator', ja: '三十二造形の大館長' },
    description: { zhHant: '在 3D 模型展廳累計鑑賞至少 24 款精細模型', en: 'Inspect at least 24 models in the 32-model 3D Craft Gallery.', ja: '3Dモデル展覧室で24種以上のモデルを鑑賞する。' },
    check: (_s, st) => st.modelsInspected >= 24,
  },
  {
    id: 'ach_v15_command_veteran',
    category: 'mastery',
    tier: 'silver',
    title: { zhHant: '檔案指令熟練者', en: 'Command Palette Veteran', ja: 'コマンドパレット熟練者' },
    description: { zhHant: '累計開啟快速指令面板達 5 次以上', en: 'Open the Archival Command Palette at least 5 times.', ja: 'コマンドパレットを5回以上開く。' },
    check: (_s, st) => st.commandsOpened >= 5,
  },
  {
    id: 'ach_v15_zoom_optics',
    category: 'investigation',
    tier: 'bronze',
    title: { zhHant: '精密光學觀測員', en: 'Precision Optics Observer', ja: '精密光学観測員' },
    description: { zhHant: '使用光學變焦放大細節至少 5 次', en: 'Use Optical Zoom at least 5 times to inspect fine clues.', ja: '光学ズームを5回以上使用して細部を観察する。' },
    check: (_s, st) => st.zoomUses >= 5,
  },
  {
    id: 'ach_v15_interaction_50',
    category: 'exploration',
    tier: 'silver',
    title: { zhHant: '地毯式搜查官', en: 'Thorough Field Searcher', ja: '徹底現場捜査官' },
    description: { zhHant: '累計完成 50 次以上場景物件互動', en: 'Perform 50 or more interactions across the campaign.', ja: 'キャンペーン全体で50回以上のオブジェクト調査を行う。' },
    check: (_s, st) => st.totalInteractions >= 50,
  },
  {
    id: 'ach_v15_xray_blueprint_combo',
    category: 'mastery',
    tier: 'silver',
    title: { zhHant: '透視藍圖結構師', en: 'X-Ray Blueprint Architect', ja: 'X線青図アーキテクト' },
    description: { zhHant: '同時體驗過 X 光透視、藍圖網格與電影環繞三種展廳模式', en: 'Use X-Ray, Blueprint Grid, and Cinema Orbit modes in the 3D Gallery.', ja: '展覧室でX線透過・青図グリッド・シネマ軌道の3種を体験する。' },
    check: (_s, st) => (st.xrayUses ?? 0) >= 1 && (st.blueprintUses ?? 0) >= 1 && (st.cinemaOrbitUses ?? 0) >= 1,
  },
  {
    id: 'ach_v15_full_dossier_suite',
    category: 'investigation',
    tier: 'silver',
    title: { zhHant: '三維檔案綜整師', en: 'Tri-View Case Synthesizer', ja: '三面資料統合官' },
    description: { zhHant: '查閱過推演板、1984 時間軸與關鍵人物矩陣三套檔案視圖', en: 'Inspect the Deduction Board, 1984 Timeline, and Suspect Matrix.', ja: '推演ボード・1984年表・重要人物マトリクスの全てを確認する。' },
    check: (_s, st) => (st.deductionVisits ?? 0) >= 1 && (st.timelineVisits ?? 0) >= 1 && (st.matrixVisits ?? 0) >= 1,
  },
  {
    id: 'ach_v15_radio_collector',
    category: 'mastery',
    tier: 'silver',
    title: { zhHant: '全章節電台收藏家', en: 'Field Radio Connoisseur', ja: '戦役ラジオ収集家' },
    description: { zhHant: '透過現場電台試聽至少 3 首不同章節原聲配樂', en: 'Audition at least 3 chapter BGM tracks on the Field Radio.', ja: 'フィールドラジオで3曲以上の章BGMを試聴する。' },
    check: (_s, st) => (st.radioAuditions ?? 0) >= 3,
  },
  {
    id: 'ach_v15_stealth_ten_rooms',
    category: 'stealth',
    tier: 'gold',
    title: { zhHant: '無聲暗夜行者', en: 'Silent Night Infiltrator', ja: '無音の闇夜潜行者' },
    description: { zhHant: '使用蹲下潛行達 8 次以上並踏遍至少 15 座房間', en: 'Use Crouch Stance 8+ times while exploring at least 15 rooms.', ja: 'しゃがみ姿勢を8回以上使い15室以上踏破する。' },
    check: (s, st) => st.crouchUses >= 8 && s.visitedRooms.length >= 15,
  },
  {
    id: 'ach_v15_supreme_investigator',
    category: 'endings',
    tier: 'gold',
    title: { zhHant: 'v1.5 傳奇總監察官', en: 'v1.5 Legendary Inspector', ja: 'v1.5 伝説の総監察官' },
    description: { zhHant: '達成真結局、核驗人物矩陣並探索全部 47 座相連場景', en: 'Achieve the True Ending, inspect the Suspect Matrix, and visit all 47 rooms.', ja: '全47室踏破・人物マトリクス確認の上で真エンディングを達成する。' },
    check: (s, st) =>
      s.endingType === 'true' &&
      s.visitedRooms.length >= 47 &&
      (st.matrixVisits ?? 0) >= 1,
  },
];

export const ACHIEVEMENTS_STORAGE_KEY = 'prison_escape_v11_achievements';
export const STATS_STORAGE_KEY = 'prison_escape_v11_stats';

export function getAchievementText(def: AchievementDef, lang: LanguageCode): { title: string; description: string } {
  if (lang === 'en') return { title: def.title.en, description: def.description.en };
  if (lang === 'ja') return { title: def.title.ja, description: def.description.ja };
  if (lang === 'zh-Hans') {
    return {
      title: toSimplifiedChinese(def.title.zhHant),
      description: toSimplifiedChinese(def.description.zhHant),
    };
  }
  return { title: def.title.zhHant, description: def.description.zhHant };
}

export function loadUnlockedAchievements(): string[] {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return [];
    const raw = window.localStorage.getItem(ACHIEVEMENTS_STORAGE_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    const validIds = new Set(ACHIEVEMENTS.map((a) => a.id));
    return parsed.filter((id): id is string => typeof id === 'string' && validIds.has(id));
  } catch {
    return [];
  }
}

export function saveUnlockedAchievements(ids: string[]): void {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return;
    window.localStorage.setItem(ACHIEVEMENTS_STORAGE_KEY, JSON.stringify([...new Set(ids)]));
  } catch {
    // ignore storage errors
  }
}

export function loadRuntimeStats(): CampaignRuntimeStats {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return { ...DEFAULT_RUNTIME_STATS };
    const raw = window.localStorage.getItem(STATS_STORAGE_KEY);
    if (!raw) return { ...DEFAULT_RUNTIME_STATS };
    const p = JSON.parse(raw) as Partial<CampaignRuntimeStats>;
    return {
      totalInteractions: typeof p.totalInteractions === 'number' && Number.isFinite(p.totalInteractions) ? Math.max(0, Math.floor(p.totalInteractions)) : 0,
      pulseScans: typeof p.pulseScans === 'number' && Number.isFinite(p.pulseScans) ? Math.max(0, Math.floor(p.pulseScans)) : 0,
      photosTaken: typeof p.photosTaken === 'number' && Number.isFinite(p.photosTaken) ? Math.max(0, Math.floor(p.photosTaken)) : 0,
      crouchUses: typeof p.crouchUses === 'number' && Number.isFinite(p.crouchUses) ? Math.max(0, Math.floor(p.crouchUses)) : 0,
      zoomUses: typeof p.zoomUses === 'number' && Number.isFinite(p.zoomUses) ? Math.max(0, Math.floor(p.zoomUses)) : 0,
      modelsInspected: typeof p.modelsInspected === 'number' && Number.isFinite(p.modelsInspected) ? Math.max(0, Math.floor(p.modelsInspected)) : 0,
      commandsOpened: typeof p.commandsOpened === 'number' && Number.isFinite(p.commandsOpened) ? Math.max(0, Math.floor(p.commandsOpened)) : 0,
      hardcoreActive: Boolean(p.hardcoreActive),
      uvUses: typeof p.uvUses === 'number' && Number.isFinite(p.uvUses) ? Math.max(0, Math.floor(p.uvUses)) : 0,
      bookmarksCreated: typeof p.bookmarksCreated === 'number' && Number.isFinite(p.bookmarksCreated) ? Math.max(0, Math.floor(p.bookmarksCreated)) : 0,
      galleryVisits: typeof p.galleryVisits === 'number' && Number.isFinite(p.galleryVisits) ? Math.max(0, Math.floor(p.galleryVisits)) : 0,
      hintsUsed: typeof p.hintsUsed === 'number' && Number.isFinite(p.hintsUsed) ? Math.max(0, Math.floor(p.hintsUsed)) : 0,
      deductionVisits: typeof p.deductionVisits === 'number' && Number.isFinite(p.deductionVisits) ? Math.max(0, Math.floor(p.deductionVisits)) : 0,
      xrayUses: typeof p.xrayUses === 'number' && Number.isFinite(p.xrayUses) ? Math.max(0, Math.floor(p.xrayUses)) : 0,
      gallerySnapshots: typeof p.gallerySnapshots === 'number' && Number.isFinite(p.gallerySnapshots) ? Math.max(0, Math.floor(p.gallerySnapshots)) : 0,
      radioAuditions: typeof p.radioAuditions === 'number' && Number.isFinite(p.radioAuditions) ? Math.max(0, Math.floor(p.radioAuditions)) : 0,
      splitTimerUses: typeof p.splitTimerUses === 'number' && Number.isFinite(p.splitTimerUses) ? Math.max(0, Math.floor(p.splitTimerUses)) : 0,
      timelineVisits: typeof p.timelineVisits === 'number' && Number.isFinite(p.timelineVisits) ? Math.max(0, Math.floor(p.timelineVisits)) : 0,
      notesCreated: typeof p.notesCreated === 'number' && Number.isFinite(p.notesCreated) ? Math.max(0, Math.floor(p.notesCreated)) : 0,
      blueprintUses: typeof p.blueprintUses === 'number' && Number.isFinite(p.blueprintUses) ? Math.max(0, Math.floor(p.blueprintUses)) : 0,
      matrixVisits: typeof p.matrixVisits === 'number' && Number.isFinite(p.matrixVisits) ? Math.max(0, Math.floor(p.matrixVisits)) : 0,
      cinemaOrbitUses: typeof p.cinemaOrbitUses === 'number' && Number.isFinite(p.cinemaOrbitUses) ? Math.max(0, Math.floor(p.cinemaOrbitUses)) : 0,
      acousticChanges: typeof p.acousticChanges === 'number' && Number.isFinite(p.acousticChanges) ? Math.max(0, Math.floor(p.acousticChanges)) : 0,
    };
  } catch {
    return { ...DEFAULT_RUNTIME_STATS };
  }
}

export function saveRuntimeStats(stats: CampaignRuntimeStats): void {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return;
    window.localStorage.setItem(STATS_STORAGE_KEY, JSON.stringify(stats));
  } catch {
    // ignore
  }
}

export function evaluateAchievements(
  state: GameState,
  stats: CampaignRuntimeStats,
  alreadyUnlocked: string[],
): { unlocked: string[]; newlyUnlocked: AchievementDef[] } {
  const existing = new Set(alreadyUnlocked);
  const newlyUnlocked: AchievementDef[] = [];

  for (const def of ACHIEVEMENTS) {
    if (existing.has(def.id)) continue;
    if (def.check(state, stats)) {
      existing.add(def.id);
      newlyUnlocked.push(def);
    }
  }

  return {
    unlocked: [...existing],
    newlyUnlocked,
  };
}
