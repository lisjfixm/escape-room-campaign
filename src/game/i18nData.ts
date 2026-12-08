import { ClueId, CollectibleId, ItemId, LevelId, RoomId } from './types';

export interface LocalizedLevelEntry {
  shortName: string;
  name: string;
  subtitle: string;
  cartoucheTitle: string;
}

export interface LocalizedRoomEntry {
  name: string;
  shortName: string;
  mapLabel: string;
  role: string;
}

export interface LocalizedItemEntry {
  name: string;
  description: string;
}

export interface LocalizedCollectibleEntry {
  name: string;
  description: string;
  loreText: string;
}

export interface LocalizedClueEntry {
  title: string;
  source: string;
  body: string;
  highlight?: string;
}

export const LEVELS_EN: Record<LevelId, LocalizedLevelEntry> = {
  L1: {
    shortName: 'L1 Prison',
    name: 'Chapter 1 · Abandoned Prison',
    subtitle: 'Escape from Cellblock 07 through the corridor, guard post, exercise yard, and outer gatehouse.',
    cartoucheTitle: 'Prison',
  },
  L2: {
    shortName: 'L2 Sewer',
    name: 'Chapter 2 · Underground Drainage',
    subtitle: 'Traverse flooded culverts, restore the pump room, and unseal the north outfall gate.',
    cartoucheTitle: 'Drainage',
  },
  L3: {
    shortName: 'L3 Town',
    name: 'Chapter 3 · Derelict Town',
    subtitle: 'Slip across empty streets, grocery, pharmacy, and town hall to reach the old rail station.',
    cartoucheTitle: 'Old Town',
  },
  L4: {
    shortName: 'L4 Precinct',
    name: 'Chapter 4 · Police Precinct',
    subtitle: 'Inspect the evidence vault and archives, cut building alarms, and climb to the rooftop.',
    cartoucheTitle: 'Precinct',
  },
  L5: {
    shortName: 'L5 Train',
    name: 'Chapter 5 · Freight Train',
    subtitle: 'Weave through stacked boxcars, lock the gangway bridge, and breach the reefer car and rail yard.',
    cartoucheTitle: 'Freight Train',
  },
  L6: {
    shortName: 'L6 Harbor',
    name: 'Chapter 6 · Harbor Warehouse',
    subtitle: 'Cross the container maze, tidal gangplank, and dock office to unlock the twin-key harbor gate.',
    cartoucheTitle: 'Harbor',
  },
  HIDDEN: {
    shortName: 'Archive',
    name: 'Hidden Chapter · Sealed Archive',
    subtitle: 'Place all six recovered relics onto the brass pedestals to uncover the 1984 lockdown truth.',
    cartoucheTitle: 'Secret Archive',
  },
};

export const LEVELS_JA: Record<LevelId, LocalizedLevelEntry> = {
  L1: {
    shortName: 'L1 廃刑務所',
    name: '第一章・廃刑務所',
    subtitle: '独房から廊下、看守詰所、運動場を経て正門衛兵所からの脱出を目指す。',
    cartoucheTitle: '廃刑務所',
  },
  L2: {
    shortName: 'L2 地下排水網',
    name: '第二章・地下排水網',
    subtitle: '浸水した暗渠とポンプ室を復旧し、閉鎖された北側水門を開く。',
    cartoucheTitle: '地下排水網',
  },
  L3: {
    shortName: 'L3 廃墟の町',
    name: '第三章・廃墟の町',
    subtitle: '無人の通り、雑貨店、薬局、町役場を巡り、旧駅の改札へ向かう。',
    cartoucheTitle: '廃墟の町',
  },
  L4: {
    shortName: 'L4 警察署',
    name: '第四章・旧警察署',
    subtitle: '証拠保管室と資料庫を調べ、館内警戒を解除して屋上へ抜ける。',
    cartoucheTitle: '旧警察署',
  },
  L5: {
    shortName: 'L5 貨物列車',
    name: '第五章・貨物列車',
    subtitle: '貨車と連結部を渡り、冷蔵貨車と操車場を突破して港へ向かう。',
    cartoucheTitle: '貨物列車',
  },
  L6: {
    shortName: 'L6 埠頭倉庫',
    name: '第六章・埠頭倉庫',
    subtitle: 'コンテナ迷路、桟橋の渡り板、港務室を経て埠頭の大水門を解錠する。',
    cartoucheTitle: '埠頭倉庫',
  },
  HIDDEN: {
    shortName: '隠し資料室',
    name: '隠し章・封印資料室',
    subtitle: '6つの隠し証拠品を真鍮の台座へ収め、1984年封鎖事件の真相を解き明かす。',
    cartoucheTitle: '封印資料室',
  },
};

export const ROOMS_EN: Record<RoomId, LocalizedRoomEntry> = {
  room_01_cell: { name: 'Solitary Cell', shortName: '01 Cell', mapLabel: 'Cell', role: 'Starting tutorial · bed recess, cistern, brick seam, cell door' },
  room_02_corridor: { name: 'Cellblock Corridor', shortName: '02 Corridor', mapLabel: 'Corridor', role: 'Patrol passage · padlocked key board, closet cover, storage branch' },
  room_03_guard: { name: 'Guard Duty Room', shortName: '03 Guard', mapLabel: 'Guard', role: 'Tool relay · locker keypad, desk recess, CCTV monitor' },
  room_04_yard: { name: 'Exercise Yard', shortName: '04 Yard', mapLabel: 'Yard', role: 'Outdoor stealth · toolbox, high-voltage breaker, fence & grapple' },
  room_05_gate: { name: 'Outer Gatehouse', shortName: '05 Gate', mapLabel: 'Gate', role: 'Chapter finale · twin keyholes, brass keypad, sliding gate & barrier' },
  room_06_storage: { name: 'Block Storage Room', shortName: '06 Storage', mapLabel: 'Storage', role: 'Optional branch · overhead beam recess + 1st hidden relic' },
  room_10_well: { name: 'Catchment Well', shortName: '10 Well', mapLabel: 'Well', role: 'L2 entry · access ladder and carved pipe-wall bearings' },
  room_11_junction: { name: 'Pipe Junction', shortName: '11 Junction', mapLabel: 'Junction', role: 'Fork routing · pressure valve wheel and twin branch tunnels' },
  room_12_pump: { name: 'Flooded Pump Room', shortName: '12 Pump', mapLabel: 'Pump', role: 'Water control · insert ceramic fuse and throw drainage breaker' },
  room_13_culvert: { name: 'Branch Culvert', shortName: '13 Culvert', mapLabel: 'Culvert', role: 'Low crawlway · clear debris blockage and recover masonry chisel' },
  room_14_blocked: { name: 'Blocked Brick Drain', shortName: '14 Blocked', mapLabel: 'Blocked', role: 'Breach passage · pry loose brickwork with masonry chisel' },
  room_15_passage: { name: 'Subterranean Passage', shortName: '15 Passage', mapLabel: 'Passage', role: 'Link tunnel · merges pump & breach routes toward valve lock' },
  room_16_service: { name: 'Service Gallery', shortName: '16 Service', mapLabel: 'Service', role: 'Branch supply · maintenance cabinet + 2nd hidden relic' },
  room_17_outgate: { name: 'Outfall Sluice Room', shortName: '17 Sluice', mapLabel: 'Sluice', role: 'L2 exit · fit spare valve wheel and raise heavy iron sluice' },
  room_20_street: { name: 'Foggy Old Street', shortName: '20 Street', mapLabel: 'Street', role: 'L3 entry · streetlamp numbers and ruined pillar cover' },
  room_21_grocery: { name: 'Old Grocery Store', shortName: '21 Grocery', mapLabel: 'Grocery', role: 'Interior search · shutter crank lock and hidden shelf slot' },
  room_22_alley: { name: 'Narrow Back Alley', shortName: '22 Alley', mapLabel: 'Alley', role: 'Connector · lift iron hatch to pharmacy and post storage' },
  room_23_pharmacy: { name: 'Abandoned Pharmacy', shortName: '23 Pharmacy', mapLabel: 'Pharmacy', role: 'Code clue · unlock medicine cabinet for station cipher' },
  room_24_kitchen: { name: 'Shop Back Kitchen', shortName: '24 Kitchen', mapLabel: 'Kitchen', role: 'Tool pickup · hearth ash compartment holds town hall key' },
  room_25_townhall: { name: 'Old Town Hall', shortName: '25 Hall', mapLabel: 'Town Hall', role: 'Main puzzle · side-door lock and evacuation date bulletin' },
  room_26_poststorage: { name: 'Post Office Storage', shortName: '26 Post', mapLabel: 'Post', role: 'Optional branch · sealed archive recess + 3rd hidden relic' },
  room_27_flat: { name: 'Second-Floor Flat', shortName: '27 Flat', mapLabel: 'Flat', role: 'Upper clue · wardrobe recess hides rail switch lever' },
  room_28_station: { name: 'Old Station Concourse', shortName: '28 Station', mapLabel: 'Station', role: 'L3 exit · enter cipher and throw switch lever to L4 Precinct' },
  room_30_lobby: { name: 'Precinct Main Lobby', shortName: '30 Lobby', mapLabel: 'Lobby', role: 'L4 entry · front desk recess holds precinct access card' },
  room_31_duty: { name: 'Precinct Duty Desk', shortName: '31 Duty', mapLabel: 'Duty Desk', role: 'Intel hub · radio and duty logs point to evidence date code' },
  room_32_evidence: { name: 'Sealed Evidence Vault', shortName: '32 Evidence', mapLabel: 'Evidence', role: 'Keypad vault · enter evidence date to retrieve archive key' },
  room_33_archive: { name: 'Precinct Records Room', shortName: '33 Records', mapLabel: 'Records', role: 'Document clue · wall map linking mezzanine branch and roof' },
  room_34_cells: { name: 'Holding Cells Wing', shortName: '34 Cells', mapLabel: 'Cells', role: 'Old lockup · bed recess conceals utility room service key' },
  room_35_utility: { name: 'Building Utility Room', shortName: '35 Utility', mapLabel: 'Utility', role: 'Alarm cutoff · throw main security breaker for rooftop pass' },
  room_36_mezzanine: { name: 'Archive Mezzanine', shortName: '36 Mezzanine', mapLabel: 'Mezzanine', role: 'Optional branch · overhead dossier rack + 4th hidden relic' },
  room_37_rooftop: { name: 'Rooftop Access Hall', shortName: '37 Roof', mapLabel: 'Rooftop', role: 'L4 exit · clear rooftop lockdown and drop onto L5 Freight Train' },
  room_40_carA: { name: 'Freight Car A', shortName: '40 Car A', mapLabel: 'Car A', role: 'L5 start · stacked crate crawlway and sliding cargo door' },
  room_41_carB: { name: 'Supply Car B', shortName: '41 Car B', mapLabel: 'Car B', role: 'Tool pickup · slice burlap rope to recover coupling pin' },
  room_42_gangway: { name: 'Coupling Gangway', shortName: '42 Gangway', mapLabel: 'Gangway', role: 'Car crossing · drop bridge plate and lock with iron pin' },
  room_43_crew: { name: 'Train Crew Cabin', shortName: '43 Crew', mapLabel: 'Crew', role: 'Control mechanism · throw air-brake lever and take valve key' },
  room_44_reefer: { name: 'Refrigerated Boxcar', shortName: '44 Reefer', mapLabel: 'Reefer', role: 'Hard branch · release pneumatic cold seal + 5th hidden relic' },
  room_45_yard: { name: 'Night Rail Yard', shortName: '45 Rail Yard', mapLabel: 'Rail Yard', role: 'Outdoor link · track switch and tail double-bolt wrench' },
  room_46_tail: { name: 'Rear Brake Platform', shortName: '46 Tail', mapLabel: 'Tail', role: 'L5 exit · unbolt twin rear latches into L6 Harbor Warehouse' },
  room_50_warehouse1: { name: 'Pier Warehouse 1', shortName: '50 Warehse 1', mapLabel: 'Warehse 1', role: 'L6 entry · pallet stacks and heavy container seal cutter' },
  room_51_containers: { name: 'Container Maze Yard', shortName: '51 Yard', mapLabel: 'Containers', role: 'Labyrinth · cut container lock to retrieve winch crank' },
  room_52_hatch: { name: 'Crane Rigging Loft', shortName: '52 Loft', mapLabel: 'Loft', role: 'Optional branch · high crane beam clue + 6th hidden relic' },
  room_53_dock: { name: 'Harbor Loading Berth', shortName: '53 Berth', mapLabel: 'Berth', role: 'Outdoor work · crank gantry rail door and take mooring rope' },
  room_54_plank: { name: 'Tidal Gangplank', shortName: '54 Plank', mapLabel: 'Gangplank', role: 'Water crossing · lash old hull plank with heavy mooring rope' },
  room_55_office: { name: 'Harbor Master Office', shortName: '55 Office', mapLabel: 'Office', role: 'Final clue · crack safe to claim Harbor Gate Key A' },
  room_56_booth: { name: 'Harbor Control Booth', shortName: '56 Booth', mapLabel: 'Control', role: 'Finale hub · verify Key A and code 7062 for Final Key B' },
  room_57_gate: { name: 'Harbor Main Gate', shortName: '57 Gate', mapLabel: 'Main Gate', role: 'Campaign finale · escape harbor (Normal) or enter Secret Archive' },
  room_99_archive: { name: 'Sealed Secret Archive', shortName: '99 Archive', mapLabel: 'Archive', role: 'Hidden chapter · place 6 relics on brass pedestals for True Ending' },
};

