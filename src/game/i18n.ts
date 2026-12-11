import {
  CAMPAIGN_ITEMS_META,
  CAMPAIGN_LEVELS,
  CAMPAIGN_ROOMS,
  COLLECTIBLES_META,
  getLevelMeta,
} from './campaignData';
import { CLUE_META, ITEM_META } from './catalog';
import { getCurrentObjective } from './gameState';
import {
  CAMPAIGN_ITEMS_EN,
  CAMPAIGN_ITEMS_JA,
  COLLECTIBLES_EN,
  COLLECTIBLES_JA,
  DYNAMIC_TEXT_MAP,
  L1_CLUES_EN,
  L1_CLUES_JA,
  L1_ITEMS_EN,
  L1_ITEMS_JA,
  LEVELS_EN,
  LEVELS_JA,
  LocalizedClueEntry,
  LocalizedCollectibleEntry,
  LocalizedItemEntry,
  LocalizedLevelEntry,
  LocalizedRoomEntry,
  PLAQUES_EN,
  PLAQUES_JA,
  ROOMS_EN,
  ROOMS_JA,
} from './i18nData';
import { ClueId, CollectibleId, GameState, ItemId, LevelId, RoomId } from './types';
import { toSimplifiedChinese } from './zhConvert';

export type LanguageCode = 'zh-Hant' | 'zh-Hans' | 'en' | 'ja';

export const SUPPORTED_LANGUAGES: readonly LanguageCode[] = [
  'zh-Hant',
  'zh-Hans',
  'en',
  'ja',
] as const;

export interface LanguageOption {
  code: LanguageCode;
  nativeShort: string;
  nativeName: string;
}

export const LANGUAGE_OPTIONS: readonly LanguageOption[] = [
  { code: 'zh-Hant', nativeShort: '繁中', nativeName: '繁體中文' },
  { code: 'zh-Hans', nativeShort: '简中', nativeName: '简体中文' },
  { code: 'en', nativeShort: 'EN', nativeName: 'English' },
  { code: 'ja', nativeShort: '日本語', nativeName: '日本語' },
];

export function isLanguageCode(v: unknown): v is LanguageCode {
  return v === 'zh-Hant' || v === 'zh-Hans' || v === 'en' || v === 'ja';
}

const UI_ZH_HANT = {
  // App & Loading
  'app.pageTitle': '廢棄監獄：七章四十七房逃脫戰役',
  'app.loadingInit': '正在初始化監獄場景……',
  'app.loadingSwitch': '正在切換場景……',
  'app.loadingDetail': '正在載入章節建模、獨立狀態變體與環境音場……',
  'app.loadingFailed': '場景核心載入失敗',
  'app.loadingFailedDetail': '無法初始化 3D 渲染引擎，請重新整理。',
  'app.retryLoad': '重新載入場景',
  'app.caughtCorridor': '被巡邏光束發現！你迅速退回牢房入口處，請趁光束移開或躲入西側木壁櫥。',
  'app.caughtYard': '被瞭望台掃燈照到！你退回值班室後門邊，請躲在鐵皮棚下等待掃燈移開。',
  'app.loadedProgress': '已載入先前戰役進度：{room}。',
  'app.leaveClosetMsg': '你從木壁櫥走了出來。',
  'app.jumpRoomMsg': '已傳送至【{level}】「{room}」——{role}。',
  'app.enterLevelMsg': '進入【{level}】——{room}。',

  // Language switcher
  'lang.label': '介面語言',
  'lang.ariaGroup': '切換顯示語言',

  // Title Overlay & SVG Emblem
  'title.metaRooms': '七章四十七房全戰役',
  'title.metaRelics': '六枚隱藏收集品',
  'title.metaEndings': '雙重結局',
  'title.emblemKicker': '密室逃脫・七章四十七房全戰役',
  'title.emblemMain': '廢棄監獄',
  'title.bgmOn': '配樂開',
  'title.bgmOff': '配樂關',
  'title.bgmEnableAria': '開啟配樂',
  'title.bgmDisableAria': '關閉配樂',
  'title.bgmOnTitle': '配樂：開啟',
  'title.bgmOffTitle': '配樂：關閉',
  'title.sfxOn': '音效開',
  'title.sfxOff': '音效關',
  'title.sfxEnableAria': '開啟音效',
  'title.sfxDisableAria': '關閉音效',
  'title.sfxOnTitle': '音效：開啟',
  'title.sfxOffTitle': '音效：關閉',
  'title.synopsis':
    '從廢棄監獄單人牢房甦醒，穿越地下排水網、廢棄小鎮、警署大樓、貨運列車與碼頭倉庫共四十七座獨立寫實空間。蒐集六枚遺落證物，開啟隱藏檔案室揭開 1984 封鎖真相。',
  'title.startBtn': '開始逃脫',
  'title.continueBtn': '繼續先前進度',
  'title.mapBtn': '戰役章節地圖',
  'title.controlsDesktop':
    'WASD 移動 · 拖曳滑鼠轉動視角 · 點擊或 E 鍵互動 · V 鍵近距檢視 · J 鍵戰役地圖與筆記 · U 紫外燈 · B 書籤 · P 拍照 · Tab 指令 · Esc 暫停',
  'title.controlsMobile': '左下搖桿移動 · 滑動畫面轉動視角 · 點擊物件或右下按鈕互動',

  // Game HUD
  'hud.toggleObjectiveAria': '展開或收合目標提示',
  'hud.branchTag': '支線',
  'hud.collectiblesCount': '收集 {count}/6',
  'hud.flashlightAria': '切換手電筒',
  'hud.flashlightTitle': '手電筒 [F]',
  'hud.hintAria': '查看漸進提示',
  'hud.hintTitle': '分級提示 [I]（不自動跳過解謎）',
  'hud.hintBtn': '提示',
  'hud.notebookAria': '開啟戰役地圖與線索筆記',
  'hud.notebookTitle': '戰役地圖、線索與收集品 [J]',
  'hud.notebookBtn': '地圖與筆記',
  'hud.bgmOnTitle': '配樂：開啟（點擊靜音）',
  'hud.bgmOffTitle': '配樂：靜音（點擊開啟）',
  'hud.sfxOnTitle': '音效：開啟 [M]',
  'hud.sfxOffTitle': '音效：靜音 [M]',
  'hud.pauseAria': '暫停與設定',
  'hud.pauseTitle': '暫停與設定 [Esc]',
  'hud.hintDismiss': '收起',
  'hud.hintFocus': '關注：{target}',
  'hud.hintNext': '更明確提示（{tier}/3）',
  'hud.hintTier1': '一階・環境觀察提示',
  'hud.hintTier2': '二階・目標物件提示',
  'hud.hintTier3': '三階・行動方向指引',
  'hud.crosshairInspectMobile': '[點擊檢視] ',
  'hud.crosshairInspectDesktop': '[點擊 / E] 檢視 ',
  'hud.crosshairInteractMobile': '[點擊] ',
  'hud.crosshairInteractDesktop': '[點擊 / E] ',
  'hud.crosshairDualDetail': '近距查看細節',
  'hud.hidingCloset': '正躲藏於木壁櫥內（巡邏光束無法察覺）',
  'hud.leaveCloset': '走出壁櫥',
  'hud.dockExpandDesktop': '展開道具與章節欄 [H]',
  'hud.dockCollapseDesktop': '收合介面 [H]',
  'hud.dockExpandMobile': '展開道具欄',
  'hud.dockCollapseMobile': '收合道具欄',
  'hud.inventoryAria': '道具欄',
  'hud.inventoryEmpty': '尚無關鍵道具——點擊場景儲物點、暗格或機關探索',
  'hud.combineActive': '點選目標組合',
  'hud.combineBtn': '組合道具',
  'hud.combineHint': '點擊另一件相關道具',
  'hud.roomGoTitle': '前往 {room}',
  'hud.roomLockedTitle': '{room}（尚未抵達）',
  'hud.fullMapTitle': '開啟七章四十七房戰役全圖',
  'hud.fullMapBtn': '全圖',

  // Mobile Controls
  'mobile.joystickAria': '虛擬移動搖桿',
  'mobile.inspectDetail': '查看細節',
  'mobile.inspectDetailAria': '查看細節：{label}',
  'mobile.interact': '互動',
  'mobile.inspect': '檢視',
  'mobile.investigate': '調查',
  'mobile.investigateAria': '調查中央目標',

  // Inspect Overlay
  'inspect.zoomInAria': '放大檢視',
  'inspect.zoomInTitle': '放大檢視（滾輪或雙指縮放）',
  'inspect.zoomIn': '放大',
  'inspect.zoomOutAria': '縮小檢視',
  'inspect.zoomOutTitle': '縮小檢視',
  'inspect.zoomOut': '縮小',
  'inspect.returnAria': '返回原視角',
  'inspect.returnBtn': '返回',
  'inspect.recordedBadge': '已記錄至線索筆記',

  // Status Modal (Pause / Settings / Endings)
  'status.pauseDialogAria': '遊戲已暫停與設定',
  'status.pausedTitle': '遊戲已暫停',
  'status.statTime': '已耗時間',
  'status.statRooms': '已探索房間',
  'status.statRelics': '隱藏證物',
  'status.settingsHeading': '音效、配樂、語言與操控設定',
  'status.bgmLabel': '章節配樂（BGM）',
  'status.sfxLabel': '互動音效與環境底噪',
  'status.sensLabel': '視角轉動靈敏度',
  'status.qualityLabel': '畫面效能模式',
  'status.qualityAuto': '自動',
  'status.qualityHigh': '高畫質',
  'status.qualityLow': '省電流暢',
  'status.toggleOn': '開啟',
  'status.toggleMuted': '靜音',
  'status.volumeOff': '已關閉',
  'status.resumeBtn': '繼續逃脫',
  'status.openMapBtn': '開啟戰役章節地圖（47 房）',
  'status.restartBtn': '重新開始戰役',
  'status.returnTitleBtn': '返回標題畫面',
  'status.endingTrueEyebrow': '真結局 · 1984 封存檔案完全解密',
  'status.endingTrueTitle': '真相大白・深淵終結',
  'status.endingTrueBody':
    '六枚遺落於監獄、下水道、廢棄小鎮、警署大樓、貨運列車與七號碼頭的證物在黃銅展台齊鳴。封存多年的清河計畫原始卷宗隨中央台解鎖而重見天日，整起秘密轉運與封鎖事件終獲徹底揭露。',
  'status.endingNormalEyebrow': '普通結局 · 七號碼頭撤離',
  'status.endingNormalTitle': '成功逃出封鎖港區',
  'status.endingNormalBody':
    '港區最終大閘門轟然滑開，海風捲走倉庫的潮濕與鐵鏽。你穿越了六大章節的重重機關重獲自由——但仍有未解的封鎖真相埋藏於隱藏檔案室之中（集齊六枚隱藏證物即可觸發真結局）。',
  'status.endingChapterEyebrow': '第一章通關 · 廢棄監獄',
  'status.endingChapterTitle': '成功逃離廢棄監獄',
  'status.endingChapterBody':
    '大門橫向鐵柵滑開，黃黑升降欄杆高高升起。前方連接著通往市區外圍的地下排水豎井——整場七章四十七房的逃脫戰役才剛揭開序幕。',
  'status.snapTime': '耗時',
  'status.snapClues': '線索',
  'status.snapRelics': '隱藏證物',
  'status.snapAlerts': '警戒',
  'status.nextLevelL2': '前往第二關：地下排水網',
  'status.findRemainingRelics': '開啟戰役地圖尋找剩餘證物（解鎖真結局）',
  'status.playAgain': '再次挑戰',
  'status.backToTitle': '返回標題',

  // Inspect Modal (Clues / Keypads / Notebook)
  'modal.close': '關閉',
  'modal.saveClueBtn': '收起並記於筆記',
  'modal.clueSuffix': '線索',
  'modal.keypadGateTitle': '大門氧化黃銅密碼盤',
  'modal.keypadLockerTitle': '警衛值班室鑰匙櫃密碼鎖',
  'modal.keypadGateHint': '對照大門警衛亭登記簿與牢房南牆刻痕（△ □ ○）推算四位數密碼。',
  'modal.keypadLockerHint': '結合走廊樓梯門觀察孔前兩碼與值班室檔案抽屜後兩碼。',
  'modal.keypadInputPrompt': '輸入四碼',
  'modal.keypadClear': '清除',
  'modal.keypadDel': '退格',
  'modal.keypadConfirm': '確認解鎖',
  'modal.notebookAria': '戰役地圖、線索筆記與隱藏收集品',
  'modal.notebookTitle': '七章四十七房戰役檔案與區域全圖',
  'modal.notebookStats':
    '已探索 {rooms} / 47 房 · 線索 {clues} / {totalClues} · 暗格 {niches} · 隱藏收集品 {relics} / 6',
  'modal.tabMap': '戰役地圖（7章・47房）',
  'modal.tabClues': '線索筆記（{count}）',
  'modal.tabCollectibles': '隱藏收集品（{count}/6）',
  'modal.tabProduction': '製作規格與清單（3D・音訊）',
  'modal.loadingMap': '正在展開復古檔案全圖……',
  'modal.loadingProduction': '正在載入跨引擎 3D 資產與音訊製作規格清單……',
  'modal.filterAll': '全部線索',
  'modal.filterAllChapters': '全部章節',
  'modal.filterCurrentChapter': '僅本章',
  'modal.clueLayerFilterAria': '線索分層篩選',
  'modal.clueScopeFilterAria': '章節範圍篩選',
  'modal.cluesFilterEmpty': '目前篩選條件下尚無已記錄線索，可切換其他分層或檢視全部章節。',
  'modal.layerExplicit': '顯性',
  'modal.layerEnv': '環境',
  'modal.layerHidden': '隱藏',
  'modal.layerNarrative': '敘事',
  'modal.layerTagSuffix': '層',
  'modal.cluesEmpty':
    '尚未收錄任何現場線索。探索場景中的紙條、刻痕、牆面暗格、登記簿或檔案即可自動記錄於此。',
  'modal.level1Short': '第一關',
  'modal.ambientHeading': '現場拾獲陳設小物（{count} 件）',
  'modal.collectiblesIntroPrefix': '六枚關鍵證物分別隱藏於第一關至第六關的支線與密室。集齊後可前往',
  'modal.collectiblesIntroArchive': '隱藏檔案室',
  'modal.collectiblesIntroSuffix': '安放於六座黃銅展台，解鎖 1984 封鎖事件的【真結局】。',
  'modal.gotoArchiveBtn': '前往隱藏檔案室',
  'modal.relicNumber': '證物 #0{index} · {level}',
  'modal.relicUnknown': '尚未尋獲的封存證物',
  'modal.relicPlaced': '已歸位展台',
  'modal.relicOwned': '已取得',
  'modal.relicMissing': '未尋獲',
  'modal.relicLocation': '藏匿位置：{level} — {room}（{role}）。',
  'modal.gotoRoomBtn': '前往 {room}',

  // Vintage Campaign Map
  'map.toolbarAria': '章節視角切換',
  'map.overviewBtn': '全圖總覽',
  'map.zoomInAria': '放大地圖',
  'map.zoomOutAria': '縮小地圖',
  'map.resetBtn': '重設',
  'map.svgAria': '一九八四清河封鎖區復古手繪戰役地圖',
  'map.chartStamp': '一九八四・清河封鎖區全境勘察圖',
  'map.compassN': '北',
  'map.compassS': '南',
  'map.compassE': '東',
  'map.compassW': '西',
  'map.legendLine1': '實線已探 · 虛線未探',
  'map.legendLine2': '紅虛線支線 · 星記證物',
  'map.clearedSuffix': ' 已通關',
  'map.statusCurrent': '目前所在位置',
  'map.statusVisited': '已探索',
  'map.statusUnvisited': '尚未抵達',
  'map.branchArea': '支線區域',
  'map.relicFound': '已收集證物：{name}',
  'map.relicHidden': '藏有未尋獲證物',
  'map.connectionsLabel': '連通：',
  'map.returnRoomBtn': '返回此房間',
  'map.teleportBtn': '前往「{room}」',
  'map.footerLeft': '點擊地圖節點查看詳情，雙擊節點或點擊右側按鈕即可直接傳送。',
  'map.footerRight': '滑鼠滾輪可縮放 · 拖曳空白處可平移卷軸',

  // Production Spec Panel (key headings & labels)
  'prod.heading': '跨引擎模組化 3D 資產與恐懼音訊製作規格（保留全戰役 7 章 47 房規模）',
  'prod.exportJson': '匯出 JSON 製作規格書',
  'prod.kpiScale': '戰役規模',
  'prod.kpiClues': '四層線索',
  'prod.kpiItems': '道具／變體／暗格',
  'prod.kpiDensity': '陳設／互動／檢視',
  'prod.kpiMaterials': '材質／貼花／五金',
  'prod.kpiAudio': '音訊（曲／底噪／音效）',
  'prod.subRooms': '47 房逐房清單',
  'prod.subAssets': '3D 資產與材質',
  'prod.subAudio': '音訊庫與試聽',
  'prod.subGaps': '缺口盤點',

  // Auto-Play Mode
  'title.autoPlayBtn': '自動遊玩模式',
  'hud.autoPlayBtn': '自動遊玩',
  'hud.autoPlayActive': '自動中',
  'hud.autoPlayAria': '切換自動遊玩模式',
  'hud.autoPlayTitle': '開啟或停止自動遊玩模式 [G]',
  'autoplay.bannerTitle': '自動遊玩模式',
  'autoplay.stopBtn': '停止 [G]',
  'autoplay.routeRelics': '真結局（6 證物）',
  'autoplay.routeMainline': '快速主線',
  'autoplay.routeAria': '切換自動遊玩路線偏好',
  'autoplay.speedAria': '調整自動遊玩倍速',
  'autoplay.statusToggleLabel': '自動遊玩模式（自動解謎推進）',
  'autoplay.step.inspectProp': '檢視現場關鍵物件',
  'autoplay.step.takeItem': '拾取關鍵道具',
  'autoplay.step.rollMat': '捲起草蓆檢查床板',
  'autoplay.step.pryBoard': '撬開舊木床板夾層',
  'autoplay.step.openHatch': '開啟門旁遞食口小閘',
  'autoplay.step.unlockDoor': '解鎖並開啟通道門扇',
  'autoplay.step.nextRoom': '前往下一個探索區域',
  'autoplay.step.waitSpotlight': '等待巡邏光束通過',
  'autoplay.step.leaveCloset': '巡邏已過，離開壁櫥',
  'autoplay.step.hideCloset': '偵測到掃燈，躲入壁櫥',
  'autoplay.step.visitBranch': '探索分支房蒐集證物',
  'autoplay.step.combineItems': '組合背包中的道具部件',
  'autoplay.step.backtrack': '返回取回必要道具',
  'autoplay.step.openKeypad': '前往開啟密碼鎖面板',
  'autoplay.step.enterCode': '自動輸入線索推導密碼',
  'autoplay.step.searchStash': '搜查儲物點與暗格',
  'autoplay.step.operateMech': '操作本區核心機關',
  'autoplay.step.cutFence': '切開斷電後的圍牆鐵絲網',
  'autoplay.step.insertKeys': '插入大門雙鑰孔',
  'autoplay.step.escapeChapter': '穿過大門完成本章脫逃',
  'autoplay.step.nextChapter': '自動推進至下一章節',
  'autoplay.step.readClue': '記錄線索並繼續探索',
  'autoplay.step.returnCorridor': '證物已取，返回走廊',
  'autoplay.step.fetchItem': '前往取得必備前置道具',
  'autoplay.step.collectRelic': '拾取本章隱藏收集品',
  'autoplay.step.placeRelic': '安放收集品至黃銅展台',
  'autoplay.step.enterArchive': '集齊 6 證物，進入隱藏檔案室',
  'autoplay.step.normalEnding': '穿過港區大閘門達成普通結局',
  'autoplay.step.trueEnding': '啟動中央真相台達成真結局',
  'autoplay.step.complete': '自動通關完成',

  // Chapter Select
  'title.chapterSelectBtn': '選擇章節',
  'title.chapterRomanAria': '開啟章節選擇並檢視第 {roman} 章：{level}',
  'status.chapterSelectBtn': '選擇章節',
  'hud.chapterSelectAria': '開啟章節選擇面板',
  'hud.chapterSelectTitle': '切換章節與空間',
  'chapters.dialogAria': '戰役章節選擇',
  'chapters.eyebrow': '一九八四封鎖檔案 · 章節索引',
  'chapters.title': '選擇章節',
  'chapters.summaryStats': '已探索 {visited}/47 空間 · 已通關 {cleared}/7 章 · 隱藏證物 {relics}/6',
  'chapters.listAria': '七大戰役章節清單',
  'chapters.chapterTag': '第 {roman} 章',
  'chapters.clearedBadge': '已通關',
  'chapters.currentBadge': '目前所在',
  'chapters.roomsCount': '{count} 座空間',
  'chapters.outdoorCount': '{count} 處露天場景',
  'chapters.indoorOnly': '全室內密閉空間',
  'chapters.exploredCount': '已探 {visited}/{total}',
  'chapters.cluesCount': '線索 {found}/{total}',
  'chapters.arrivalEyebrow': '第 {roman} 章 · 檔案區段切入',
  'compass.N': '北',
  'compass.NE': '東北',
  'compass.E': '東',
  'compass.SE': '東南',
  'compass.S': '南',
  'compass.SW': '西南',
  'compass.W': '西',
  'compass.NW': '西北',
  'compass.aria': '目前朝向 {cardinal} {deg} 度',
  'chapters.relicFoundLabel': '本章證物已尋獲：{name}',
  'chapters.relicMissingLabel': '本章藏有未尋獲證物',
  'chapters.relicArchiveLabel': '集齊六枚證物可啟動中央真相台（目前 {count}/6）',
  'chapters.enterStartBtn': '進入本章起點（{room}）',
  'chapters.roomsHeading': '本章空間清單',
  'chapters.roomsHint': '點擊任意空間即可直接前往探索',
  'chapters.startMarker': '起點',
  'chapters.outdoorMarker': '露天',
  'chapters.branchMarker': '支線',
  'chapters.currentMarker': '所在',
  'chapters.visitedMarker': '已探',
  'chapters.enterRoomAria': '直接進入{level}的{room}',
  'chapters.footerHint': '使用方向鍵或點擊左側章節檢視詳情，可直接從章節起點或任意指定空間切入。',
} as const;

export type UiKey = keyof typeof UI_ZH_HANT;

const UI_ZH_HANS: Record<UiKey, string> = Object.fromEntries(
  (Object.entries(UI_ZH_HANT) as Array<[UiKey, string]>).map(([k, v]) => [
    k,
    toSimplifiedChinese(v),
  ]),
) as Record<UiKey, string>;