export const ROOMS_JA: Record<RoomId, LocalizedRoomEntry> = {
  room_01_cell: { name: '独房', shortName: '01 独房', mapLabel: '独房', role: '開始エリア・寝台の隙間／水槽／レンガ目地／鉄扉' },
  room_02_corridor: { name: '監房廊下・階段', shortName: '02 廊下', mapLabel: '廊下', role: '巡回通路・南京錠の鍵盤／木製ロッカー／倉庫分岐' },
  room_03_guard: { name: '看守詰所', shortName: '03 詰所', mapLabel: '詰所', role: '道具中継・鍵ロッカー暗証／机下隠し棚／監視盤' },
  room_04_yard: { name: '運動場・塀際', shortName: '04 運動場', mapLabel: '運動場', role: '屋外潜入・工具箱／遮断器／鉄条網／鉤縄' },
  room_05_gate: { name: '正門衛兵所', shortName: '05 衛兵所', mapLabel: '衛兵所', role: '終盤合流・二重鍵穴／真鍮テンキー／鉄柵門／遮断桿' },
  room_06_storage: { name: '監区倉庫', shortName: '06 倉庫', mapLabel: '倉庫', role: '任意分岐・梁の隠し棚＋第1の隠し証拠品' },
  room_10_well: { name: '集水井', shortName: '10 集水井', mapLabel: '集水井', role: 'L2開始・点検梯子と管壁の方向刻字' },
  room_11_junction: { name: '管路分岐点', shortName: '11 分岐点', mapLabel: '分岐点', role: '分岐判断・圧力バルブ輪と二系統暗渠' },
  room_12_pump: { name: '浸水ポンプ室', shortName: '12 ポンプ室', mapLabel: 'ポンプ室', role: '水位制御・ヒューズ装着と排水遮断器作動' },
  room_13_culvert: { name: '分岐暗渠', shortName: '13 暗渠', mapLabel: '暗渠', role: '低天井通路・瓦礫撤去と平タガネ入手' },
  room_14_blocked: { name: '閉塞レンガ道', shortName: '14 閉塞道', mapLabel: '閉塞道', role: '突破区画・平タガネで脆い赤レンガ壁を崩す' },
  room_15_passage: { name: '地下連絡道', shortName: '15 連絡道', mapLabel: '連絡道', role: '合流通路・ポンプ室と閉塞道が交わる弁錠前' },
  room_16_service: { name: '保守回廊', shortName: '16 保守廊', mapLabel: '保守廊', role: '分岐補給・保守ロッカー＋第2の隠し証拠品' },
  room_17_outgate: { name: '下水閘門室', shortName: '17 閘門室', mapLabel: '閘門室', role: 'L2出口・予備バルブ装着で旧市街への重鉄閘門を開放' },
  room_20_street: { name: '霧夜の旧市街', shortName: '20 旧市街', mapLabel: '旧市街', role: 'L3入口・街灯番号と崩れた石柱の遮蔽' },
  room_21_grocery: { name: '古い雑貨店', shortName: '21 雑貨店', mapLabel: '雑貨店', role: '屋内探索・シャッター錠と棚裏の隠し枠' },
  room_22_alley: { name: '狭い裏路地', shortName: '22 裏路地', mapLabel: '裏路地', role: '連絡路・鉄蓋を引き上げ薬局と郵便倉庫へ' },
  room_23_pharmacy: { name: '廃薬局', shortName: '23 薬局', mapLabel: '薬局', role: '暗号手掛かり・薬品棚の暗証から駅暗号を入手' },
  room_24_kitchen: { name: '店舗裏厨房', shortName: '24 裏厨房', mapLabel: '裏厨房', role: '道具入手・竈下の灰受けから役場通用鍵を入手' },
  room_25_townhall: { name: '旧町役場', shortName: '25 町役場', mapLabel: '町役場', role: '本筋仕掛け・通用口錠と掲示板の避難日付' },
  room_26_poststorage: { name: '郵便局倉庫', shortName: '26 郵便倉', mapLabel: '郵便倉', role: '任意分岐・封印文書棚＋第3の隠し証拠品' },
  room_27_flat: { name: '二階の旧住居', shortName: '27 旧住居', mapLabel: '旧住居', role: '高所手掛かり・箪笥隠し枠から転轍桿を入手' },
  room_28_station: { name: '旧駅コンコース', shortName: '28 旧駅', mapLabel: '旧駅', role: 'L3出口・暗証入力と転轍桿操作でL4警察署へ' },
  room_30_lobby: { name: '警察署一階ロビー', shortName: '30 ロビー', mapLabel: 'ロビー', role: 'L4入口・受付隠し棚から入館カードを入手' },
  room_31_duty: { name: '警察署当直室', shortName: '31 当直室', mapLabel: '当直室', role: '情報中継・無線と当直日誌が証拠室日付を示す' },
  room_32_evidence: { name: '封印証拠室', shortName: '32 証拠室', mapLabel: '証拠室', role: '暗証仕掛け・証拠日付入力で資料庫の銅鍵を入手' },
  room_33_archive: { name: '警察署資料庫', shortName: '33 資料庫', mapLabel: '資料庫', role: '文書手掛かり・地図壁と中二階分岐・屋上連絡' },
  room_34_cells: { name: '留置場区画', shortName: '34 留置場', mapLabel: '留置場', role: '旧監房・寝台下に配電室の保守鍵を隠匿' },
  room_35_utility: { name: '庁舎配電室', shortName: '35 配電室', mapLabel: '配電室', role: '警戒解除・主遮断器を切り屋上電子鍵を入手' },
  room_36_mezzanine: { name: '資料中二階', shortName: '36 中二階', mapLabel: '中二階', role: '任意分岐・旧調書吊棚＋第4の隠し証拠品' },
  room_37_rooftop: { name: '屋上連絡口', shortName: '37 屋上口', mapLabel: '屋上口', role: 'L4出口・屋上警戒解除後に非常梯子からL5貨物列車へ' },
  room_40_carA: { name: 'A号有蓋貨車', shortName: '40 A貨車', mapLabel: 'A貨車', role: 'L5開始・積み荷の木箱迷路と引き戸' },
  room_41_carB: { name: 'B号補給貨車', shortName: '41 B貨車', mapLabel: 'B貨車', role: '道具入手・麻袋の縄を断ち連結フックピンを入手' },
  room_42_gangway: { name: '貨車連結部', shortName: '42 連結部', mapLabel: '連結部', role: '車両横断・渡り板を下ろし鉄ピンで固定' },
  room_43_crew: { name: '列車乗務室', shortName: '43 乗務室', mapLabel: '乗務室', role: '操作仕掛け・空気弁レバー操作と気弁鍵を入手' },
  room_44_reefer: { name: '冷蔵貨車', shortName: '44 冷蔵車', mapLabel: '冷蔵車', role: '高難度分岐・空圧冷蔵扉を解除＋第5の隠し証拠品' },
  room_45_yard: { name: '夜間操車場', shortName: '45 操車場', mapLabel: '操車場', role: '屋外連絡・転轍操作と車尾用レンチ入手' },
  room_46_tail: { name: '車尾制動台', shortName: '46 車尾台', mapLabel: '車尾台', role: 'L5出口・車尾二重ボルトを外しL6埠頭倉庫へ' },
  room_50_warehouse1: { name: '第一埠頭倉庫', shortName: '50 第一倉', mapLabel: '第一倉', role: 'L6入口・パレット積荷とコンテナ切断器入手' },
  room_51_containers: { name: 'コンテナ迷路', shortName: '51 迷路場', mapLabel: 'コンテナ', role: '迷路区画・コンテナ錠を切断し巻上ハンドル入手' },
  room_52_hatch: { name: '吊具中二階', shortName: '52 吊具棚', mapLabel: '吊具棚', role: '任意分岐・クレーン梁の高所手掛かり＋第6の隠し証拠品' },
  room_53_dock: { name: '埠頭荷役場', shortName: '53 荷役場', mapLabel: '荷役場', role: '屋外作業・巻上機を回し係留ロープを回収' },
  room_54_plank: { name: '渡水桟橋板', shortName: '54 桟橋板', mapLabel: '桟橋板', role: '水上横断・係留ロープで旧船倉渡り板を固定' },
  room_55_office: { name: '港務事務所', shortName: '55 事務所', mapLabel: '事務所', role: '最終手掛かり・金庫から港湾主門鍵Aを入手' },
  room_56_booth: { name: '港湾制御室', shortName: '56 制御室', mapLabel: '制御室', role: '終盤合流・鍵Aと暗証7062認証で最終鍵Bを受領' },
  room_57_gate: { name: '港湾大水門', shortName: '57 大水門', mapLabel: '大水門', role: '最終出口・埠頭脱出（通常結末）または封印資料室へ' },
  room_99_archive: { name: '封印隠し資料室', shortName: '99 資料室', mapLabel: '資料室', role: '隠し章・6つの証拠品を台座へ収め真エンディングへ' },
};

export const COLLECTIBLES_EN: Record<CollectibleId, LocalizedCollectibleEntry> = {
  collectible_01: {
    name: 'Stopped Guard Pocket Watch',
    description: 'Engraved inside the lid: "02:14 Lockdown Begins." Its hands froze the instant the prison sealed.',
    loreText: 'Dossier Fragment I: Cellblock 07 was never decommissioned by law; power was cut at 02:14 and every transfer ledger was moved into the drainage tunnels.',
  },
  collectible_02: {
    name: 'Cast-Brass Conduit Tag',
    description: 'A verdigris-stained oval works plaque stamped "North Culvert · Direct to Old Town."',
    loreText: 'Dossier Fragment II: Rebuilt in the 1960s as a covert supply culvert, maintenance crews hauled sealed crates to the Old Town post office every midnight.',
  },
  collectible_03: {
    name: 'Faded Post Office Brass Seal',
    description: 'Heavy octagonal brass postmark worn down to read "Qinghe Town · Sealed Dispatch."',
    loreText: 'Dossier Fragment III: Residents were evacuated within three days. The post storage became a relay point shipping stamped kraft dossiers to the city precinct.',
  },
  collectible_04: {
    name: 'Archived Police Copper Badge',
    description: 'Oxidized badge #409 with six scratched characters on the reverse: "Evidence aboard train."',
    loreText: 'Dossier Fragment IV: Mezzanine files reveal an officer who tried to publish the roster; before reassignment he etched the trail onto his badge pointing to Freight Special #09.',
  },
  collectible_05: {
    name: 'Freight Lead Seal Tag',
    description: 'Cast lead clasp cut from the reefer car door, embossed "Special Train 09 · Pier 7."',
    loreText: 'Dossier Fragment V: Departing at 03:00, Freight Train 09 carried no civilian cargo—only waxed bundles of Cellblock 07 logs and transfer registries.',
  },
  collectible_06: {
    name: 'Harbor Master Brass Compass',
    description: 'Cracked nautical compass hiding secret archive coordinates and lock cadence inside its base lid.',
    loreText: 'Dossier Fragment VI: The freighter never sailed. Every ledger was moved overnight into the subterranean Secret Archive beneath Pier 7—where all six relics unlock the full truth.',
  },
};

export const COLLECTIBLES_JA: Record<CollectibleId, LocalizedCollectibleEntry> = {
  collectible_01: {
    name: '止まった看守の懐中時計',
    description: '裏蓋に「02:14 封鎖開始」と刻まれ、刑務所が完全閉鎖された瞬間に針が止まっている。',
    loreText: '記録断片一：第七監区は正式に廃止されたのではなく、深夜2時14分に強制停電・封鎖され、移送名簿はすべて地下排水網へ運ばれた。',
  },
  collectible_02: {
    name: '鋳造真鍮の管路番号札',
    description: '緑青に覆われた楕円形の工務銘板。「北線暗渠・旧市街直結」の刻印がある。',
    loreText: '記録断片二：1960年代に秘密補給路へ改修された暗渠を通り、保守班が毎週深夜に封印木箱を旧市街の郵便局倉庫へ搬入していた。',
  },
  collectible_03: {
    name: '褪せた郵便局の真鍮印',
    description: 'ずっしり重い八角形の真鍮消印。印面は「清河町・封印便」と摩耗している。',
    loreText: '記録断片三：旧市街の住民は三日で全員退去させられ、郵便倉庫が中継拠点となり、封印印の押された封筒が市街の警察署へ運ばれた。',
  },
  collectible_04: {
    name: '封印された警察銅バッジ',
    description: '番号409の酸化銅バッジ。裏面に「証拠は列車へ」と鋭く刻まれている。',
    loreText: '記録断片四：中二階の古調書は名簿公開を試みた署員の存在を記す。彼は転属前に原本の行方をバッジ裏に刻み、北駅発の貨物特別便を指し示した。',
  },
  collectible_05: {
    name: '貨物鉛封印プレート',
    description: '冷蔵貨車の留め金に掛かっていた鋳鉛封條。「第09号特別便・七号埠頭」と圧印がある。',
    loreText: '記録断片五：午前3時に発車した第9号貨物列車に一般貨物は無く、冷蔵車内はすべて防湿蝋紙で封じられた監区の実験・移送原簿だった。',
  },
  collectible_06: {
    name: '港務真鍮コンパス',
    description: 'ガラスに微細なひびが入った航海羅針盤。底蓋に「封印資料室」の隠し扉座標が刻まれている。',
    loreText: '記録断片六：貨物船はついに出港しなかった。全原簿は埠頭地下の封印資料室へ戻され、六つの証拠品が揃う場所こそ封鎖事件の最終真相である。',
  },
};

export const L1_ITEMS_EN: Record<ItemId, LocalizedItemEntry> = {
  mug: { name: 'Enamel Mug', description: 'Chipped cream enamel iron mug with dried tea stains inside.' },
  metal_sliver: { name: 'Thin Iron Sliver', description: 'Rusted sharpened strip hidden in the cistern; pries wood seams, grates, and mortar.' },
  note_pillow: { name: 'Pillow Note', description: 'Yellowed curled slip left by a former inmate with cell escape instructions.' },
  half_key: { name: 'Broken Key (Front)', description: 'Front half of a snapped iron key found under the bed board; needs its matching handle.' },
  hook: { name: 'Small Wire Hook', description: 'Slender bent wire hook hidden in south-wall mortar; reaches through the meal slot.' },
  half_key_2: { name: 'Broken Key (Handle)', description: 'Handle half of a broken key found beneath the corridor floor grate.' },
  repaired_key: { name: 'Joined Key', description: 'Both halves fitted snugly together; unlocks the corridor key-board padlock.' },
  guard_key: { name: 'Guard Room Key', description: 'Oxidized copper key stamped "Duty Room"; opens the far corridor iron gate.' },
  rope: { name: 'Old Hemp Rope', description: 'Coarse hemp rope stowed in the hydrant box; combines with iron hook and carabiner.' },
  main_key: { name: 'Main Gate Key', description: 'Heavy oxidized brass master key for the left keyhole at the outer gatehouse.' },
  master_key: { name: 'Warden Master Key', description: 'Steel master key for locked hardware and the right keyhole at the outer gatehouse.' },
  breaker_map: { name: 'Breaker Diagram', description: 'Hand-drawn yard plan marking the north wall breaker box and searchlight blind spots.' },
  pliers: { name: 'Rusted Pliers', description: 'Rubber-gripped duty room pliers for bending wire and gripping catches.' },
  screwdriver: { name: 'Flathead Screwdriver', description: 'Weathered wooden-handle driver; pries open rusted toolbox latches.' },
  flashlight: { name: 'Flashlight', description: 'Vintage metal torch; press [F] to toggle its warm beam in dark corners.' },
  key_card: { name: 'Guard Keycard', description: 'Faded magnetic pass hidden beneath the desk; unlocks the yard back door.' },
  iron_hook: { name: 'Heavy Iron Hook', description: 'Cast-iron hook from the yard toolbox; combines with rope and rope clip.' },
  wire_cutter: { name: 'Wire Cutters', description: 'Heavy insulated shears; cuts de-energized perimeter wire or drain grilles.' },
  rope_clip: { name: 'Rope Carabiner', description: 'Spring-loaded iron clip that secures hemp rope to the heavy iron hook.' },
  rope_hook: { name: 'Grappling Hook', description: 'Assembled rope, heavy hook, and carabiner for scaling the exercise yard wall.' },
  old_cloth: { name: 'Worn Cotton Rag', description: 'Dry heavy cloth from the debris pile; protects hands against jagged wire.' },
  spring: { name: 'Rusted Spring', description: 'Coiled iron spring salvaged from discarded yard machinery.' },
};