const UI_EN: Record<UiKey, string> = {
  'app.pageTitle': 'Abandoned Prison: 7-Chapter 47-Room Escape Campaign',
  'app.loadingInit': 'Initializing prison scene...',
  'app.loadingSwitch': 'Transitioning scene...',
  'app.loadingDetail': 'Loading chapter geometry, independent state variants, and ambient soundscape...',
  'app.loadingFailed': 'Scene Engine Load Failed',
  'app.loadingFailedDetail': 'Unable to initialize the 3D WebGL renderer. Please refresh.',
  'app.retryLoad': 'Retry Scene',
  'app.caughtCorridor': 'Spotted by the patrol spotlight! You retreat to the cell doorway—wait for the sweep or hide in the west closet.',
  'app.caughtYard': 'Caught by the watchtower beam! You duck back to the guard door—take shelter under the tin canopy.',
  'app.loadedProgress': 'Loaded previous campaign save: {room}.',
  'app.leaveClosetMsg': 'You step out of the wooden closet.',
  'app.jumpRoomMsg': 'Moved to [{level}] "{room}" — {role}.',
  'app.enterLevelMsg': 'Entering [{level}] — {room}.',

  'lang.label': 'Language',
  'lang.ariaGroup': 'Switch display language',

  'title.metaRooms': '7 Chapters · 47 Rooms',
  'title.metaRelics': '6 Hidden Relics',
  'title.metaEndings': 'Dual Endings',
  'title.emblemKicker': '7 CHAPTERS · 47 ROOMS',
  'title.emblemMain': 'ABANDONED PRISON',
  'title.bgmOn': 'BGM On',
  'title.bgmOff': 'BGM Off',
  'title.bgmEnableAria': 'Enable BGM',
  'title.bgmDisableAria': 'Mute BGM',
  'title.bgmOnTitle': 'BGM: On',
  'title.bgmOffTitle': 'BGM: Muted',
  'title.sfxOn': 'SFX On',
  'title.sfxOff': 'SFX Off',
  'title.sfxEnableAria': 'Enable SFX',
  'title.sfxDisableAria': 'Mute SFX',
  'title.sfxOnTitle': 'SFX: On',
  'title.sfxOffTitle': 'SFX: Muted',
  'title.synopsis':
    'Awaken in a solitary prison cell and cross 47 interconnected spaces—sewers, a deserted coastal town, police precinct, freight train, and harbor docks. Recover six hidden relics to unlock the Sealed Archive and expose the 1984 lockdown.',
  'title.startBtn': 'Begin Escape',
  'title.continueBtn': 'Continue Save',
  'title.mapBtn': 'Campaign Map',
  'title.controlsDesktop':
    'WASD Move · Drag Mouse Look · Click / E Interact · V Close Inspect · J Map & Notes · U UV Light · B Bookmark · P Photo · Tab Palette · Esc Pause',
  'title.controlsMobile': 'Left Stick Move · Drag Screen Look · Tap Object or Right Button to Interact',

  'hud.toggleObjectiveAria': 'Toggle objective banner',
  'hud.branchTag': 'Branch',
  'hud.collectiblesCount': 'Relics {count}/6',
  'hud.flashlightAria': 'Toggle flashlight',
  'hud.flashlightTitle': 'Flashlight [F]',
  'hud.hintAria': 'Show progressive hint',
  'hud.hintTitle': 'Tiered Hint [I] (never auto-solves)',
  'hud.hintBtn': 'Hint',
  'hud.notebookAria': 'Open campaign map and clue notebook',
  'hud.notebookTitle': 'Campaign Map, Clues & Relics [J]',
  'hud.notebookBtn': 'Map & Notes',
  'hud.bgmOnTitle': 'BGM: On (click to mute)',
  'hud.bgmOffTitle': 'BGM: Muted (click to enable)',
  'hud.sfxOnTitle': 'SFX: On [M]',
  'hud.sfxOffTitle': 'SFX: Muted [M]',
  'hud.pauseAria': 'Pause & Settings',
  'hud.pauseTitle': 'Pause & Settings [Esc]',
  'hud.hintDismiss': 'Dismiss',
  'hud.hintFocus': 'Focus: {target}',
  'hud.hintNext': 'Clearer Hint ({tier}/3)',
  'hud.hintTier1': 'Tier 1 · Environmental Cue',
  'hud.hintTier2': 'Tier 2 · Target Pointer',
  'hud.hintTier3': 'Tier 3 · Direct Guidance',
  'hud.crosshairInspectMobile': '[Tap Inspect] ',
  'hud.crosshairInspectDesktop': '[Click / E] Inspect ',
  'hud.crosshairInteractMobile': '[Tap] ',
  'hud.crosshairInteractDesktop': '[Click / E] ',
  'hud.crosshairDualDetail': 'Inspect details closely',
  'hud.hidingCloset': 'Hiding inside the wooden closet (concealed from patrol beam)',
  'hud.leaveCloset': 'Exit Closet',
  'hud.dockExpandDesktop': 'Expand Inventory & Rooms [H]',
  'hud.dockCollapseDesktop': 'Hide Dock [H]',
  'hud.dockExpandMobile': 'Show Inventory',
  'hud.dockCollapseMobile': 'Hide Inventory',
  'hud.inventoryAria': 'Inventory',
  'hud.inventoryEmpty': 'No key items yet — inspect storage spots, hidden niches, or locks',
  'hud.combineActive': 'Pick Item to Combine',
  'hud.combineBtn': 'Combine',
  'hud.combineHint': 'Select another matching item',
  'hud.roomGoTitle': 'Travel to {room}',
  'hud.roomLockedTitle': '{room} (Unvisited)',
  'hud.fullMapTitle': 'Open Full 7-Chapter 47-Room Map',
  'hud.fullMapBtn': 'Map',

  'mobile.joystickAria': 'Virtual movement stick',
  'mobile.inspectDetail': 'Inspect',
  'mobile.inspectDetailAria': 'Inspect closely: {label}',
  'mobile.interact': 'Use',
  'mobile.inspect': 'Inspect',
  'mobile.investigate': 'Examine',
  'mobile.investigateAria': 'Examine center target',

  'inspect.zoomInAria': 'Zoom in',
  'inspect.zoomInTitle': 'Zoom in (scroll wheel or pinch)',
  'inspect.zoomIn': 'Zoom In',
  'inspect.zoomOutAria': 'Zoom out',
  'inspect.zoomOutTitle': 'Zoom out',
  'inspect.zoomOut': 'Zoom Out',
  'inspect.returnAria': 'Return to first-person view',
  'inspect.returnBtn': 'Back',
  'inspect.recordedBadge': 'Recorded in Notebook',

  'status.pauseDialogAria': 'Game Paused & Settings',
  'status.pausedTitle': 'Game Paused',
  'status.statTime': 'Elapsed',
  'status.statRooms': 'Rooms',
  'status.statRelics': 'Relics',
  'status.settingsHeading': 'Audio, Language & Controls',
  'status.bgmLabel': 'Chapter Music (BGM)',
  'status.sfxLabel': 'Interaction SFX & Ambience',
  'status.sensLabel': 'Look Sensitivity',
  'status.qualityLabel': 'Graphics Quality',
  'status.qualityAuto': 'Auto',
  'status.qualityHigh': 'High',
  'status.qualityLow': 'Eco',
  'status.toggleOn': 'On',
  'status.toggleMuted': 'Muted',
  'status.volumeOff': 'Off',
  'status.resumeBtn': 'Resume Escape',
  'status.openMapBtn': 'Open Campaign Map (47 Rooms)',
  'status.restartBtn': 'Restart Campaign',
  'status.returnTitleBtn': 'Return to Title',
  'status.endingTrueEyebrow': 'True Ending · 1984 Sealed Dossier Decrypted',
  'status.endingTrueTitle': 'Truth Unveiled',
  'status.endingTrueBody':
    'All six relics from the prison, sewers, derelict town, police precinct, freight train, and Pier 7 resonate across the brass pedestals. The original Qinghe Project dossiers unlock, exposing the covert transfers and 1984 lockdown in full.',
  'status.endingNormalEyebrow': 'Normal Ending · Pier 7 Extraction',
  'status.endingNormalTitle': 'Escaped the Lockdown',
  'status.endingNormalBody':
    'The final harbor sluice slides open as salt wind sweeps through the rusted warehouse. You survived all six chapters and reclaimed your freedom—yet the full truth remains locked inside the Secret Archive (collect all 6 relics for the True Ending).',
  'status.endingChapterEyebrow': 'Chapter 1 Clear · Abandoned Prison',
  'status.endingChapterTitle': 'Escaped the Prison',
  'status.endingChapterBody':
    'The iron sliding gate parts and the barrier arm rises overhead. Ahead lies the subterranean drainage shaft leading beneath the outer district—your 7-chapter, 47-room campaign has only begun.',
  'status.snapTime': 'Time',
  'status.snapClues': 'Clues',
  'status.snapRelics': 'Relics',
  'status.snapAlerts': 'Alerts',
  'status.nextLevelL2': 'Proceed to Chapter 2: Underground Drainage',
  'status.findRemainingRelics': 'Open Map to Find Remaining Relics (True Ending)',
  'status.playAgain': 'Play Again',
  'status.backToTitle': 'Title Screen',

  'modal.close': 'Close',
  'modal.saveClueBtn': 'Store in Notebook',
  'modal.clueSuffix': ' Clue',
  'modal.keypadGateTitle': 'Oxidized Brass Gate Keypad',
  'modal.keypadLockerTitle': 'Guard Room Key Locker Keypad',
  'modal.keypadGateHint': 'Combine the Gatehouse Logbook formula with the cell south-wall carvings (△ □ ○).',
  'modal.keypadLockerHint': 'Combine the first two digits from the stair peephole with the last two from the filing drawer.',
  'modal.keypadInputPrompt': '4-Digit Code',
  'modal.keypadClear': 'CLR',
  'modal.keypadDel': 'DEL',
  'modal.keypadConfirm': 'Unlock',
  'modal.notebookAria': 'Campaign Map, Clue Notebook & Hidden Relics',
  'modal.notebookTitle': 'Campaign Dossier & 47-Room Chart',
  'modal.notebookStats':
    'Visited {rooms}/47 Rooms · Clues {clues}/{totalClues} · Niches {niches} · Relics {relics}/6',
  'modal.tabMap': 'Campaign Map (47)',
  'modal.tabClues': 'Clues ({count})',
  'modal.tabCollectibles': 'Relics ({count}/6)',
  'modal.tabProduction': '3D & Audio Specs',
  'modal.loadingMap': 'Unrolling vintage survey chart...',
  'modal.loadingProduction': 'Loading 3D asset & audio production specifications...',
  'modal.filterAll': 'All Clues',
  'modal.filterAllChapters': 'All Chapters',
  'modal.filterCurrentChapter': 'This Chapter',
  'modal.clueLayerFilterAria': 'Clue layer filter',
  'modal.clueScopeFilterAria': 'Chapter scope filter',
  'modal.cluesFilterEmpty': 'No discovered clues match the current filter. Try another layer or view all chapters.',
  'modal.layerExplicit': 'Direct',
  'modal.layerEnv': 'Ambient',
  'modal.layerHidden': 'Hidden',
  'modal.layerNarrative': 'Lore',
  'modal.layerTagSuffix': '',
  'modal.cluesEmpty':
    'No clues recorded yet. Inspect notes, wall carvings, hidden niches, logbooks, or dossiers to log them here.',
  'modal.level1Short': 'Ch. 1',
  'modal.ambientHeading': 'Recovered Field Props ({count})',
  'modal.collectiblesIntroPrefix': 'Six key relics lie hidden inside branch rooms across Chapters 1–6. Bring all six to the',
  'modal.collectiblesIntroArchive': 'Secret Archive',
  'modal.collectiblesIntroSuffix': 'to place on the brass pedestals and unlock the [True Ending].',
  'modal.gotoArchiveBtn': 'Go to Secret Archive',
  'modal.relicNumber': 'Relic #0{index} · {level}',
  'modal.relicUnknown': 'Unrecovered Sealed Relic',
  'modal.relicPlaced': 'Placed',
  'modal.relicOwned': 'Found',
  'modal.relicMissing': 'Missing',
  'modal.relicLocation': 'Hidden at: {level} — {room} ({role}).',
  'modal.gotoRoomBtn': 'Go to {room}',

  'map.toolbarAria': 'Chapter view filter',
  'map.overviewBtn': 'Full Chart',
  'map.zoomInAria': 'Zoom in map',
  'map.zoomOutAria': 'Zoom out map',
  'map.resetBtn': 'Reset',
  'map.svgAria': '1984 Qinghe Lockdown Zone Vintage Hand-Drawn Campaign Map',
  'map.chartStamp': '1984 · QINGHE LOCKDOWN SURVEY CHART',
  'map.compassN': 'N',
  'map.compassS': 'S',
  'map.compassE': 'E',
  'map.compassW': 'W',
  'map.legendLine1': 'Solid: Visited · Dashed: Unvisited',
  'map.legendLine2': 'Red Dash: Branch · Star: Relic',
  'map.clearedSuffix': ' Cleared',
  'map.statusCurrent': 'Current Location',
  'map.statusVisited': 'Explored',
  'map.statusUnvisited': 'Unvisited',
  'map.branchArea': 'Branch Room',
  'map.relicFound': 'Relic Found: {name}',
  'map.relicHidden': 'Unrecovered Relic Inside',
  'map.connectionsLabel': 'Links: ',
  'map.returnRoomBtn': 'Return Here',
  'map.teleportBtn': 'Travel to "{room}"',
  'map.footerLeft': 'Click a node to inspect; double-click or press the button to fast-travel.',
  'map.footerRight': 'Scroll to zoom · Drag empty parchment to pan',

  'prod.heading': 'Modular 3D Asset & Horror Audio Production Specification (7 Chapters · 47 Rooms)',
  'prod.exportJson': 'Export Manifest JSON',
  'prod.kpiScale': 'Campaign Scope',
  'prod.kpiClues': '4-Layer Clues',
  'prod.kpiItems': 'Items / Variants / Niches',
  'prod.kpiDensity': 'Statics / Interact / Inspect',
  'prod.kpiMaterials': 'Materials / Decals / Hardware',
  'prod.kpiAudio': 'Audio (BGM / Beds / SFX)',
  'prod.subRooms': '47-Room Checklist',
  'prod.subAssets': '3D Assets & PBR',
  'prod.subAudio': 'Audio & Audition',
  'prod.subGaps': 'Gap Audit',

  // Auto-Play Mode
  'title.autoPlayBtn': 'Auto-Play Mode',
  'hud.autoPlayBtn': 'Auto-Play',
  'hud.autoPlayActive': 'Auto On',
  'hud.autoPlayAria': 'Toggle Auto-Play Mode',
  'hud.autoPlayTitle': 'Start or stop Auto-Play Mode [G]',
  'autoplay.bannerTitle': 'Auto-Play Active',
  'autoplay.stopBtn': 'Stop [G]',
  'autoplay.routeRelics': 'True Ending (6 Relics)',
  'autoplay.routeMainline': 'Fast Mainline',
  'autoplay.routeAria': 'Toggle Auto-Play route preference',
  'autoplay.speedAria': 'Change Auto-Play speed',
  'autoplay.statusToggleLabel': 'Auto-Play Mode (Autopilot)',
  'autoplay.step.inspectProp': 'Inspecting key scene prop',
  'autoplay.step.takeItem': 'Picking up key item',
  'autoplay.step.rollMat': 'Rolling straw mat back',
  'autoplay.step.pryBoard': 'Prying loose bed board',
  'autoplay.step.openHatch': 'Sliding open meal slot',
  'autoplay.step.unlockDoor': 'Unlocking passage door',
  'autoplay.step.nextRoom': 'Moving to next room',
  'autoplay.step.waitSpotlight': 'Waiting for patrol beam to pass',
  'autoplay.step.leaveCloset': 'Clear—stepping out of closet',
  'autoplay.step.hideCloset': 'Beam nearby—ducking into closet',
  'autoplay.step.visitBranch': 'Detouring to branch room for relic',
  'autoplay.step.combineItems': 'Combining inventory parts',
  'autoplay.step.backtrack': 'Backtracking for required item',
  'autoplay.step.openKeypad': 'Approaching keypad panel',
  'autoplay.step.enterCode': 'Entering deduced passcode',
  'autoplay.step.searchStash': 'Searching stash & compartment',
  'autoplay.step.operateMech': 'Operating room mechanism',
  'autoplay.step.cutFence': 'Cutting de-energized fence',
  'autoplay.step.insertKeys': 'Inserting twin gate keys',
  'autoplay.step.escapeChapter': 'Exiting gate to clear chapter',
  'autoplay.step.nextChapter': 'Advancing to next chapter',
  'autoplay.step.readClue': 'Logging clue and continuing',
  'autoplay.step.returnCorridor': 'Relic secured—returning to corridor',
  'autoplay.step.fetchItem': 'Fetching prerequisite tool',
  'autoplay.step.collectRelic': 'Collecting hidden relic',
  'autoplay.step.placeRelic': 'Placing relic on brass pedestal',
  'autoplay.step.enterArchive': '6 relics ready—entering Sealed Archive',
  'autoplay.step.normalEnding': 'Crossing harbor gate (Normal Ending)',
  'autoplay.step.trueEnding': 'Activating Archive console (True Ending)',
  'autoplay.step.complete': 'Auto-Play run complete',

  // Chapter Select
  'title.chapterSelectBtn': 'Select Chapter',
  'title.chapterRomanAria': 'Open Chapter Select focused on Chapter {roman}: {level}',
  'status.chapterSelectBtn': 'Select Chapter',
  'hud.chapterSelectAria': 'Open Chapter Select panel',
  'hud.chapterSelectTitle': 'Switch Chapter or Room',
  'chapters.dialogAria': 'Campaign Chapter Select',
  'chapters.eyebrow': '1984 LOCKDOWN DOSSIER · CHAPTER INDEX',
  'chapters.title': 'Select Chapter',
  'chapters.summaryStats': 'Explored {visited}/47 Rooms · Cleared {cleared}/7 Chapters · Relics {relics}/6',
  'chapters.listAria': 'Seven campaign chapters',
  'chapters.chapterTag': 'Chapter {roman}',
  'chapters.clearedBadge': 'Cleared',
  'chapters.currentBadge': 'Current',
  'chapters.roomsCount': '{count} Rooms',
  'chapters.outdoorCount': '{count} Open-Air Zones',
  'chapters.indoorOnly': 'Enclosed Interior',
  'chapters.exploredCount': 'Explored {visited}/{total}',
  'chapters.cluesCount': 'Clues {found}/{total}',
  'chapters.arrivalEyebrow': 'CHAPTER {roman} · SECTOR ENTRY',
  'compass.N': 'N',
  'compass.NE': 'NE',
  'compass.E': 'E',
  'compass.SE': 'SE',
  'compass.S': 'S',
  'compass.SW': 'SW',
  'compass.W': 'W',
  'compass.NW': 'NW',
  'compass.aria': 'Facing {cardinal} {deg} degrees',
  'chapters.relicFoundLabel': 'Chapter Relic Secured: {name}',
  'chapters.relicMissingLabel': 'Contains an Unclaimed Relic',
  'chapters.relicArchiveLabel': 'Place all 6 relics on the brass pedestals ({count}/6 found)',
  'chapters.enterStartBtn': 'Start Chapter ({room})',
  'chapters.roomsHeading': 'Spaces in This Chapter',
  'chapters.roomsHint': 'Select any room below to enter directly',
  'chapters.startMarker': 'Start',
  'chapters.outdoorMarker': 'Open-Air',
  'chapters.branchMarker': 'Branch',
  'chapters.currentMarker': 'Here',
  'chapters.visitedMarker': 'Visited',
  'chapters.enterRoomAria': 'Enter {room} in {level}',
  'chapters.footerHint': 'Use arrow keys or click a chapter on the left to inspect its spaces and deploy directly.',
};