export const L1_ITEMS_JA: Record<ItemId, LocalizedItemEntry> = {
  mug: { name: 'ホーローカップ', description: '縁が欠けて黒鉄が覗くホーロー製カップ。底に乾いた茶渋が残る。' },
  metal_sliver: { name: '薄い鉄片', description: '水槽の溜まり水に隠された錆びた鉄片。木板の隙間やレンガ目地をこじ開けられる。' },
  note_pillow: { name: '枕下のメモ', description: '黄ばんだ古い紙切れ。前の収容者が残した独房脱出の手順が記されている。' },
  half_key: { name: '折れた鍵（先端）', description: '寝台板の隙間に隠されていた鉄鍵の前半。もう片方と組み合わる必要がある。' },
  hook: { name: '小さな鉄鉤', description: '南壁のレンガ隙間に差し込まれた細い針金鉤。配食口から外側の閂を払える。' },
  half_key_2: { name: '折れた鍵（持ち手）', description: '廊下の側溝格子下で見つけた鍵の柄。独房の先端と破断面が一致する。' },
  repaired_key: { name: '接合した鍵', description: '二片を噛み合わせた完全な鉄鍵。廊下の鍵盤南京錠を開けられる。' },
  guard_key: { name: '看守詰所の鍵', description: '「詰所」の番号が刻まれた酸化銅の鍵。廊下奥の鉄扉を開ける。' },
  rope: { name: '古い麻縄', description: '消火栓箱に隠されていた太い麻縄。鉄鉤と金具で壁越え道具に組める。' },
  main_key: { name: '正門の鍵', description: '重い酸化真鍮の主鍵。正門衛兵所の二重鍵穴（左側）に使用する。' },
  master_key: { name: 'マスターキー', description: '看守長支給の万能鉄鍵。施錠機構および正門二重鍵穴（右側）を開く。' },
  breaker_map: { name: '遮断器配置図', description: '運動場北塀の遮断箱と監視塔サーチライトの死角を描いた手描き図。' },
  pliers: { name: '錆びたペンチ', description: '劣化ゴム柄の作業ペンチ。留め具を掴み針金を曲げられる。' },
  screwdriver: { name: 'マイナスドライバー', description: '木柄の古びたドライバー。錆び付いた工具箱の留め金をこじ開けられる。' },
  flashlight: { name: '懐中電灯', description: '旧式金属懐中電灯。[F] キーで暖色の光を点滅させ暗所を照らせる。' },
  key_card: { name: '看守カードキー', description: '机下隠し棚にあった褪せた磁気カード。運動場へ通じる裏口を開く。' },
  iron_hook: { name: '重鉄フック', description: '工具箱内の鋳鉄鉤。麻縄・留め金具と組んで高塀へ掛けられる。' },
  wire_cutter: { name: 'ワイヤーカッター', description: '厚手の絶縁剪断鋏。停電後に鉄条網や排水格子を切り開ける。' },
  rope_clip: { name: 'ロープ留め金具', description: '鋳鉄製のバネ式カラビナ。麻縄と重鉄フックを強固に固定する。' },
  rope_hook: { name: '鉤縄', description: '麻縄・重鉄フック・留め金具を組み上げた登攀具。運動場の塀を越えられる。' },
  old_cloth: { name: '古い綿布', description: 'ゴミ山から拾った乾いた厚布。鋭い針金から手を保護できる。' },
  spring: { name: '錆びたバネ', description: '廃棄機械から外した鋳鉄の螺旋バネ。' },
};

export const CAMPAIGN_ITEMS_EN: Record<string, LocalizedItemEntry> = {
  storage_crowbar: { name: 'Storage Short Crowbar', description: 'Forged pry bar hidden beneath storage shelving; opens overhead beam paneling.' },
  sewer_wrench: { name: 'Heavy Pipe Wrench', description: 'Rusted cast-iron wrench capable of turning seized sewer valve wheels.' },
  pump_fuse: { name: 'Ceramic Fuse', description: 'Oilcloth-wrapped high-amp fuse that restores power to the flooded pump room.' },
  masonry_chisel: { name: 'Flat Masonry Chisel', description: 'Sharpened steel chisel for prying apart loose brickwork in blocked drains.' },
  valve_handle: { name: 'Spare Valve Wheel', description: 'Red cast-iron wheel from the service gallery; mounts onto the outfall twin shaft.' },
  shutter_crank: { name: 'Shutter Crank Rod', description: 'Bent iron crank that slots into the grocery shutter axle to raise a gap.' },
  alley_hook: { name: 'Cast-Iron Grate Hook', description: 'Long hook from the grocery shelf recess; lifts the alley iron floor hatch.' },
  kitchen_boltkey: { name: 'Town Hall Side Key', description: 'Brass key recovered from hearth ashes; unlocks the town hall side door.' },
  switch_lever_bar: { name: 'Track Switch Lever', description: 'Railroad switch handle hidden in the flat wardrobe; releases the station exit.' },
  precinct_card: { name: 'Precinct Access Card', description: 'Magnetic strip badge from the lobby counter; grants duty and evidence corridor access.' },
  archive_key: { name: 'Archive Copper Key', description: 'Dedicated copper records key retrieved from the keypad evidence rack.' },
  cell_bypass_key: { name: 'Utility Maintenance Key', description: 'Utility room key hidden in a holding cell bunk; allows cutting building security.' },
  rooftop_pass: { name: 'Rooftop Electronic Pass', description: 'Security pass released after cutting the main utility breaker.' },
  cargo_knife: { name: 'Cargo Rope Knife', description: 'Thick industrial blade for severing knotted burlap sacks in Car B.' },
  coupling_hook: { name: 'Coupling Lock Pin', description: 'Heavy cast-steel pin that locks the gangway bridge plate between cars.' },
  crew_valve_key: { name: 'Crew Air-Valve Key', description: 'Square air-valve key from the crew desk; releases the pneumatic reefer seal.' },
  tail_bolt_wrench: { name: 'Twin-Bolt Tail Wrench', description: 'Extended box wrench from the rail yard switch; unbolts the rear platform latches.' },
  seal_cutter: { name: 'Container Seal Cutter', description: 'Heavy cable shears that snap lead seals and iron locks in the container yard.' },
  winch_crank: { name: 'Winch Hand Crank', description: 'Steel winch handle found between containers; raises the berth gantry door.' },
  mooring_rope: { name: 'Heavy Mooring Rope', description: 'Thick nylon hawser from the dock bollard; secures the tidal gangplank.' },
  dock_key_alpha: { name: 'Harbor Main Key A', description: 'First control-booth master key recovered from the Harbor Master safe.' },
  dock_key_beta: { name: 'Harbor Main Key B', description: 'Final harbor gate clearance key issued after verifying Key A and code 7062.' },
};

export const CAMPAIGN_ITEMS_JA: Record<string, LocalizedItemEntry> = {
  storage_crowbar: { name: '倉庫の短バール', description: '鉄棚の下に隠された鍛造バール。天井梁の隠し板をこじ開けられる。' },
  sewer_wrench: { name: '大型パイプレンチ', description: '錆びた鋳鉄レンチ。固着した下水バルブ輪を回せる。' },
  pump_fuse: { name: 'セラミックヒューズ', description: '油布に包まれた高電流ヒューズ。浸水ポンプ室の電源を復旧する。' },
  masonry_chisel: { name: '平口レンガタガネ', description: '刃先を研いだ鋼製タガネ。閉塞区画の脆い赤レンガ壁を崩せる。' },
  valve_handle: { name: '予備バルブハンドル', description: '保守回廊の工具棚にあった赤い鋳鉄輪。閘門室の二重軸に装着する。' },
  shutter_crank: { name: 'シャッター巻き柄', description: '錆びたクランク鉄棒。雑貨店シャッターの軸に差し込み隙間を開ける。' },
  alley_hook: { name: '鋳鉄マンホール鉤', description: '雑貨店の隠し枠で見つけた長柄鉄鉤。裏路地の鉄蓋を引き上げる。' },
  kitchen_boltkey: { name: '役場通用口の鍵', description: '竈下の灰から見つけた銅鍵。旧町役場の通用口を開ける。' },
  switch_lever_bar: { name: '転轍機レバー桿', description: '二階住居の箪笥に隠されていた鉄道転轍桿。旧駅の改札門を解除する。' },
  precinct_card: { name: '警察署入館カード', description: '受付隠し棚の磁気カード。当直室と証拠室廊下へ通行できる。' },
  archive_key: { name: '資料庫の銅鍵', description: '証拠棚の暗証錠内から取り出した資料庫専用の銅鍵。' },
  cell_bypass_key: { name: '配電室保守鍵', description: '旧留置場の寝台下に隠された配電室鍵。館内警戒解除に使う。' },
  rooftop_pass: { name: '屋上通行電子鍵', description: '配電室の主遮断器を切った後に取り出せる屋上扉の電子鍵。' },
  cargo_knife: { name: '貨物用ロープ切り', description: '厚刃の工業ナイフ。B号貨車の固く結ばれた麻袋の縄を切断できる。' },
  coupling_hook: { name: '連結固定ピン', description: '重鋳鋼の固定ピン。車両間の渡り板を確実にロックする。' },
  crew_valve_key: { name: '乗務室エア弁鍵', description: '乗務室机の角型気弁鍵。冷蔵貨車の空圧扉ロックを解除する。' },
  tail_bolt_wrench: { name: '車尾二重ボルトレンチ', description: '操車場の転轍機脇で拾った延長メガネレンチ。車尾台の二重栓を外す。' },
  seal_cutter: { name: 'コンテナ封印カッター', description: '大型ケーブルカッター。コンテナ迷路の鉛封印と鉄錠を切断する。' },
  winch_crank: { name: '巻上機ハンドル', description: 'コンテナ隙間にあった鋼製クランク。荷役場の吊り扉を引き上げる。' },
  mooring_rope: { name: '係留太ロープ', description: '荷役場の係柱から外したナイロン太索。渡水桟橋板を固定できる。' },
  dock_key_alpha: { name: '港湾主門キー A', description: '港務事務所の金庫から得た制御室用の第一主鍵。' },
  dock_key_beta: { name: '港湾主門キー B', description: '制御室で鍵Aと暗証7062を照合し発行される大水門の最終解放鍵。' },
};

export const L1_CLUES_EN: Record<ClueId, LocalizedClueEntry> = {
  clue_wall_carving: {
    title: 'South Wall Geometric Carvings',
    source: 'Solitary Cell · South Plaster Wall',
    body: 'Three symbols deeply gouged with fingernails and iron: a Triangle (3 sides), a Square (4 sides), and a Circle (0 corners). A faint arrow indicates reading order.',
    highlight: 'Sequence: △ (3) -> □ (4) -> ○ (0)',
  },
  clue_note_pillow: {
    title: 'Former Inmate’s Note',
    source: 'Solitary Cell · Beneath Pillow',
    body: '"A sharpened sliver hides in the toilet cistern—keep it from the guards. Roll back the straw mat and pry the loose bed board for half a key. A wire hook sits in the mortar under the south window. Slide open the meal slot and trip the outer bolt."',
    highlight: 'Order: Cistern sliver -> Bed recess + South hook -> Trip door latch via meal slot',
  },
  clue_duty_roster: {
    title: 'Corridor Duty Roster & Patrol Chart',
    source: 'Corridor · Cork Noticeboard',
    body: 'Yellowed logs show the patrol spotlight sweeps every ten seconds; step into the wooden closet to evade sight. Margin note: "Key-board padlock key snapped in two—other half dropped under the floor grate; hemp rope inside hydrant box."',
    highlight: 'Join both broken halves -> Unlock key board -> Take Guard Room Key',
  },
  clue_stair_peephole: {
    title: 'Stair Door Peephole Scratching',
    source: 'Corridor · Cast-Iron Stair Door',
    body: 'Welded shut from outside, yet lifting the iron peephole shutter reveals two faint digits scratched into the inner frame beside the note: "First two digits of Guard Key Locker."',
    highlight: 'Key Locker first two digits: 4 7 _ _',
  },
  clue_file_note: {
    title: 'Filing Drawer Torn Memo',
    source: 'Guard Duty Room · Grey-Green Filing Cabinet',
    body: 'Ash-smudged slip at the back of the drawer: "Quarterly locker code updated. First two digits keep the stair frame number; last two changed to 2 and 9. Back-door keycard stored in under-desk secret drawer."',
    highlight: 'Key Locker last two digits: _ _ 2 9 (Full code: 4729)',
  },
  clue_hidden_note: {
    title: 'Hidden Compartment Access Note',
    source: 'Guard Duty Room · Under-Desk Secret Drawer',
    body: 'Alongside the guard keycard sits a yard protocol memo: "Check the yard CCTV feed to time the watchtower sweep before stepping outside, then use the screwdriver to pry the shelter toolbox."',
    highlight: 'Back door requires the Guard Keycard',
  },
  clue_monitor_yard: {
    title: 'Yard CCTV Feed',
    source: 'Guard Duty Room · CRT Monitor',
    body: 'Switching to the yard camera shows the north wire fence crackling with live current, a cast-iron breaker box mounted along the northwest wall, and the watchtower beam sweeping across the open yard.',
    highlight: 'Do not touch the electrified fence; evade the beam and pull the breaker lever first',
  },
  clue_breaker_map: {
    title: 'Yard Breaker & Escape Sketch',
    source: 'Guard Duty Room · Inside Key Locker',
    body: 'Hand-drawn blueprint marks three exits once the breaker is pulled: cut the north wire fence with wire cutters, shear the drainage grate, or combine rope + heavy hook + carabiner to scale the perimeter wall.',
    highlight: 'After cutting power: Cut fence / Cut drain / Grapple wall all reach the Gatehouse',
  },
  clue_gate_logbook: {
    title: 'Gatehouse Shift Logbook',
    source: 'Outer Gatehouse · Veneered Desk',
    body: 'Final page handover formula: "Insert both Main Gate Key and Master Key into the twin keyholes, then enter four digits on the brass keypad: first three from the cell south wall shape sides (△ □ ○), final digit equals total cellblock rooms (5)."',
    highlight: 'Outer Gate Keypad: 3 4 0 5 (Insert twin keys + unlock keypad to escape)',
  },
};

export const L1_CLUES_JA: Record<ClueId, LocalizedClueEntry> = {
  clue_wall_carving: {
    title: '南壁の幾何学刻痕',
    source: '独房・南側漆喰壁',
    body: '爪と鉄片で深く刻まれた三つの図形：三角形（3辺）、正方形（4辺）、円形（0角）。脇に細い矢印で順番が示されている。',
    highlight: '刻痕の順：△（3） → □（4） → ○（0）',
  },
  clue_note_pillow: {
    title: '前の収容者のメモ',
    source: '独房・枕の下',
    body: '「水槽に研いだ鉄片を隠した。看守に見つかるな。茣蓙を巻き、寝台板の隙間をこじれば折れた鍵の前半が出る。南の明かり取り下のレンガ目地に小鉄鉤。配食口を開け、外側の閂を引っ掛けて廊下へ出ろ。」',
    highlight: '手順：水槽の鉄片 → 寝台板＋南壁鉄鉤 → 配食口から閂を解錠',
  },
  clue_duty_roster: {
    title: '廊下当直表と巡回図',
    source: '廊下・コルク掲示板',
    body: '巡回ライトは10秒ごとに廊下を照らす。光が来たら木製ロッカーへ隠れよ。欄外に「鍵盤南京錠の鍵が折れ、柄は側溝格子下へ落下。消火栓箱に麻縄あり」と走り書き。',
    highlight: '二片の折れた鍵を接合 → 鍵盤南京錠を解錠 → 看守詰所の鍵を入手',
  },
  clue_stair_peephole: {
    title: '階段扉覗き穴の刻字',
    source: '廊下・鋳鉄階段扉',
    body: '外側から溶接され通行不能だが、覗き穴の鉄蓋を上げると枠内側に二桁の数字が刻まれ、「詰所鍵ロッカー上二桁」と記されている。',
    highlight: '鍵ロッカー暗証上二桁：4 7 _ _',
  },
  clue_file_note: {
    title: 'ファイル引出しの残片',
    source: '看守詰所・灰緑書庫',
    body: '引出し奥に灰の付いた覚書：「今期の鍵ロッカー4桁を更新。上二桁は階段枠の刻号を踏襲し、下二桁を3桁目2・4桁目9へ変更。カードキーは机下の隠し棚に保管。」',
    highlight: '鍵ロッカー暗証下二桁：_ _ 2 9（全桁：4729）',
  },
  clue_hidden_note: {
    title: '隠し棚の入退室覚書',
    source: '看守詰所・机下隠し棚',
    body: '看守カードキーと共に運動場規則が記されている：「夜間に出る前に監視画面でサーチライト周期を確認し、ドライバーで庇下の工具箱を開けよ。」',
    highlight: '裏口の開放には看守カードキーが必要',
  },
  clue_monitor_yard: {
    title: '監視モニター運動場映像',
    source: '看守詰所・監視モニター',
    body: '運動場カメラへ切り替えると、北塀の鉄条網に通電火花が走り、北西壁に鋳鉄遮断箱が掛かっている。監視塔のサーチライトが数秒間隔で中央を掃射している。',
    highlight: '停電前に高圧鉄条網へ触れるな。光をかわし遮断器レバーを下ろせ',
  },
  clue_breaker_map: {
    title: '運動場遮断器配置図',
    source: '看守詰所・鍵ロッカー内部',
    body: '手描き見取り図に三つの突破口が記されている：遮断器を落とした後、ワイヤーカッターで北側鉄条網か排水格子を切断するか、「麻縄＋重鉄フック＋留め金具」で塀を越えて正門衛兵所へ入れる。',
    highlight: '遮断後：鉄条網切断／排水格子切断／鉤縄登攀 いずれも衛兵所へ通じる',
  },
  clue_gate_logbook: {
    title: '衛兵所出入り台帳',
    source: '正門衛兵所・木目小卓',
    body: '最終頁の引継式：「外大門開放には機構壁の二重鍵穴へ正門鍵とマスターキーを挿し、真鍮テンキーへ4桁入力。前三桁は独房南壁の図形辺数順（△ □ ○）、末尾は監区総室数（5）。」',
    highlight: '正門テンキー：3 4 0 5（二重鍵挿入＋暗証解除で脱出可能）',
  },
};