const UI_JA: Record<UiKey, string> = {
  'app.pageTitle': '廃刑務所：七章四十七室 脱出キャンペーン',
  'app.loadingInit': '刑務所シーンを初期化しています……',
  'app.loadingSwitch': 'シーンを切り替えています……',
  'app.loadingDetail': '章ごとのモデル、独立状態バリアント、環境音場を読み込み中……',
  'app.loadingFailed': 'シーンコアの読み込みに失敗しました',
  'app.loadingFailedDetail': '3D レンダリングエンジンを初期化できませんでした。再読み込みしてください。',
  'app.retryLoad': 'シーンを再読込',
  'app.caughtCorridor': '巡回ライトに見つかった！独房入口まで退避した。光が去るのを待つか西の木製ロッカーへ隠れよう。',
  'app.caughtYard': '監視塔のサーチライトに照らされた！裏口へ退避した。トタン庇の下で光の通過を待とう。',
  'app.loadedProgress': '前回の進行状況を読み込みました：{room}。',
  'app.leaveClosetMsg': '木製ロッカーから外へ出た。',
  'app.jumpRoomMsg': '【{level}】「{room}」へ移動しました——{role}。',
  'app.enterLevelMsg': '【{level}】へ突入——{room}。',

  'lang.label': '表示言語',
  'lang.ariaGroup': '表示言語を切り替え',

  'title.metaRooms': '全七章・四十七室',
  'title.metaRelics': '六つの隠し証拠品',
  'title.metaEndings': 'マルチエンディング',
  'title.emblemKicker': '脱出キャンペーン・七章四十七室',
  'title.emblemMain': '廃刑務所',
  'title.bgmOn': 'BGM オン',
  'title.bgmOff': 'BGM オフ',
  'title.bgmEnableAria': 'BGM をオンにする',
  'title.bgmDisableAria': 'BGM をミュートする',
  'title.bgmOnTitle': 'BGM：オン',
  'title.bgmOffTitle': 'BGM：オフ',
  'title.sfxOn': '効果音 オン',
  'title.sfxOff': '効果音 オフ',
  'title.sfxEnableAria': '効果音をオンにする',
  'title.sfxDisableAria': '効果音をミュートする',
  'title.sfxOnTitle': '効果音：オン',
  'title.sfxOffTitle': '効果音：オフ',
  'title.synopsis':
    '廃刑務所の独房で目覚め、地下排水網、廃墟の町、旧警察署、貨物列車、埠頭倉庫の全四十七室を巡る一人称脱出劇。六つの隠し証拠品を集め、封印資料室で1984年封鎖事件の真相を暴け。',
  'title.startBtn': '脱出を開始',
  'title.continueBtn': '続きから再開',
  'title.mapBtn': '章別マップ',
  'title.controlsDesktop':
    'WASD 移動 · ドラッグ 視点回転 · クリック / E 調べる · V 近接観察 · J マップと手記 · P 一時停止と設定',
  'title.controlsMobile': '左スティック 移動 · 画面スワイプ 視点 · タップまたは右下ボタンで操作',

  'hud.toggleObjectiveAria': '目標表示を開閉',
  'hud.branchTag': '分岐',
  'hud.collectiblesCount': '証拠 {count}/6',
  'hud.flashlightAria': '懐中電灯を切り替え',
  'hud.flashlightTitle': '懐中電灯 [F]',
  'hud.hintAria': '段階ヒントを表示',
  'hud.hintTitle': '段階ヒント [I]（自動解決なし）',
  'hud.hintBtn': 'ヒント',
  'hud.notebookAria': 'キャンペーンマップと手掛かり手記を開く',
  'hud.notebookTitle': 'マップ・手掛かり・証拠品 [J]',
  'hud.notebookBtn': 'マップ・手記',
  'hud.bgmOnTitle': 'BGM：オン（クリックで消音）',
  'hud.bgmOffTitle': 'BGM：消音（クリックで再生）',
  'hud.sfxOnTitle': '効果音：オン [M]',
  'hud.sfxOffTitle': '効果音：消音 [M]',
  'hud.pauseAria': '一時停止と設定',
  'hud.pauseTitle': '一時停止と設定 [Esc]',
  'hud.hintDismiss': '閉じる',
  'hud.hintFocus': '注目：{target}',
  'hud.hintNext': 'さらに詳しいヒント（{tier}/3）',
  'hud.hintTier1': '第一段階・環境観察ヒント',
  'hud.hintTier2': '第二段階・対象物ヒント',
  'hud.hintTier3': '第三段階・行動指針',
  'hud.crosshairInspectMobile': '[タップで観察] ',
  'hud.crosshairInspectDesktop': '[クリック / E] 観察 ',
  'hud.crosshairInteractMobile': '[タップ] ',
  'hud.crosshairInteractDesktop': '[クリック / E] ',
  'hud.crosshairDualDetail': '細部を近接観察',
  'hud.hidingCloset': '木製ロッカー内に隠れています（巡回ライトの死角）',
  'hud.leaveCloset': 'ロッカーから出る',
  'hud.dockExpandDesktop': '所持品・部屋バーを開く [H]',
  'hud.dockCollapseDesktop': 'バーを隠す [H]',
  'hud.dockExpandMobile': '所持品を開く',
  'hud.dockCollapseMobile': '所持品を隠す',
  'hud.inventoryAria': '所持品',
  'hud.inventoryEmpty': '重要アイテムなし——収納・隠し枠・仕掛けを調べて探索しよう',
  'hud.combineActive': '合成対象を選択',
  'hud.combineBtn': 'アイテム合成',
  'hud.combineHint': '関連アイテムをもう一つ選択',
  'hud.roomGoTitle': '{room} へ移動',
  'hud.roomLockedTitle': '{room}（未到達）',
  'hud.fullMapTitle': '全七章・四十七室の全体マップを開く',
  'hud.fullMapBtn': '全図',

  'mobile.joystickAria': '仮想移動スティック',
  'mobile.inspectDetail': '細部観察',
  'mobile.inspectDetailAria': '細部を観察：{label}',
  'mobile.interact': '操作',
  'mobile.inspect': '観察',
  'mobile.investigate': '調査',
  'mobile.investigateAria': '中央の対象を調査',

  'inspect.zoomInAria': '拡大観察',
  'inspect.zoomInTitle': '拡大（ホイールまたはピンチ）',
  'inspect.zoomIn': '拡大',
  'inspect.zoomOutAria': '縮小観察',
  'inspect.zoomOutTitle': '縮小',
  'inspect.zoomOut': '縮小',
  'inspect.returnAria': '元の視点に戻る',
  'inspect.returnBtn': '戻る',
  'inspect.recordedBadge': '手掛かり手記に記録済',

  'status.pauseDialogAria': '一時停止と設定',
  'status.pausedTitle': '一時停止中',
  'status.statTime': '経過時間',
  'status.statRooms': '探索済の部屋',
  'status.statRelics': '隠し証拠品',
  'status.settingsHeading': '音響・言語・操作設定',
  'status.bgmLabel': '章別 BGM',
  'status.sfxLabel': '効果音と環境音',
  'status.sensLabel': '視点感度',
  'status.qualityLabel': '描画品質モード',
  'status.qualityAuto': '自動',
  'status.qualityHigh': '高画質',
  'status.qualityLow': '省電力',
  'status.toggleOn': 'オン',
  'status.toggleMuted': '消音',
  'status.volumeOff': 'オフ',
  'status.resumeBtn': '脱出を再開',
  'status.openMapBtn': 'キャンペーンマップを開く（47室）',
  'status.restartBtn': '最初からやり直す',
  'status.returnTitleBtn': 'タイトルへ戻る',
  'status.endingTrueEyebrow': '真エンディング · 1984 封印文書 完全解読',
  'status.endingTrueTitle': '真相解明・深淵の終結',
  'status.endingTrueBody':
    '刑務所、下水道、廃墟の町、旧警察署、貨物列車、七号埠頭から回収した六つの証拠品が真鍮の台座で共鳴する。長年封印されていた清河計画の原簿が解放され、秘密移送と封鎖事件の全容がついに白日の下に晒された。',
  'status.endingNormalEyebrow': '通常エンディング · 七号埠頭脱出',
  'status.endingNormalTitle': '封鎖港湾からの生還',
  'status.endingNormalBody':
    '港湾の最終大水門が轟音とともに開き、潮風が錆びた倉庫を吹き抜ける。六つの章を生き抜き自由を掴んだが、封鎖事件の真実はなお封印資料室の奥底に眠っている（証拠品6種を揃えると真エンディングへ）。',
  'status.endingChapterEyebrow': '第一章クリア · 廃刑務所',
  'status.endingChapterTitle': '廃刑務所からの脱出成功',
  'status.endingChapterBody':
    '外大門の鉄柵が横へ滑り、遮断桿が高く上がった。その先には市街外縁へ続く地下排水竪坑が口を開けている——七章四十七室の脱出劇は、まだ始まったばかりだ。',
  'status.snapTime': 'クリア時間',
  'status.snapClues': '手掛かり',
  'status.snapRelics': '隠し証拠品',
  'status.snapAlerts': '警戒回数',
  'status.nextLevelL2': '第二章へ進む：地下排水網',
  'status.findRemainingRelics': 'マップで残りの証拠品を探す（真エンディング解放）',
  'status.playAgain': 'もう一度挑戦',
  'status.backToTitle': 'タイトルへ',

  'modal.close': '閉じる',
  'modal.saveClueBtn': '閉じて手記に記録',
  'modal.clueSuffix': '手掛かり',
  'modal.keypadGateTitle': '正門の酸化真鍮テンキー',
  'modal.keypadLockerTitle': '看守詰所 鍵ロッカー暗証錠',
  'modal.keypadGateHint': '衛兵所の出入り台帳と独房南壁の図形刻痕（△ □ ○）から4桁を導き出せ。',
  'modal.keypadLockerHint': '階段覗き穴の上二桁と詰所ファイル引出しの下二桁を組み合わせよ。',
  'modal.keypadInputPrompt': '4桁を入力',
  'modal.keypadClear': '消去',
  'modal.keypadDel': '削除',
  'modal.keypadConfirm': '解錠確定',
  'modal.notebookAria': 'キャンペーンマップ・手掛かり手記・隠し証拠品',
  'modal.notebookTitle': '七章四十七室 調査ファイル・全体図',
  'modal.notebookStats':
    '探索 {rooms}/47室 · 手掛かり {clues}/{totalClues} · 隠し枠 {niches} · 証拠品 {relics}/6',
  'modal.tabMap': '全体マップ（7章・47室）',
  'modal.tabClues': '手掛かり手記（{count}）',
  'modal.tabCollectibles': '隠し証拠品（{count}/6）',
  'modal.tabProduction': '制作仕様・一覧（3D・音響）',
  'modal.loadingMap': '古地図を展開しています……',
  'modal.loadingProduction': '3D アセット・音響制作仕様を読み込んでいます……',
  'modal.filterAll': 'すべて表示',
  'modal.filterAllChapters': '全章',
  'modal.filterCurrentChapter': '現在の章のみ',
  'modal.clueLayerFilterAria': '手掛かり層フィルター',
  'modal.clueScopeFilterAria': '章節範囲フィルター',
  'modal.cluesFilterEmpty': '現在の絞り込み条件に一致する手掛かりはありません。他の層や全章表示をお試しください。',
  'modal.layerExplicit': '顕在',
  'modal.layerEnv': '環境',
  'modal.layerHidden': '隠匿',
  'modal.layerNarrative': '物語',
  'modal.layerTagSuffix': '層',
  'modal.cluesEmpty':
    'まだ手掛かりは記録されていません。メモ、壁の刻痕、隠し枠、台帳や文書を調べると自動で収録されます。',
  'modal.level1Short': '第一章',
  'modal.ambientHeading': '現地で回収した小道具（{count} 点）',
  'modal.collectiblesIntroPrefix': '六つの重要証拠品は第一章〜第六章の分岐・隠し部屋に眠っています。すべて集めて',
  'modal.collectiblesIntroArchive': '封印資料室',
  'modal.collectiblesIntroSuffix': 'の真鍮台座へ収めると、1984年事件の【真エンディング】が解放されます。',
  'modal.gotoArchiveBtn': '封印資料室へ移動',
  'modal.relicNumber': '証拠品 #0{index} · {level}',
  'modal.relicUnknown': '未発見の封印証拠品',
  'modal.relicPlaced': '台座設置済',
  'modal.relicOwned': '所持中',
  'modal.relicMissing': '未発見',
  'modal.relicLocation': '所在：{level} — {room}（{role}）。',
  'modal.gotoRoomBtn': '{room} へ移動',

  'map.toolbarAria': '章別フォーカス切替',
  'map.overviewBtn': '全体俯瞰',
  'map.zoomInAria': 'マップを拡大',
  'map.zoomOutAria': 'マップを縮小',
  'map.resetBtn': 'リセット',
  'map.svgAria': '一九八四年 清河封鎖区 古地図キャンペーンマップ',
  'map.chartStamp': '一九八四・清河封鎖区 全域踏査図',
  'map.compassN': '北',
  'map.compassS': '南',
  'map.compassE': '東',
  'map.compassW': '西',
  'map.legendLine1': '実線 探索済 · 破線 未探索',
  'map.legendLine2': '赤破線 分岐 · 星印 証拠品',
  'map.clearedSuffix': ' 踏破済',
  'map.statusCurrent': '現在地',
  'map.statusVisited': '探索済',
  'map.statusUnvisited': '未到達',
  'map.branchArea': '分岐エリア',
  'map.relicFound': '取得済証拠品：{name}',
  'map.relicHidden': '未発見の証拠品あり',
  'map.connectionsLabel': '接続先：',
  'map.returnRoomBtn': 'この部屋へ戻る',
  'map.teleportBtn': '「{room}」へ移動',
  'map.footerLeft': '拠点をクリックで詳細表示、ダブルクリックまたは右ボタンで即時移動できます。',
  'map.footerRight': 'ホイールで拡縮 · 余白ドラッグで地図移動',

  'prod.heading': 'クロスエンジン 3D モジュール資産・ホラー音響制作仕様（7章・47室）',
  'prod.exportJson': '制作仕様 JSON を書き出す',
  'prod.kpiScale': 'キャンペーン規模',
  'prod.kpiClues': '四層手掛かり',
  'prod.kpiItems': '道具／変体／隠し枠',
  'prod.kpiDensity': '静物／操作／観察',
  'prod.kpiMaterials': '材質／デカール／金物',
  'prod.kpiAudio': '音響（曲／環境／SE）',
  'prod.subRooms': '47室チェックリスト',
  'prod.subAssets': '3D資産・PBR材質',
  'prod.subAudio': '音響リスト・試聴',
  'prod.subGaps': 'ギャップ監査',

  // Auto-Play Mode
  'title.autoPlayBtn': '自動プレイモード',
  'hud.autoPlayBtn': '自動プレイ',
  'hud.autoPlayActive': '自動中',
  'hud.autoPlayAria': '自動プレイモードを切替',
  'hud.autoPlayTitle': '自動プレイの開始／停止 [G]',
  'autoplay.bannerTitle': '自動プレイ実行中',
  'autoplay.stopBtn': '停止 [G]',
  'autoplay.routeRelics': '真エンディング（6証拠）',
  'autoplay.routeMainline': '本編最短ルート',
  'autoplay.routeAria': '自動プレイルート設定を切替',
  'autoplay.speedAria': '自動プレイ倍速を切替',
  'autoplay.statusToggleLabel': '自動プレイモード（オート進行）',
  'autoplay.step.inspectProp': '室内の重要対象を調査中',
  'autoplay.step.takeItem': '重要アイテムを入手中',
  'autoplay.step.rollMat': '茣蓙を巻いて寝台板を確認',
  'autoplay.step.pryBoard': '古い寝台板の隙間をこじ開け中',
  'autoplay.step.openHatch': '扉脇の配食口を開放中',
  'autoplay.step.unlockDoor': '通路扉のロックを解除中',
  'autoplay.step.nextRoom': '次の探索エリアへ移動中',
  'autoplay.step.waitSpotlight': '巡回サーチライトの通過を待機中',
  'autoplay.step.leaveCloset': '安全を確認しロッカーから退出',
  'autoplay.step.hideCloset': '光を検知・木製ロッカーへ退避',
  'autoplay.step.visitBranch': '分岐室へ寄り道し証拠品を回収',
  'autoplay.step.combineItems': '所持アイテムを組み合せ中',
  'autoplay.step.backtrack': '必要アイテム回収のため戻る',
  'autoplay.step.openKeypad': '暗証テンキー前へ移動中',
  'autoplay.step.enterCode': '推理した暗証番号を自動入力',
  'autoplay.step.searchStash': '保管箇所・隠し棚を捜索中',
  'autoplay.step.operateMech': '区画の主要機構を操作中',
  'autoplay.step.cutFence': '停電後の鉄条網を切断中',
  'autoplay.step.insertKeys': '二重鍵穴へ鍵を挿入中',
  'autoplay.step.escapeChapter': '外大門を抜けて章を脱出',
  'autoplay.step.nextChapter': '次の章へ自動進行中',
  'autoplay.step.readClue': '手掛かりを記録して続行',
  'autoplay.step.returnCorridor': '証拠品回収完了・廊下へ戻る',
  'autoplay.step.fetchItem': '前提ツールを取りに移動中',
  'autoplay.step.collectRelic': '隠し証拠品を回収中',
  'autoplay.step.placeRelic': '真鍮展台へ証拠品を配置中',
  'autoplay.step.enterArchive': '6種揃い・封印資料室へ進入',
  'autoplay.step.normalEnding': '港湾大水門を突破（通常結末）',
  'autoplay.step.trueEnding': '中央真相台を起動（真エンディング）',
  'autoplay.step.complete': '自動攻略完了',

  // Chapter Select
  'title.chapterSelectBtn': '章を選択',
  'title.chapterRomanAria': '章選択を開いて第 {roman} 章「{level}」を表示',
  'status.chapterSelectBtn': '章を選択',
  'hud.chapterSelectAria': '章選択パネルを開く',
  'hud.chapterSelectTitle': '章と空間の切り替え',
  'chapters.dialogAria': 'キャンペーン章選択',
  'chapters.eyebrow': '一九八四封鎖資料 · 章別索引',
  'chapters.title': '章を選択',
  'chapters.summaryStats': '探索済 {visited}/47室 · 踏破 {cleared}/7章 · 証拠品 {relics}/6',
  'chapters.listAria': '全七章のキャンペーン一覧',
  'chapters.chapterTag': '第 {roman} 章',
  'chapters.clearedBadge': '踏破済',
  'chapters.currentBadge': '現在地',
  'chapters.roomsCount': '全 {count} 室',
  'chapters.outdoorCount': '屋外エリア {count} 箇所',
  'chapters.indoorOnly': '全室屋内空間',
  'chapters.exploredCount': '探索 {visited}/{total}',
  'chapters.cluesCount': '手掛かり {found}/{total}',
  'chapters.arrivalEyebrow': '第 {roman} 章 · エリア進入',
  'compass.N': '北',
  'compass.NE': '北東',
  'compass.E': '東',
  'compass.SE': '南東',
  'compass.S': '南',
  'compass.SW': '南西',
  'compass.W': '西',
  'compass.NW': '北西',
  'compass.aria': '現在の方位 {cardinal} {deg} 度',
  'chapters.relicFoundLabel': '本章の証拠品を取得済：{name}',
  'chapters.relicMissingLabel': '未発見の証拠品あり',
  'chapters.relicArchiveLabel': '六つの証拠品を揃えて中央真相台を起動（現在 {count}/6）',
  'chapters.enterStartBtn': 'この章の開始地点へ（{room}）',
  'chapters.roomsHeading': '本章の収録空間',
  'chapters.roomsHint': '任意の空間をクリックして直接移動できます',
  'chapters.startMarker': '開始',
  'chapters.outdoorMarker': '屋外',
  'chapters.branchMarker': '分岐',
  'chapters.currentMarker': '現在',
  'chapters.visitedMarker': '探索済',
  'chapters.enterRoomAria': '{level}の「{room}」へ直接移動',
  'chapters.footerHint': '矢印キーまたは左の一覧から章を選び、開始地点や任意の部屋へ直接切替できます。',
};