/** Exact translations for common L1 / Engine hover labels & inspect labels */
export const DYNAMIC_TEXT_MAP: Record<string, { en: string; ja: string }> = {
  // L1 interactables & inspect spots
  '鐵水箱蓋': { en: 'Iron Cistern Lid', ja: '鉄製水槽の蓋' },
  '草蓆': { en: 'Straw Mat', ja: '茣蓙（ござ）' },
  '舊木床板': { en: 'Old Wooden Bed Board', ja: '古い寝台板' },
  '枕頭': { en: 'Pillow', ja: '枕' },
  '搪瓷杯': { en: 'Enamel Mug', ja: 'ホーローカップ' },
  '南牆磚縫': { en: 'South Wall Brick Seam', ja: '南壁のレンガ目地' },
  '南牆幾何刻痕': { en: 'South Wall Carvings', ja: '南壁の幾何学刻痕' },
  '遞食口小閘': { en: 'Meal Slot Hatch', ja: '配食口の小扉' },
  '牢房鐵門': { en: 'Solitary Cell Door', ja: '独房の鉄扉' },
  '木壁櫥': { en: 'Wooden Closet', ja: '木製ロッカー' },
  '木桌': { en: 'Wooden Desk', ja: '木製の机' },
  '軟木告示板': { en: 'Cork Noticeboard', ja: 'コルク掲示板' },
  '樓梯門觀察孔': { en: 'Stair Door Peephole', ja: '階段扉の覗き穴' },
  '地溝格板': { en: 'Floor Drain Grate', ja: '側溝の鉄格子' },
  '消防栓箱': { en: 'Fire Hydrant Box', ja: '消火栓箱' },
  '鑰匙板掛鎖': { en: 'Key-Board Padlock', ja: '鍵盤の南京錠' },
  '走廊盡頭鐵門': { en: 'Far Corridor Iron Gate', ja: '廊下奥の鉄扉' },
  '東側儲藏室門': { en: 'East Storage Room Door', ja: '東側の倉庫扉' },
  '牆面鑰匙密碼櫃': { en: 'Wall Key Locker', ja: '壁掛け鍵ロッカー' },
  '灰綠檔案抽屜': { en: 'Filing Cabinet Drawer', ja: '書庫の引き出し' },
  '辦公桌下暗格': { en: 'Under-Desk Secret Drawer', ja: '机下の隠し棚' },
  '監視器螢幕': { en: 'CCTV Monitor', ja: '監視モニター' },
  '值班室工具組': { en: 'Duty Room Toolset', ja: '詰所の工具一式' },
  '值班室後門': { en: 'Guard Room Back Door', ja: '詰所の裏口' },
  '鐵皮棚下工具箱': { en: 'Shelter Toolbox', ja: '庇下の工具箱' },
  '高壓斷電箱': { en: 'High-Voltage Breaker Box', ja: '高圧遮断器ボックス' },
  '北側鐵絲網': { en: 'North Wire Fence', ja: '北側の鉄条網' },
  '牆腳排水溝鐵柵': { en: 'Wall Drain Grille', ja: '塀際の排水格子' },
  '圍牆高處掛點': { en: 'Perimeter Wall Grapple Point', ja: '高塀の鉤掛け地点' },
  '機構牆雙鑰孔': { en: 'Twin Keyhole Console', ja: '機構壁の二重鍵穴' },
  '氧化黃銅密碼盤': { en: 'Oxidized Brass Keypad', ja: '酸化真鍮テンキー' },
  '出入登記簿': { en: 'Shift Logbook', ja: '出入り台帳' },
  '監獄外大門': { en: 'Outer Prison Gate', ja: '刑務所の外大門' },
  '地下排水檢修口': { en: 'Underground Drain Hatch', ja: '地下排水の点検口' },
  // Initial & common status messages
  '你在潮濕陰暗的單人牢房中醒來。仔細搜尋床鋪、水箱與牆面線索。': {
    en: 'You wake inside a damp, dim solitary cell. Search the bunk, toilet cistern, and wall markings.',
    ja: '湿った薄暗い独房で目を覚ました。寝台、水槽、壁の痕跡を丹念に調べよう。',
  },
  '你從木壁櫥走了出來。': {
    en: 'You step out of the wooden closet.',
    ja: '木製ロッカーから外へ出た。',
  },
  '正在初始化監獄場景……': {
    en: 'Initializing prison scene...',
    ja: '刑務所シーンを初期化しています……',
  },
  '正在切換場景……': {
    en: 'Transitioning scene...',
    ja: 'シーンを切り替えています……',
  },
  '場景資源載入失敗，請重試。': {
    en: 'Failed to load scene assets. Please retry.',
    ja: 'シーン資源の読み込みに失敗しました。再試行してください。',
  },
  '巡邏光束正逼近走廊！立即躲入西側木壁櫥！': {
    en: 'Patrol spotlight sweeping the corridor! Hide in the west closet!',
    ja: '巡回ライトが廊下に接近中！西側の木製ロッカーへ隠れろ！',
  },
  '瞭望台掃燈正在逼近！躲至鐵皮棚下掩蔽！': {
    en: 'Watchtower beam approaching! Take cover under the tin shelter!',
    ja: '監視塔のサーチライトが接近中！トタン庇の下へ身を隠せ！',
  },

  // Bespoke L1 room_01_cell..room_05_gate hover & inspect labels / captions
  'B-04 搪瓷編號牌': { en: 'Cell B-04 Enamel Plaque', ja: 'B-04 ホーロー番号板' },
  '鏽蝕掉漆的監室編號牌：B-04 單人禁閉牢房。': {
    en: 'A rusted, chipping enamel cell plaque reading: B-04 Solitary Cell.',
    ja: '錆びて塗装の剥げた監房番号板：B-04 単独懲罰房。',
  },
  '監區管理規章海報': { en: 'Cellblock Regulations Poster', ja: '監区管理規程ポスター' },
  '泛黃水漬的監區管理規章，角落以舊膠帶黏貼。': {
    en: 'Yellowed, water-stained prison regulations taped at the corners.',
    ja: '黄ばんで水染みのついた監区規程。四隅が古いテープで留められている。',
  },
  '東牆正字計數刻痕': { en: 'East Wall Tally Marks', ja: '東壁の日数刻痕' },
  '歷年囚犯用碎石在抹灰牆上刻下的正字天數。': {
    en: 'Tally strokes scratched into plaster by past inmates counting the days.',
    ja: '歴代の収監者が小石で漆喰に刻んだ日数の正字。',
  },
  '東牆簡筆刮畫（山與太陽）': { en: 'East Wall Scratch Drawing (Mountains & Sun)', ja: '東壁の線刻画（山と太陽）' },
  '粗糙刮出的遠山、太陽與飛鳥，彷彿有人曾渴望重見天日。': {
    en: 'Crude mountains, sun, and birds scratched into plaster — someone longed for daylight.',
    ja: '荒削りに刻まれた遠山と太陽、飛ぶ鳥。誰かが再び外の日差しを望んだ痕跡だ。',
  },
  '水泥地面裂縫': { en: 'Concrete Floor Crack', ja: 'コンクリート床の亀裂' },
  '一條深色細裂縫自門檻一路蔓延至鐵床腳邊。': {
    en: 'A dark hairline crack runs from the threshold to the iron bunk leg.',
    ja: '暗い細かな亀裂が扉の敷居から鉄製寝台の脚元まで伸びている。',
  },
  '南牆三符號刻痕 △ □ ○': { en: 'South Wall Carvings △ □ ○', ja: '南壁の三記号刻痕 △ □ ○' },
  '南牆抹灰處刻著三個幾何符號與箭頭順序：△ → □ → ○（已自動記入筆記）。': {
    en: 'Three geometric symbols carved with arrows: △ → □ → ○ (recorded in notebook).',
    ja: '南壁の漆喰に三つの幾何学記号と矢印順が刻まれている：△ → □ → ○（手記に記録済）。',
  },
  '檢視南牆磚縫（小鐵鉤）': { en: 'Inspect South Brick Seam (Wire Hook)', ja: '南壁レンガ目地を調べる（小鉄鉤）' },
  '半截鑰匙（前段）': { en: 'Broken Key (Front Half)', ja: '折れた鍵（先端）' },
  '草蓆（捲起）': { en: 'Straw Mat (Roll Up)', ja: '茣蓙（巻き上げる）' },
  '檢查枕頭與枕下字條': { en: 'Check Pillow & Hidden Note', ja: '枕と下のメモを調べる' },
  '枕下字條': { en: 'Pillow Note', ja: '枕下のメモ' },
  '搪瓷碗與舊鐵勺': { en: 'Enamel Bowl & Rusty Spoon', ja: 'ホーロー椀と古い鉄匙' },
  '掉漆露鐵的搪瓷飯碗，裡面橫放著生鏽的舊鐵勺。': {
    en: 'A chipped enamel prison bowl with a rusted iron spoon resting inside.',
    ja: '塗装の剥げたホーロー飯椀の中に、錆びた古い鉄匙が横たわっている。',
  },
  '床邊泛黃舊書': { en: 'Yellowed Bedside Book', ja: '枕元の黄ばんだ古書' },
  '封皮受潮發霉的精裝舊書，書頁泛黃捲曲且字跡模糊。': {
    en: 'A mildewed hardcover with curled, faded pages barely legible.',
    ja: '湿気でカビた古びた上製本。紙面は黄ばんで反り、文字もかすれている。',
  },
  '薄鐵片': { en: 'Thin Metal Sliver', ja: '薄い鉄片' },
  '生鏽鑄鐵水箱細節': { en: 'Rusted Cast-Iron Cistern Detail', ja: '錆びた鋳鉄水槽の詳細' },
  '生鐵水箱邊緣滿佈鏽皮，水箱蓋可掀開檢視內部。': {
    en: 'Flaking rust lines the rim; the cistern lid can be lifted to inspect inside.',
    ja: '鋳鉄水槽の縁は錆に覆われている。蓋を持ち上げて内部を調べられる。',
  },
  '生鏽鐵水箱': { en: 'Rusted Iron Cistern', ja: '錆びた鉄水槽' },
  '西牆舊毛巾': { en: 'West Wall Damp Towel', ja: '西壁の古いタオル' },
  '灰舊發硬的棉布毛巾，長期受潮起毛且帶有細小破洞。': {
    en: 'A stiff, grey cotton towel frayed and perforated by years of damp.',
    ja: '湿気で硬く毛羽立った灰色の綿タオル。細かな穴が空いている。',
  },
  '鑄鐵手銬環板': { en: 'Cast-Iron Shackle Ring', ja: '鋳鉄の手錠金具' },
  '鉚釘釘死在磚牆上的重型手銬鐵環，邊緣因長期摩擦微露銀灰。': {
    en: 'A riveted iron shackle ring bolted into brick, worn bright along its rim.',
    ja: 'レンガ壁に鋲留めされた重い手錠環。縁が長年の摩擦で鈍く光っている。',
  },
  '天花板走線與煤氣管': { en: 'Ceiling Wiring & Gas Pipe', ja: '天井の配線とガス管' },
  '橫跨長廊頂部的生鏽煤氣管與下垂老舊電線，管壁佈滿水漬與灰垢。': {
    en: 'Rusted gas pipes and sagging cables cross the corridor ceiling under grime.',
    ja: '廊下の天井を横切る錆びたガス管と垂れた旧配線。水染みと煤がこびりついている。',
  },
  '盡頭生鐵門（往警衛值班室）': { en: 'Far Iron Gate (To Guard Duty Room)', ja: '廊下奥の鉄扉（看守詰所へ）' },
  '兩排牢門與 B-01 編號牌': { en: 'Cell Row & B-01 Plaque', ja: '牢扉の列とB-01番号板' },
  '走廊兩側成排的鏽鐵欄杆門與搪瓷編號牌，門框滿佈歷年抓痕。': {
    en: 'Rows of barred cell doors with enamel plaques, frames scarred by scratch marks.',
    ja: '両側に並ぶ錆びた鉄格子扉と番号板。扉枠には長年の引っかき傷が残る。',
  },
  '地面碎屑與菸蒂': { en: 'Floor Debris & Cigarette Butts', ja: '床の破片と吸い殻' },
  '翹起的油地氈邊堆積著碎磚、菸蒂與泛黃舊報紙殘片。': {
    en: 'Crumbled brick, cigarette butts, and yellowed newspaper scraps gather along torn linoleum.',
    ja: 'めくれたリノリウムの縁に、レンガ片や吸い殻、古い新聞紙の切れ端が溜まっている。',
  },
  '檢視告示板值班表與巡邏圖': { en: 'Inspect Duty Roster & Patrol Map', ja: '掲示板の当番表と巡回図を調べる' },
  '軟木告示板值班表': { en: 'Corkboard Duty Roster', ja: 'コルク掲示板の当番表' },
  '巡邏間隔 10 秒，可躲西側木壁櫥；斷鑰後半截掉入地溝，消防栓內備有麻繩。': {
    en: '10-second patrol cycle; hide in west closet. Broken key tail fell in drain; rope is in hydrant.',
    ja: '巡回間隔10秒、西側ロッカーに隠れられる。折れた鍵の柄は側溝、麻縄は消火栓箱内。',
  },
  '值班室鑰匙': { en: 'Guard Room Key', ja: '看守詰所の鍵' },
  '鑰匙板掛鎖與值班室鑰匙': { en: 'Key-Board Padlock & Guard Room Key', ja: '鍵盤の南京錠と看守詰所の鍵' },
  '鑰匙掛板與牆上鐵鉤': { en: 'Key Pegboard & Iron Hooks', ja: '鍵掛け板と壁の鉄鉤' },
  '舊松木掛板釘有一排彎曲鐵鉤，值班室鑰匙被生鏽鐵鏈與黃銅掛鎖鎖住。': {
    en: 'Bent iron hooks line the old pine board; the Guard Room Key is padlocked by a chain.',
    ja: '古い松板に曲がった鉄鉤が並び、看守詰所の鍵が錆びた鎖と真鍮錠で留められている。',
  },
  '舊木壁櫥（可開啟／躲藏）': { en: 'Old Wooden Closet (Open / Hide)', ja: '古い木製ロッカー（開閉／隠れる）' },
  '舊麻繩': { en: 'Old Hemp Rope', ja: '古い麻縄' },
  '樓梯鐵門與觀察孔': { en: 'Stair Iron Door & Peephole', ja: '階段鉄扉と覗き穴' },
  '備品儲藏室（分支房）': { en: 'Supply Storage Room (Branch)', ja: '備品倉庫（分岐）' },
  '走廊電箱與標籤': { en: 'Corridor Electrical Box & Warning Label', ja: '廊下の配電箱と警告札' },
  '老舊生鏽的走廊配電箱，箱蓋貼著褪色的高壓警告標籤。': {
    en: 'A rusted corridor junction box bearing a faded high-voltage warning decal.',
    ja: '古びて錆びた廊下の配電箱。蓋には色褪せた高圧警告ラベルが貼られている。',
  },
  '半截鑰匙（後段）': { en: 'Broken Key (Handle Half)', ja: '折れた鍵（柄）' },
  '地面生鐵格板': { en: 'Cast-Iron Floor Grate', ja: '床の鋳鉄格子' },
  '黑殼老式收音機': { en: 'Vintage Black Radio', ja: '黒い旧式ラジオ' },
  '黑殼老式收音機停在沙沙雜訊波段，天線拉出半截。': {
    en: 'An old black radio hissing on dead static with its antenna half-extended.',
    ja: '砂嵐の雑音に留まった黒い旧式ラジオ。アンテナが半分だけ伸びている。',
  },
  '生鏽鉗子': { en: 'Rusty Pliers', ja: '錆びたペンチ' },
  '一字起子': { en: 'Flathead Screwdriver', ja: 'マイナスドライバー' },
  '老式手電筒': { en: 'Vintage Flashlight', ja: '旧式懐中電灯' },
  '警衛鑰匙卡': { en: 'Guard Keycard', ja: '看守カードキー' },
  '桌下暗格抽屜': { en: 'Under-Desk Secret Drawer', ja: '机下の隠し引き出し' },
  '破損皮革警衛椅': { en: 'Torn Leather Guard Chair', ja: '破れた革の看守椅子' },
  '破損皮革旋轉椅，椅背裂開露出舊海綿，滾輪積滿灰塵。': {
    en: 'A cracked swivel chair exposing yellow foam, its casters caked in dust.',
    ja: '背もたれが裂けて古いスポンジが覗く革張り回転椅子。車輪は埃まみれだ。',
  },
  '舊式檔案櫃與檔案箱': { en: 'Filing Cabinet & Archive Boxes', ja: '旧式書庫と書類箱' },
  '綠灰色鐵皮檔案櫃，上層堆疊多年未整理的值班檔案箱。': {
    en: 'A grey-green metal cabinet stacked with years of unsorted shift archive boxes.',
    ja: '灰緑色の鉄製書庫。上段には長年未整理の当直記録箱が積まれている。',
  },
  '檔案櫃抽屜': { en: 'Filing Cabinet Drawer', ja: '書庫の引き出し' },
  '大門鑰匙': { en: 'Main Gate Key', ja: '正門の鍵' },
  '萬用鑰匙': { en: 'Master Key', ja: 'マスターキー' },
  '斷電位置圖': { en: 'Breaker Location Map', ja: '遮断器配置図' },
  '警衛鑰匙櫃（密碼鎖）': { en: 'Guard Key Locker (Keypad)', ja: '看守鍵ロッカー（暗証錠）' },
  '警衛鑰匙櫃細節': { en: 'Guard Key Locker Detail', ja: '看守鍵ロッカーの詳細' },
  '東牆金屬鑰匙櫃，密碼鎖盤按鍵 7、3、9 磨損最明顯。': {
    en: 'Metal key cabinet on the east wall; keys 7, 3, and 9 show the heaviest wear.',
    ja: '東壁の金属製鍵ロッカー。テンキーの7・3・9番が特に摩耗している。',
  },
  '老式琺瑯小冰箱': { en: 'Vintage Enamel Mini-Fridge', ja: '旧式ホーロー小型冷蔵庫' },
  '老式琺瑯小冰箱門縫泛黃，上方放著生鏽彈藥箱。': {
    en: 'A yellowed enamel mini-fridge topped with a rusted steel ammo crate.',
    ja: '扉の隙間が黄ばんだ小型冷蔵庫。上に錆びた弾薬箱が置かれている。',
  },
  '舊衣帽架與警衛外套': { en: 'Coat Rack & Guard Overcoat', ja: 'コート掛けと看守コート' },
  '衣帽架掛著積灰舊警衛外套與大盤帽，底座斜靠著一把舊黑傘。': {
    en: 'A dusty guard overcoat and peaked cap hang above an old black umbrella.',
    ja: '埃をかぶった看守コートと制帽が掛かり、足元に古い黒傘が立て掛けられている。',
  },
  '圍牆下段塗鴉與刻字': { en: 'Lower Wall Graffiti & Scratching', ja: '塀下部の落書きと刻字' },
  '水泥圍牆上留有褪色塗鴉與前人提醒：「切斷西牆高壓電源」。': {
    en: 'Faded wall graffiti warns: "Cut the west-wall high-voltage power first."',
    ja: 'コンクリート塀に色褪せた落書きと警告が残る：「西壁の高圧電源を切れ」。',
  },
  '北側圍牆鐵絲網': { en: 'North Perimeter Wire Fence', ja: '北側外塀の鉄条網' },
  '圍牆攀爬點（可使用繩索攀鉤）': { en: 'Wall Grapple Point (Use Rope Hook)', ja: '塀の登攀点（鉤付きロープ使用可）' },
  '高壓電網斷電箱（閘刀）': { en: 'High-Voltage Fence Breaker Lever', ja: '高圧電網遮断器（ナイフスイッチ）' },
  '高壓斷電箱特寫': { en: 'High-Voltage Breaker Close-Up', ja: '高圧遮断器ボックス詳細' },
  '高壓電網斷電箱，拉下閘刀即可切斷北側圍牆鐵絲網高壓電。': {
    en: 'Pull the knife lever down to de-energize the north perimeter wire fence.',
    ja: 'レバーを引き下げれば北側鉄条網の高圧電流を遮断できる。',
  },
  '鋼絲剪鉗': { en: 'Wire Cutters', ja: 'ワイヤーカッター' },
  '重型鐵鉤': { en: 'Heavy Iron Hook', ja: '頑丈な鉄鉤' },
  '繩索扣環': { en: 'Rope Clip', ja: 'ロープ留め具' },
  '生鏽鐵皮工具箱': { en: 'Rusted Steel Toolbox', ja: '錆びた鉄製工具箱' },
  '排水溝生鐵柵蓋（替代通道）': { en: 'Drain Grille Cover (Alternate Route)', ja: '排水溝の鋳鉄格子（迂回路）' },
  '排水溝通道': { en: 'Drainage Channel Passage', ja: '排水溝の抜け道' },
  '斑駁放風場長椅': { en: 'Weathered Yard Bench', ja: '風化した運動場ベンチ' },
  '斑駁木條長椅，木板經長年雨淋已龜裂，縫隙刻滿囚犯雜亂字痕。': {
    en: 'Rain-cracked wooden slats etched with tangled prisoner carvings.',
    ja: '長年の雨でひび割れた木製ベンチ。隙間に囚人たちの雑多な刻字が並ぶ。',
  },
  '鏽蝕路燈桿': { en: 'Corroded Lamppost', ja: '腐食した街灯柱' },
  '鐵鏽剝落的放風場路燈桿，檢修口已生鏽卡死，頂部燈罩早已熄滅。': {
    en: 'A rusted yard lamp pole; its service hatch is seized shut and the lamp long dead.',
    ja: '錆の剥げた街灯柱。点検口は固着し、頂上の灯具もとうに消えている。',
  },
  '破損木箱與雜物堆': { en: 'Broken Crates & Debris Pile', ja: '壊れた木箱と瓦礫の山' },
  '角落雜物堆著腐朽木箱、壓扁鐵罐與零星碎玻璃。': {
    en: 'Rotting crates, crushed tins, and scattered glass shards pile in the corner.',
    ja: '隅に朽ちた木箱、潰れた鉄缶、ガラス片が積み上がっている。',
  },
  '生鏽鐵皮垃圾桶': { en: 'Rusted Metal Trash Bin', ja: '錆びた鉄製ゴミ箱' },
  '生鏽鐵皮垃圾桶內積了雨水與潮濕廢紙。': {
    en: 'Standing rainwater and sodden scrap paper sit inside the rusted bin.',
    ja: '錆びたゴミ箱の中に雨水と湿った紙屑が溜まっている。',
  },
  '破舊棉布': { en: 'Worn Cotton Cloth', ja: '古びた綿布' },
  '生鏽彈簧': { en: 'Rusty Spring', ja: '錆びたバネ' },
  '圍牆縫隙雜草與青苔': { en: 'Wall-Crack Weeds & Moss', ja: '塀の隙間の雑草と苔' },
  '潮濕水泥地裂縫間頑強長出的雜草與青苔。': {
    en: 'Stubborn weeds and damp moss creeping out of cracked concrete seams.',
    ja: '湿ったコンクリートの割れ目からたくましく生えた雑草と苔。',
  },
  '外大門橫向鐵柵門': { en: 'Outer Sliding Iron Gate', ja: '外大門の横引き鉄柵扉' },
  '黃黑升降欄杆': { en: 'Yellow-Black Boom Barrier', ja: '黄黒の昇降遮断桿' },
  '外露鑄鐵齒輪與連動桿': { en: 'Exposed Cast-Iron Gears & Linkage', ja: '露出した鋳鉄歯車と連動桿' },
  '外露鑄鐵齒輪與黃銅連動桿，齒縫沾滿黑油，直接牽引大門滑軌。': {
    en: 'Oil-blackened cast-iron gears and brass linkage driving the main gate rail.',
    ja: '黒油にまみれた鋳鉄歯車と真鍮連動桿。大門の滑走レールを直接駆動する。',
  },
  '密碼盤編號金屬銘牌': { en: 'Keypad Serial Nameplate', ja: 'テンキー製造銘板' },
  '氧化黃銅銘牌刻有「LOCK-05 / 聯鎖序號 0914」，雙鑰插入後方能解除電鎖。': {
    en: 'Oxidized brass plate reads "LOCK-05 / Interlock 0914"; both keys must be inserted first.',
    ja: '酸化真鍮の銘板に「LOCK-05 / 連動番号 0914」と刻印。二本の鍵を挿して電気錠を解除する。',
  },
  '雙鑰孔機構板（大門鑰＋萬用鑰）': { en: 'Twin Keyhole Panel (Main + Master Key)', ja: '二重鍵穴盤（正門鍵＋マスターキー）' },
  '雙鑰孔機構板特寫': { en: 'Twin Keyhole Panel Close-Up', ja: '二重鍵穴盤の詳細' },
  '左右雙聯鎖芯分別標註「大門」與「萬用」，須兩把鑰匙同時插入。': {
    en: 'Paired cylinders labeled "Main" and "Master" — both keys must be inserted together.',
    ja: '左右のシリンダーに「正門」「万用」と刻まれ、二本の鍵を同時に挿す必要がある。',
  },
  '氧化黃銅密碼盤特寫': { en: 'Oxidized Brass Keypad Close-Up', ja: '酸化真鍮テンキー詳細' },
  '氧化黃銅按鍵盤，數字 3、4、1 表面磨損反光明顯。': {
    en: 'Oxidized brass keypad; digits 3, 4, and 1 gleam from repeated wear.',
    ja: '酸化真鍮のテンキー盤。数字の3・4・1の表面が特に擦れて光っている。',
  },
  '警衛亭出入登記簿': { en: 'Gatehouse Shift Logbook', ja: '衛兵所の出入り台帳' },
  '登記簿紅圈寫著：『兩把鑰匙缺一不可，先插大門鑰與萬用鑰，再輸入 △→□→○（341）。』': {
    en: 'Red-circled note: "Both keys required — insert Main & Master Key, then enter △→□→○ (341)."',
    ja: '赤丸の注記：「二本の鍵が不可欠。正門鍵とマスターキーを挿し、△→□→○（341）を入力せよ。」',
  },
  '桌上手寫換班便簽': { en: 'Handwritten Shift Change Note', ja: '机上の手書き交代メモ' },
  '字跡潦草的換班便簽：「鑰匙別忘帶，密碼看牢房舊牆順序。」': {
    en: 'Scrawled shift note: "Don\'t forget the keys — code follows the old cell wall order."',
    ja: '走り書きの交代メモ：「鍵を忘れるな。暗証番号は独房の古い壁の順に従え。」',
  },
  '老式撥盤電話': { en: 'Vintage Rotary Telephone', ja: '旧式ダイヤル電話' },
  '老式撥盤電話，捲曲話筒線已經斷裂，撥盤縫隙滿是灰塵。': {
    en: 'A dusty rotary phone with a severed coiled handset cord.',
    ja: 'カールコードがちぎれ、ダイヤルの隙間に埃が詰まった旧式電話機。',
  },
  '穿過大門逃離監獄': { en: 'Pass Through Gate & Escape Prison', ja: '正門を抜け刑務所から脱出する' },
  '鑽過鐵絲網進入大門警衛亭': { en: 'Slip Through Fence to Gatehouse', ja: '鉄条網を抜け正門衛兵所へ' },

  // Shared procedural campaignRoomBuilder & v7RoomEnricher labels & captions
  '管線與法蘭接頭': { en: 'Pipes & Flange Couplings', ja: '配管とフランジ継手' },
  '鏽蝕生垢的工業管路與法蘭支架，接縫處滲出潮氣與水漬。': {
    en: 'Corroded industrial piping and flange brackets seeping damp condensation at the joints.',
    ja: '錆と垢に覆われた工業配管とフランジ金具。継ぎ目から湿気と水染みが滲んでいる。',
  },
  '百葉通風口格柵': { en: 'Louvered Air Vent Grille', ja: 'ルーバー換気口グリル' },
  '積滿灰塵與蜘蛛網的鐵製百葉通風口，隱約傳來遠處低頻風聲。': {
    en: 'An iron louvered vent clogged with dust and cobwebs, carrying a faint distant draft.',
    ja: '埃と蜘蛛の巣が積もった鉄製換気口。奥からかすかな低音の風切り音が響く。',
  },
  '明裝電線槽與開關': { en: 'Exposed Conduit & Toggle Switch', ja: '露出電線管とスイッチ箱' },
  '老舊生鏽的明裝鍍鋅電線管與撥動開關盒，外殼邊緣嚴重氧化。': {
    en: 'Aged galvanized conduit and a heavily oxidized surface-mount toggle switch box.',
    ja: '古く錆びた露出電線管とトグルスイッチ箱。外枠の縁が激しく酸化している。',
  },
  '老式壁掛圓鐘': { en: 'Vintage Round Wall Clock', ja: '旧式丸型掛け時計' },
  '玻璃面蒙塵的圓形掛鐘，秒針在潮濕空氣裡規律滴答跳動。': {
    en: 'A dust-filmed round wall clock whose second hand still ticks steadily in the damp air.',
    ja: 'ガラス面が曇った丸型掛け時計。湿った空気の中で秒針が規則正しく刻み続けている。',
  },
  '牆角碎磚與雜物堆': { en: 'Corner Brick Rubble & Debris', ja: '隅のレンガ片と瓦礫' },
  '剝落的抹灰碎塊、鏽釘與廢紙散落於潮濕牆腳。': {
    en: 'Flaked plaster chunks, rusted nails, and damp scrap paper scattered along the skirting.',
    ja: '剥がれた漆喰片や錆釘、湿った紙屑が壁際に散らばっている。',
  },
  '下水道渾濁積水渠': { en: 'Murky Sewer Drainage Channel', ja: '濁った下水道水路' },
  '泛著油膜的深綠積水順著中央水渠緩流，可藉由泵房或閥門降低水位。': {
    en: 'Oil-sheened murky water flows down the central channel; pump or valve mechanisms can lower it.',
    ja: '油膜の浮く深緑の汚水が中央水路を流れる。ポンプ室やバルブで水位を下げられる。',
  },
  '海運藍色貨櫃與鉛封鎖桿': { en: 'Blue Shipping Container & Seal Rod', ja: '青い海運コンテナと封印桿' },
  '鏽蝕浪板貨櫃側面印有模糊的七號碼頭編號，垂直鎖桿掛著厚重海鹽結晶。': {
    en: 'Corrugated steel container marked with faded Pier 7 stencils, salt crusting the vertical lock rods.',
    ja: '波板コンテナ側面に薄れた第七埠頭の番号が残り、縦の施錠桿に厚い塩の結晶が付着している。',
  },
  '層架與雜物罐瓶': { en: 'Wall Shelf & Assorted Jars', ja: '壁棚と雑多な瓶・缶' },
  '堆放著泛黃舊書、鐵罐與封存藥瓶的層架，木板邊緣受潮翹曲。': {
    en: 'Warped damp shelves stacked with yellowed books, rusted tins, and sealed glass bottles.',
    ja: '湿気で反った木棚に、黄ばんだ古書や鉄缶、密封薬瓶が並んでいる。',
  },
  '生鏽工業鐵桶': { en: 'Rusted Industrial Oil Drum', ja: '錆びた工業用ドラム缶' },
  '表面剝落漆皮與油漬的鋼製油桶，桶身留有模糊編號噴漆。': {
    en: 'A peeling, oil-stained steel drum stamped with faded stenciled serial numbers.',
    ja: '塗装の剥げた油染みだらけの鋼製ドラム缶。側面に薄れた吹き付け番号が残る。',
  },
  '老式綠螢監視終端': { en: 'Vintage Green-Phosphor CRT Monitor', ja: '旧式グリーン蛍光監視端末' },
  '微弱閃爍著掃描線的舊型監視器，螢幕邊緣沾滿指紋與灰塵。': {
    en: 'A flickering green-phosphor CRT terminal coated in dust and faded fingerprints.',
    ja: '走査線が微かに明滅する旧型監視モニター。画面の縁は指紋と埃に覆われている。',
  },
  '老式撥盤電話機': { en: 'Vintage Rotary Desk Phone', ja: '旧式ダイヤル電話機' },
  '線路早已剪斷的黑膠撥盤電話，撥號孔邊緣磨損發亮。': {
    en: 'A Bakelite rotary phone with a severed line, its finger holes polished smooth by use.',
    ja: '回線がとうに切断された黒電話。ダイヤル穴の縁が長年の使用で擦り減っている。',
  },
  '過期紅色滅火器': { en: 'Expired Red Fire Extinguisher', ja: '期限切れの赤い消火器' },
  '壓力錶早已歸零的乾粉滅火器，瓶身紅漆起泡生鏽。': {
    en: 'A dry-powder extinguisher with its pressure gauge at zero and blistering red paint.',
    ja: '圧力計がゼロを指したままの粉末消火器。赤い塗装が膨れて錆びている。',
  },
  '港區最終大閘門（逃離港區）': { en: 'Harbor Main Exit Gate (Escape Harbor)', ja: '港湾最終大ゲート（港湾脱出）' },
  '重型鑄鐵手輪與黃銅閥軸，轉動後可控制液壓或開啟通道。': {
    en: 'Heavy cast-iron handwheel and brass stem controlling hydraulic pressure or passage gates.',
    ja: '重い鋳鉄ハンドルと真鍮軸。回すことで水圧制御や通路開放を行う。',
  },
  '氧化黃銅四位數密碼盤。': {
    en: 'An oxidized brass four-digit numeric keypad.',
    ja: '酸化真鍮製の4桁暗証テンキー盤。',
  },
  '重型鑄鐵機關箱與黑膠操作桿，指示燈顯示目前解鎖狀態。': {
    en: 'Heavy cast-iron control box with a Bakelite lever and indicator lamp showing lock state.',
    ja: '重い鋳鉄仕掛け箱と操作レバー。表示灯が現在の解錠状態を示している。',
  },
  '表面覆滿浮灰、水漬與長期搬運留下的磕碰刮痕，已廢棄多時。': {
    en: 'Coated in dust, water rings, and scuff marks from years of heavy handling, long abandoned.',
    ja: '積もった埃と水染み、長年の運搬傷に覆われ、久しく放置されている。',
  },
  '圖形環境暫時中斷，正在恢復渲染……': {
    en: 'Graphics context interrupted — restoring 3D viewport...',
    ja: '描画コンテキストが一時中断されました。3D表示を復旧しています……',
  },
};