export const UI_DICTIONARIES: Record<LanguageCode, Record<UiKey, string>> = {
  'zh-Hant': UI_ZH_HANT,
  'zh-Hans': UI_ZH_HANS,
  en: UI_EN,
  ja: UI_JA,
};

export function t(
  lang: LanguageCode,
  key: UiKey,
  vars?: Record<string, string | number>,
): string {
  const dict = UI_DICTIONARIES[lang] ?? UI_ZH_HANT;
  let template = dict[key] ?? UI_ZH_HANT[key] ?? key;
  if (vars) {
    for (const [k, v] of Object.entries(vars)) {
      template = template.split(`{${k}}`).join(String(v));
    }
  }
  return template;
}

export function getLocalizedLevel(levelId: LevelId, lang: LanguageCode): LocalizedLevelEntry {
  const base = getLevelMeta(levelId);
  const baseCartouche =
    levelId === 'L1'
      ? '廢棄監獄'
      : levelId === 'L2'
        ? '地下排水網'
        : levelId === 'L3'
          ? '廢棄小鎮'
          : levelId === 'L4'
            ? '警署大樓'
            : levelId === 'L5'
              ? '貨運列車'
              : levelId === 'L6'
                ? '碼頭倉庫'
                : '隱藏檔案室';

  const baseZh = {
    shortName: base.shortName,
    name: base.name,
    subtitle: base.subtitle,
    cartoucheTitle: baseCartouche,
  };
  if (lang === 'en') return LEVELS_EN[levelId] ?? baseZh;
  if (lang === 'ja') return LEVELS_JA[levelId] ?? baseZh;
  if (lang === 'zh-Hans') {
    return {
      shortName: toSimplifiedChinese(base.shortName),
      name: toSimplifiedChinese(base.name),
      subtitle: toSimplifiedChinese(base.subtitle),
      cartoucheTitle: toSimplifiedChinese(baseCartouche),
    };
  }
  return {
    shortName: base.shortName,
    name: base.name,
    subtitle: base.subtitle,
    cartoucheTitle: baseCartouche,
  };
}

export function getLocalizedRoom(roomId: RoomId, lang: LanguageCode): LocalizedRoomEntry {
  const base = CAMPAIGN_ROOMS[roomId];
  if (!base) return { name: roomId, shortName: roomId, mapLabel: roomId, role: '' };
  const parts = base.shortName.split(' ');
  const baseMapLabel = parts.slice(1).join('') || base.name;

  if (lang === 'en') {
    return ROOMS_EN[roomId] ?? { name: base.name, shortName: base.shortName, mapLabel: baseMapLabel, role: base.role };
  }
  if (lang === 'ja') {
    return ROOMS_JA[roomId] ?? { name: base.name, shortName: base.shortName, mapLabel: baseMapLabel, role: base.role };
  }
  if (lang === 'zh-Hans') {
    return {
      name: toSimplifiedChinese(base.name),
      shortName: toSimplifiedChinese(base.shortName),
      mapLabel: toSimplifiedChinese(baseMapLabel),
      role: toSimplifiedChinese(base.role),
    };
  }
  return {
    name: base.name,
    shortName: base.shortName,
    mapLabel: baseMapLabel,
    role: base.role,
  };
}

/**
 * Localizes a room's wall plaque UI text for the inspection overlay.
 * en / ja resolve against the dedicated plaque tables; zh-Hans converts from
 * the Traditional source; zh-Hant returns the source verbatim. A missing entry
 * falls back to the original Traditional text instead of an empty string.
 */
export function getLocalizedPlaque(roomId: RoomId, lang: LanguageCode): string {
  const base = CAMPAIGN_ROOMS[roomId];
  const original = base?.wallPlaqueText ?? '';
  if (lang === 'en') return PLAQUES_EN[roomId] ?? original;
  if (lang === 'ja') return PLAQUES_JA[roomId] ?? original;
  if (lang === 'zh-Hans') return toSimplifiedChinese(original);
  return original;
}

export function getLocalizedItem(itemId: ItemId, lang: LanguageCode): LocalizedItemEntry {
  const base = ITEM_META[itemId];
  if (!base) return { name: itemId, description: '' };
  if (lang === 'en') return L1_ITEMS_EN[itemId] ?? { name: base.name, description: base.description };
  if (lang === 'ja') return L1_ITEMS_JA[itemId] ?? { name: base.name, description: base.description };
  if (lang === 'zh-Hans') {
    return {
      name: toSimplifiedChinese(base.name),
      description: toSimplifiedChinese(base.description),
    };
  }
  return { name: base.name, description: base.description };
}

export function getLocalizedCampaignItem(
  itemId: string,
  lang: LanguageCode,
): LocalizedItemEntry {
  const base = CAMPAIGN_ITEMS_META[itemId];
  if (!base) return { name: itemId, description: '' };
  if (lang === 'en' && CAMPAIGN_ITEMS_EN[itemId]) return CAMPAIGN_ITEMS_EN[itemId];
  if (lang === 'ja' && CAMPAIGN_ITEMS_JA[itemId]) return CAMPAIGN_ITEMS_JA[itemId];
  if (lang === 'zh-Hans') {
    return {
      name: toSimplifiedChinese(base.name),
      description: toSimplifiedChinese(base.description),
    };
  }
  return { name: base.name, description: base.description };
}

export function getLocalizedCollectible(
  collectibleId: CollectibleId,
  lang: LanguageCode,
): LocalizedCollectibleEntry {
  const base = COLLECTIBLES_META[collectibleId];
  if (!base) return { name: collectibleId, description: '', loreText: '' };
  if (lang === 'en') {
    return COLLECTIBLES_EN[collectibleId] ?? {
      name: base.name,
      description: base.description,
      loreText: base.loreText,
    };
  }
  if (lang === 'ja') {
    return COLLECTIBLES_JA[collectibleId] ?? {
      name: base.name,
      description: base.description,
      loreText: base.loreText,
    };
  }
  if (lang === 'zh-Hans') {
    return {
      name: toSimplifiedChinese(base.name),
      description: toSimplifiedChinese(base.description),
      loreText: toSimplifiedChinese(base.loreText),
    };
  }
  return {
    name: base.name,
    description: base.description,
    loreText: base.loreText,
  };
}

export function getLocalizedL1Clue(clueId: ClueId, lang: LanguageCode): LocalizedClueEntry {
  const base = CLUE_META[clueId];
  if (!base) return { title: clueId, source: '', body: '' };
  if (lang === 'en') {
    return L1_CLUES_EN[clueId] ?? {
      title: base.title,
      source: base.source,
      body: base.body,
      highlight: base.highlight,
    };
  }
  if (lang === 'ja') {
    return L1_CLUES_JA[clueId] ?? {
      title: base.title,
      source: base.source,
      body: base.body,
      highlight: base.highlight,
    };
  }
  if (lang === 'zh-Hans') {
    return {
      title: toSimplifiedChinese(base.title),
      source: toSimplifiedChinese(base.source),
      body: toSimplifiedChinese(base.body),
      highlight: base.highlight ? toSimplifiedChinese(base.highlight) : undefined,
    };
  }
  return {
    title: base.title,
    source: base.source,
    body: base.body,
    highlight: base.highlight,
  };
}

export function getLocalizedClueLayer(
  layer: '顯性' | '環境' | '隱藏' | '敘事',
  lang: LanguageCode,
): string {
  switch (layer) {
    case '顯性':
      return t(lang, 'modal.layerExplicit');
    case '環境':
      return t(lang, 'modal.layerEnv');
    case '隱藏':
      return t(lang, 'modal.layerHidden');
    case '敘事':
      return t(lang, 'modal.layerNarrative');
  }
}

function resolveRoomNameByZh(rawName: string, lang: 'en' | 'ja'): string | null {
  const cleaned = rawName.trim();
  // Exact room name or shortName match
  const exact = Object.values(CAMPAIGN_ROOMS).find(
    (r) => r.name === cleaned || r.shortName === cleaned,
  );
  if (exact) return getLocalizedRoom(exact.id, lang).name;

  // Match "L2 下水道" / "L1 大門警衛亭" / "監獄走廊" fuzzy room suffix
  const levelPrefixMatch = cleaned.match(/^(L[1-6]|HIDDEN)\s*(.+)$/);
  if (levelPrefixMatch) {
    const lvlId = levelPrefixMatch[1] as LevelId;
    const rest = levelPrefixMatch[2].trim();
    const locLvl = getLocalizedLevel(lvlId, lang);
    const roomMatch = Object.values(CAMPAIGN_ROOMS).find(
      (r) => r.levelId === lvlId && (r.name === rest || r.shortName === rest),
    );
    if (roomMatch) {
      const locRoom = getLocalizedRoom(roomMatch.id, lang);
      return `${locLvl.shortName} · ${locRoom.name}`;
    }
    const lvlMeta = CAMPAIGN_LEVELS.find((l) => l.id === lvlId);
    if (lvlMeta && (lvlMeta.name === rest || lvlMeta.shortName === cleaned)) {
      return `${locLvl.shortName} (${locLvl.name})`;
    }
  }

  // Fallback partial match against unique room names
  const partial = Object.values(CAMPAIGN_ROOMS).find(
    (r) => cleaned.endsWith(r.name) || cleaned.endsWith(r.shortName),
  );
  if (partial) return getLocalizedRoom(partial.id, lang).name;

  return null;
}

/**
 * Localizes dynamic text coming from the 3D engine or procedural state machine.
 * - zh-Hant: returns original Traditional Chinese
 * - zh-Hans: converts cleanly to Simplified Chinese
 * - en / ja: looks up exact mapped strings and resolves room/portal/plaque/v7 inspect patterns cleanly
 */
export function localizeDynamicText(text: string, lang: LanguageCode): string {
  if (!text) return text;
  if (lang === 'zh-Hant') return text;
  if (lang === 'zh-Hans') return toSimplifiedChinese(text);

  const exact = DYNAMIC_TEXT_MAP[text];
  if (exact) return exact[lang];

  // 1. Engine loading banner "<levelShort>・<roomName>" (e.g. "L1 監獄・單人牢房")
  const levelRoomMatch = text.match(/^(.+?)・(.+)$/);
  if (levelRoomMatch) {
    const lvl = CAMPAIGN_LEVELS.find((l) => l.shortName === levelRoomMatch[1]);
    const room = Object.values(CAMPAIGN_ROOMS).find((r) => r.name === levelRoomMatch[2]);
    if (lvl && room) {
      const locLvl = getLocalizedLevel(lvl.id, lang);
      const locRoom = getLocalizedRoom(room.id, lang);
      return lang === 'en'
        ? `${locLvl.shortName} · ${locRoom.name}`
        : `${locLvl.shortName}・${locRoom.name}`;
    }
  }

  // 2. Match room loading labels like "正在切換至「單人牢房」……"
  const roomLoadingMatch = text.match(/^正在(?:切換至|載入)「(.+?)」/);
  if (roomLoadingMatch) {
    const matchedRoom = Object.values(CAMPAIGN_ROOMS).find((r) => r.name === roomLoadingMatch[1]);
    if (matchedRoom) {
      const rName = getLocalizedRoom(matchedRoom.id, lang).name;
      return lang === 'en' ? `Entering "${rName}"...` : `「${rName}」へ移動中……`;
    }
  }

  // 3. Match room entry messages like "進入「單人牢房」——..."
  const enterMatch = text.match(/^進入「(.+?)」/);
  if (enterMatch) {
    const matchedRoom = Object.values(CAMPAIGN_ROOMS).find((r) => r.name === enterMatch[1]);
    if (matchedRoom) {
      const locRoom = getLocalizedRoom(matchedRoom.id, lang);
      return lang === 'en'
        ? `Entered "${locRoom.name}" — ${locRoom.role}.`
        : `「${locRoom.name}」に入った——${locRoom.role}。`;
    }
  }

  // 4. Region plaques: "區域標示牌：<roomName>" and "<wallPlaqueText>——<role>"
  const plaqueLabelMatch = text.match(/^區域標示牌：(.+)$/);
  if (plaqueLabelMatch) {
    const locRoomName = resolveRoomNameByZh(plaqueLabelMatch[1], lang);
    if (locRoomName) {
      return lang === 'en' ? `Zone Plaque: ${locRoomName}` : `区画表示板：${locRoomName}`;
    }
  }
  const plaqueCaptionRoom = Object.values(CAMPAIGN_ROOMS).find(
    (r) => `${r.wallPlaqueText}——${r.role}` === text,
  );
  if (plaqueCaptionRoom) {
    const locRoom = getLocalizedRoom(plaqueCaptionRoom.id, lang);
    const locPlaque = getLocalizedPlaque(plaqueCaptionRoom.id, lang);
    return lang === 'en'
      ? `${locPlaque} — ${locRoom.role}`
      : `${locPlaque}——${locRoom.role}`;
  }

  // 5. Collectibles & Hidden Archive pedestals
  const collectMatch = text.match(/^拾取隱藏收集品：(.+)$/);
  if (collectMatch) {
    const col = Object.values(COLLECTIBLES_META).find((c) => c.name === collectMatch[1]);
    if (col) {
      const locCol = getLocalizedCollectible(col.id, lang);
      return lang === 'en'
        ? `Collect Hidden Relic: ${locCol.name}`
        : `隠し証拠品を回収：${locCol.name}`;
    }
  }
  const archiveSlotMatch = text.match(/^(?:黃銅展台|檔案展台)\s*#(\d+)[（：](.+?)[）]?$/);
  if (archiveSlotMatch) {
    const idx = archiveSlotMatch[1];
    const col = Object.values(COLLECTIBLES_META).find((c) => c.name === archiveSlotMatch[2]);
    if (col) {
      const locCol = getLocalizedCollectible(col.id, lang);
      return lang === 'en'
        ? `Archive Pedestal #${idx}: ${locCol.name}`
        : `記録台座 #${idx}：${locCol.name}`;
    }
  }
  for (const col of Object.values(COLLECTIBLES_META)) {
    if (text === col.name) return getLocalizedCollectible(col.id, lang).name;
    if (text === col.description) return getLocalizedCollectible(col.id, lang).description;
    if (text === col.loreText) return getLocalizedCollectible(col.id, lang).loreText;
  }

  // 6. Direct match against all 47 rooms' portal connections (100% accurate targetRoom resolution)
  for (const room of Object.values(CAMPAIGN_ROOMS)) {
    for (const conn of room.connections) {
      if (conn.label === text) {
        const target = getLocalizedRoom(conn.targetRoom, lang);
        const isReturn = text.startsWith('返回');
        const isBranch = text.includes('支線') || text.includes('分支');
        const branchTag = isBranch ? (lang === 'en' ? ' (Branch)' : '（分岐）') : '';
        if (isReturn) {
          return lang === 'en'
            ? `Return to ${target.name}${branchTag}`
            : `${target.name}へ戻る${branchTag}`;
        }
        return lang === 'en'
          ? `Proceed to ${target.name}${branchTag}`
          : `${target.name}へ進む${branchTag}`;
      }
    }
  }

  // Fallback portal pattern for non-catalog dynamic door labels
  const portalMatch = text.match(
    /^(前往|返回|進入|沿.+?前往|穿過.+?前往|爬出.+?進入)([^（]+)(（(?:支線|支線／補給|分支房)）)?$/,
  );
  if (portalMatch) {
    const verb = portalMatch[1];
    const targetRaw = portalMatch[2].trim();
    const branchSuffix = portalMatch[3];
    const locTarget = resolveRoomNameByZh(targetRaw, lang);
    if (locTarget) {
      const branchTag = branchSuffix
        ? lang === 'en'
          ? ' (Branch)'
          : '（分岐）'
        : '';
      if (verb === '返回') {
        return lang === 'en'
          ? `Return to ${locTarget}${branchTag}`
          : `${locTarget}へ戻る${branchTag}`;
      }
      return lang === 'en'
        ? `Proceed to ${locTarget}${branchTag}`
        : `${locTarget}へ進む${branchTag}`;
    }
  }

  // 7. Campaign room stash / mechanism / clue / collectible exact matches
  for (const room of Object.values(CAMPAIGN_ROOMS)) {
    if (room.stash && text === room.stash.label) {
      const locRoom = getLocalizedRoom(room.id, lang);
      return lang === 'en'
        ? `${locRoom.shortName} Storage Container`
        : `${locRoom.shortName}の収納設備`;
    }
    if (room.stash && text === `仔細檢查${room.stash.label}，內部可能藏有本區關鍵道具。`) {
      const locRoom = getLocalizedRoom(room.id, lang);
      return lang === 'en'
        ? `Inspect the storage container in ${locRoom.name}; a key item may be hidden inside.`
        : `${locRoom.name}の収納設備を丹念に調べる。この区画の重要道具が隠されている可能性がある。`;
    }
    if (room.mechanism && text === room.mechanism.label) {
      const locRoom = getLocalizedRoom(room.id, lang);
      const kindEn: Record<string, string> = {
        valve: 'Valve Wheel',
        keypad: 'Security Keypad',
        breaker: 'Power Breaker',
        lever: 'Control Lever',
        pry_breach: 'Sealed Breach',
        hoist: 'Hoist Mechanism',
        archive_console: 'Archive Master Console',
      };
      const kindJa: Record<string, string> = {
        valve: 'バルブ手輪',
        keypad: '暗証キーパッド',
        breaker: '電源遮断器',
        lever: '操作レバー',
        pry_breach: '封鎖された突破口',
        hoist: '昇降機装置',
        archive_console: '中央アーカイブ制御台',
      };
      return lang === 'en'
        ? `${locRoom.shortName} ${kindEn[room.mechanism.kind] ?? 'Mechanism'}`
        : `${locRoom.shortName}の${kindJa[room.mechanism.kind] ?? '仕掛け'}`;
    }
  }

  // 8. V7 repeated prop inspect labels ("觀察：舊鐵桶 #1", "觀察：舊封存紙箱 #2", "觀察：舊木板箱 #3")
  const v7PropMatch = text.match(/^觀察：舊(鐵桶|封存紙箱|木板箱)\s*#(\d+)$/);
  if (v7PropMatch) {
    const kindMap: Record<string, { en: string; ja: string }> = {
      鐵桶: { en: 'Rusted Oil Drum', ja: '古いドラム缶' },
      封存紙箱: { en: 'Sealed Archive Box', ja: '封印ダンボール箱' },
      木板箱: { en: 'Slatted Wooden Crate', ja: '古い木箱' },
    };
    const k = kindMap[v7PropMatch[1]];
    return lang === 'en'
      ? `Inspect: ${k.en} #${v7PropMatch[2]}`
      : `観察：${k.ja} #${v7PropMatch[2]}`;
  }

  // 9. V7 clue / niche / prop prefixes ("檢視線索：...", "細看：...", "檢視：...")
  const prefixMatch = text.match(/^(檢視線索|檢視|細看)：(.+)$/);
  if (prefixMatch) {
    const inner = prefixMatch[2].trim();
    const mappedInner = DYNAMIC_TEXT_MAP[inner]?.[lang];
    if (mappedInner) {
      return lang === 'en' ? `Inspect: ${mappedInner}` : `調べる：${mappedInner}`;
    }
    return lang === 'en'
      ? prefixMatch[1] === '檢視線索'
        ? 'Inspect Clue Note'
        : 'Inspect Detail'
      : prefixMatch[1] === '檢視線索'
        ? '手掛かりメモを調べる'
        : '細部を調べる';
  }

  // 10. V7 enricher generic captions
  if (text.endsWith('——縫隙邊緣有反覆撬動留下的磨損痕跡。')) {
    return lang === 'en'
      ? 'The edges of this concealed seam bear wear marks from repeated prying.'
      : '隙間の縁には何度もこじ開けられた摩耗痕が残っている。';
  }
  const abandonMatch = text.match(/——當年倉促撤離後被原樣棄置在(.+?)牆邊。$/);
  if (abandonMatch) {
    const locRoomName = resolveRoomNameByZh(abandonMatch[1], lang) ?? abandonMatch[1];
    return lang === 'en'
      ? `Abandoned along the wall of ${locRoomName} during the sudden evacuation.`
      : `当時の慌ただしい撤収の際、${locRoomName}の壁際にそのまま遺棄された物品だ。`;
  }
  if (text.endsWith('，牆腳泛起潮氣霉斑與長期無人清掃的碎磚塵垢。')) {
    return lang === 'en'
      ? 'Damp mildew stains and years of unswept brick dust cling to the wall base.'
      : '壁際には湿気によるカビ斑と、長年清掃されていないレンガ屑や塵が溜まっている。';
  }

  return text;
}

/**
 * Returns a localized, concise HUD objective string for any of the 47 rooms.
 */
export function getLocalizedObjective(state: GameState, lang: LanguageCode): string {
  if (lang === 'zh-Hant') return getCurrentObjective(state);
  if (lang === 'zh-Hans') return toSimplifiedChinese(getCurrentObjective(state));

  const o = state.objects;
  const roomId = state.currentRoom;

  // Bespoke L1 objectives
  if (roomId === 'room_01_cell') {
    if (o.metal_sliver === 'inplace') {
      return lang === 'en'
        ? 'Search the cistern, pillow, and south wall carvings'
        : '水槽・枕下・南壁の刻痕を調べる';
    }
    if (o.hook === 'inplace') {
      return lang === 'en'
        ? 'Pry the bed board recess and retrieve the south-wall wire hook'
        : '寝台板をこじ開け、南壁の目地から小鉄鉤を取る';
    }
    if (o.cell_door === 'closed') {
      return lang === 'en'
        ? 'Open the meal slot and trip the outer latch with the wire hook'
        : '配食口を開き、小鉄鉤で外側の閂を払う';
    }
    return lang === 'en'
      ? 'Step through the open cell door into the corridor'
      : '開いた鉄扉を抜け廊下へ進む';
  }
  if (roomId === 'room_02_corridor') {
    if (o.half_key_2 === 'inplace') {
      return lang === 'en'
        ? 'Evade the patrol beam and lift the floor grate for the broken key handle'
        : '巡回光をかわし、側溝格子から折れた鍵の柄を探す';
    }
    if (o.board_padlock === 'locked') {
      return lang === 'en'
        ? 'Combine both key halves and unlock the key-board padlock'
        : '二片の鍵を接合し、鍵盤の南京錠を解錠する';
    }
    if (o.guard_key === 'inplace') {
      return lang === 'en'
        ? 'Take the Guard Room Key from the unlocked board'
        : '鍵盤から看守詰所の鍵を取る';
    }
    if (o.end_gate === 'closed') {
      return lang === 'en'
        ? 'Unlock the far corridor iron gate with the Guard Room Key'
        : '看守詰所の鍵で廊下奥の鉄扉を開ける';
    }
    return lang === 'en'
      ? 'Enter the Guard Duty Room beyond the iron gate'
      : '鉄扉の先にある看守詰所へ入る';
  }
  if (roomId === 'room_03_guard') {
    if (o.key_locker === 'locked') {
      return lang === 'en'
        ? 'Inspect the CCTV, filing drawer, and desk recess to crack the key locker'
        : '監視盤・書庫・隠し棚を調べ、鍵ロッカーの暗証を解く';
    }
    if (o.main_key === 'inplace' || o.master_key === 'inplace') {
      return lang === 'en'
        ? 'Collect the Main Gate Key and Master Key inside the locker'
        : '鍵ロッカー内の正門鍵とマスターキーを取る';
    }
    if (o.back_door === 'closed') {
      return lang === 'en'
        ? 'Use the Guard Keycard from the secret drawer on the back door'
        : '隠し棚のカードキーで裏口を開ける';
    }
    return lang === 'en'
      ? 'Pass through the back door to the Exercise Yard'
      : '裏口を抜け運動場へ出る';
  }
  if (roomId === 'room_04_yard') {
    if (o.toolbox === 'locked') {
      return lang === 'en'
        ? 'Evade the watchtower beam and pry open the shelter toolbox'
        : 'サーチライトをかわし、庇下の工具箱を開ける';
    }
    if (o.breaker === 'on') {
      return lang === 'en'
        ? 'Pull the high-voltage breaker lever on the wall to cut fence power'
        : '塀際の遮断器レバーを下げ高圧電源を切る';
    }
    if (o.fence === 'intact' && o.drain_grate === 'covered' && o.rope_hook_placed === 'none') {
      return lang === 'en'
        ? 'Cut the wire fence, shear the drain grille, or scale the wall with a grapple'
        : '鉄条網か排水格子を切断するか、鉤縄で塀を越える';
    }
    return lang === 'en'
      ? 'Slip through the breach into the Outer Gatehouse'
      : '突破口から正門衛兵所へ侵入する';
  }
  if (roomId === 'room_05_gate') {
    if (o.key_slots !== 'inserted' && o.keypad !== 'unlocked') {
      return lang === 'en'
        ? 'Insert both keys and unlock the brass keypad using the logbook'
        : '二重鍵を挿し、台帳に従い真鍮テンキーを解錠する';
    }
    if (o.key_slots !== 'inserted') {
      return lang === 'en'
        ? 'Insert the Main Gate Key and Master Key into the twin keyholes'
        : '機構壁の二重鍵穴へ正門鍵とマスターキーを挿す';
    }
    if (o.keypad !== 'unlocked') {
      return lang === 'en'
        ? 'Enter the 4-digit clearance code on the brass keypad'
        : '真鍮テンキーへ4桁の通行コードを入力する';
    }
    return lang === 'en'
      ? 'Gate open and barrier raised — pass through to escape the prison!'
      : '鉄柵と遮断桿が開放された——正門を抜け刑務所から脱出せよ！';
  }

  // Campaign rooms (L1 branch, L2-L6, HIDDEN)
  if (roomId === 'room_99_archive') {
    const placed = state.placedCollectibles.length;
    if (placed < 6) {
      return lang === 'en'
        ? `Place recovered relics onto the six brass pedestals (${placed}/6)`
        : `6つの真鍮台座へ証拠品を収める（${placed}/6）`;
    }
    return lang === 'en'
      ? 'All 6 relics aligned — activate the Central Archive Console for the True Ending'
      : '全6種の証拠品が揃った——中央の封印台を起動し真エンディングへ';
  }

  const spec = CAMPAIGN_ROOMS[roomId];
  const mechDone = state.campaignObjects[`${roomId}__mech`] === 'active';
  const stashDone = state.campaignObjects[`${roomId}__stash`] === 'open';

  if (spec.collectibleId && !state.collectibles.includes(spec.collectibleId) && (!spec.mechanism || mechDone)) {
    const relic = getLocalizedCollectible(spec.collectibleId, lang);
    return lang === 'en'
      ? `Recover the hidden relic: ${relic.name}`
      : `隠し証拠品「${relic.name}」を回収する`;
  }
  if (spec.stash && !stashDone) {
    const req = spec.stash.requiresItem;
    if (req && !state.campaignItems.includes(req)) {
      const reqItem = getLocalizedCampaignItem(req, lang);
      return lang === 'en'
        ? `Find "${reqItem.name}" to open the sealed container here`
        : `この部屋の収納を開くため「${reqItem.name}」を探す`;
    }
    const gives = spec.stash.givesItem ? getLocalizedCampaignItem(spec.stash.givesItem, lang).name : '';
    return lang === 'en'
      ? gives
        ? `Search the container here to retrieve ${gives}`
        : 'Search the hidden storage container in this room'
      : gives
        ? `収納を調べて「${gives}」を入手する`
        : '室内の隠し収納を調べる';
  }
  if (spec.mechanism && !mechDone) {
    const req = spec.mechanism.requiresItem;
    if (req && !state.campaignItems.includes(req)) {
      const reqItem = getLocalizedCampaignItem(req, lang);
      return lang === 'en'
        ? `Find "${reqItem.name}" to operate the room mechanism`
        : `仕掛け作動のため「${reqItem.name}」を入手する`;
    }
    if (spec.mechanism.kind === 'keypad') {
      return lang === 'en'
        ? 'Check clues in your notebook and unlock the room keypad'
        : '手記のヒントを確認し、室内の暗証錠を解錠する';
    }
    return lang === 'en'
      ? 'Activate the primary mechanism to open the exit route'
      : '主要な仕掛けを作動させ出口ルートを開く';
  }

  const nextConn =
    spec.connections.find((c) => !state.visitedRooms.includes(c.targetRoom)) || spec.connections[0];
  if (nextConn) {
    const nextRoom = getLocalizedRoom(nextConn.targetRoom, lang);
    return lang === 'en'
      ? `Proceed to ${nextRoom.name} or inspect remaining niches`
      : `「${nextRoom.name}」へ進むか、残りの隠し枠を探索する`;
  }
  return lang === 'en' ? 'Explore the area and inspect clues' : '周囲を探索し手掛かりを調べる';
}
