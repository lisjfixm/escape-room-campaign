import React, { useMemo } from 'react';
import { GameState, LevelId } from '../game/types';
import { LanguageCode } from '../game/i18n';
import { TimelineIcon } from './Icons';

interface CaseTimelineViewProps {
  state: GameState;
  language: LanguageCode;
  onJumpToChapter?: (levelId: LevelId) => void;
}

interface TimelineEventDef {
  id: string;
  date: string;
  time: string;
  levelId: LevelId;
  code: string;
  title: Record<LanguageCode, string>;
  summary: Record<LanguageCode, string>;
  redactedHint: Record<LanguageCode, string>;
  unlockCheck: (state: GameState) => boolean;
}

const TIMELINE_EVENTS: TimelineEventDef[] = [
  {
    id: 'ev_1984_01',
    date: '1984-09-14',
    time: '23:10',
    levelId: 'L1',
    code: 'CASE-01',
    title: {
      'zh-Hant': '監獄西翼停電與 7 號牢房封鎖',
      'zh-Hans': '监狱西翼停电与 7 号牢房封锁',
      en: 'West Wing Blackout & Cell 07 Lockdown',
      ja: '西棟停電と第7独房の封鎖',
    },
    summary: {
      'zh-Hant': '典獄長下令切斷備用配電盤，將「檔案室鑰匙」拆成兩截藏匿於西翼牢房與走廊排水柵。',
      'zh-Hans': '典狱长下令切断备用配电盘，将“档案室钥匙”拆成两截藏匿于西翼牢房与走廊排水栅。',
      en: 'The Warden severed backup breakers and split the Archive Key between Cell 07 and the corridor grate.',
      ja: '所長が予備配電盤を遮断し、資料室の鍵を二つに折って独房と廊下排水溝に隠した。',
    },
    redactedHint: {
      'zh-Hant': '進入第 1 章監獄並檢視牢房線索後解封此紀錄。',
      'zh-Hans': '进入第 1 章监狱并检视牢房线索后解封此记录。',
      en: 'Explore Chapter 1 Prison to unseal this record.',
      ja: '第1章「監獄」を探索すると記録が解除されます。',
    },
    unlockCheck: (s) =>
      s.visitedRooms.includes('room_01_cell') || s.discoveredClues.length > 0,
  },
  {
    id: 'ev_1984_02',
    date: '1984-09-15',
    time: '01:45',
    levelId: 'L2',
    code: 'CASE-02',
    title: {
      'zh-Hant': '地下排水總閥關閉與失蹤警衛',
      'zh-Hans': '地下排水总阀关闭与失踪警卫',
      en: 'Main Sewer Valve Shutoff & Missing Guard',
      ja: '下水主弁の閉鎖と警備員の失踪',
    },
    summary: {
      'zh-Hant': '夜班維修員在泵房記錄異常水壓，隨後帶著編號 1984 封蠟文件墜入涵洞暗道。',
      'zh-Hans': '夜班维修员在泵房记录异常水压，随后带着编号 1984 封蜡文件坠入涵洞暗道。',
      en: 'Night maintenance logged abnormal pump pressure before vanishing into the culvert with waxed dossier #1984.',
      ja: '夜勤整備士が異常水圧を記録した後、封蝋書類1984を持って暗渠へ消えた。',
    },
    redactedHint: {
      'zh-Hant': '抵達第 2 章下水道以解封此檔案。',
      'zh-Hans': '抵达第 2 章下水道以解封此档案。',
      en: 'Reach Chapter 2 Sewers to unseal this dossier.',
      ja: '第2章「下水道」に到達すると解除されます。',
    },
    unlockCheck: (s) =>
      s.clearedLevels.includes('L1') ||
      s.visitedRooms.some((r) => r.startsWith('room_1')),
  },
  {
    id: 'ev_1984_03',
    date: '1984-09-16',
    time: '06:20',
    levelId: 'L3',
    code: 'CASE-03',
    title: {
      'zh-Hant': '海霧鎮緊急疏散與藥房封條',
      'zh-Hans': '海雾镇紧急疏散与药房封条',
      en: 'Fog Town Emergency Evacuation & Pharmacy Seal',
      ja: '霧の町の緊急避難と薬局封鎖',
    },
    summary: {
      'zh-Hant': '鎮公所廣播要求全鎮於日出前撤離，郵政倉庫內留下一批未寄出的舉報信與煤氣街燈維修單。',
      'zh-Hans': '镇公所广播要求全镇于日出前撤离，邮政仓库内留下一批未寄出的举报信与煤气街灯维修单。',
      en: 'Town Hall ordered evacuation before dawn; unsent whistleblower letters remained locked inside Post Storage.',
      ja: '役場が夜明け前の避難を命じ、郵便倉庫に未発送の告発状が残された。',
    },
    redactedHint: {
      'zh-Hant': '解鎖第 3 章廢棄小鎮以解封此紀錄。',
      'zh-Hans': '解锁第 3 章废弃小镇以解封此记录。',
      en: 'Unlock Chapter 3 Abandoned Town to unseal.',
      ja: '第3章「廃れた町」を解放すると解除されます。',
    },
    unlockCheck: (s) =>
      s.clearedLevels.includes('L2') ||
      s.visitedRooms.some((r) => r.startsWith('room_2')),
  },
  {
    id: 'ev_1984_04',
    date: '1984-09-17',
    time: '14:05',
    levelId: 'L4',
    code: 'CASE-04',
    title: {
      'zh-Hant': '警署證物室覆寫與打字機筆錄',
      'zh-Hans': '警署证物室覆写与打字机笔录',
      en: 'Precinct Evidence Tampering & Typewriter Transcript',
      ja: '警察署証拠室の改ざんとタイプライター調書',
    },
    summary: {
      'zh-Hant': '一名署內書記官在值班室以機械打字機偷印複寫頁，揭露監獄與碼頭貨櫃的秘密資金流向。',
      'zh-Hans': '一名署内书记官在值班室以机械打字机偷印复写页，揭露监狱与码头货柜的秘密资金流向。',
      en: 'A precinct clerk secretly typed carbon copies exposing illicit transfers between the prison and the dock.',
      ja: '署の書記官がタイプライターで控えを作成し、監獄と埠頭の不正送金を記録した。',
    },
    redactedHint: {
      'zh-Hant': '解鎖第 4 章警署大樓以解封此紀錄。',
      'zh-Hans': '解锁第 4 章警署大楼以解封此记录。',
      en: 'Unlock Chapter 4 Precinct Building to unseal.',
      ja: '第4章「警察署ビル」を解放すると解除されます。',
    },
    unlockCheck: (s) =>
      s.clearedLevels.includes('L3') ||
      s.visitedRooms.some((r) => r.startsWith('room_3')),
  },
  {
    id: 'ev_1984_05',
    date: '1984-09-18',
    time: '22:40',
    levelId: 'L5',
    code: 'CASE-05',
    title: {
      'zh-Hant': '夜班貨運專列緊急制動',
      'zh-Hans': '夜班货运专列紧急制动',
      en: 'Night Freight Express Emergency Brake',
      ja: '夜間貨物列車の緊急停止',
    },
    summary: {
      'zh-Hant': '載有冷鏈封箱的 04 號貨運列車在編組場外突發鍋爐超壓，車廂內留有雙重電磁鎖與尾車發報紀錄。',
      'zh-Hans': '载有冷链封箱的 04 号货运列车在编组场外突发锅炉超压，车厢内留有双重电磁锁与尾车发报记录。',
      en: 'Freight Express #04 suffered boiler overpressure outside the railyard, stranding sealed cold-storage crates.',
      ja: '冷蔵封印貨物を積んだ04号貨物列車がボイラー過圧で緊急停止した。',
    },
    redactedHint: {
      'zh-Hant': '解鎖第 5 章貨運列車以解封此紀錄。',
      'zh-Hans': '解锁第 5 章货运列车以解封此记录。',
      en: 'Unlock Chapter 5 Freight Train to unseal.',
      ja: '第5章「貨物列車」を解放すると解除されます。',
    },
    unlockCheck: (s) =>
      s.clearedLevels.includes('L4') ||
      s.visitedRooms.some((r) => r.startsWith('room_4')),
  },
  {
    id: 'ev_1984_06',
    date: '1984-09-19',
    time: '04:15',
    levelId: 'L6',
    code: 'CASE-06',
    title: {
      'zh-Hant': '6 號深水碼頭末班貨輪離港',
      'zh-Hans': '6 号深水码头末班货轮离港',
      en: 'Dock 06 Final Freighter Departure',
      ja: '第6埠頭・最終貨物船の出航',
    },
    summary: {
      'zh-Hant': '港務閘門在濃霧中強行拉下，僅剩吊臂塔台與一號倉庫內殘留完整的船期對帳單。',
      'zh-Hans': '港务闸门在浓雾中强行拉下，仅剩吊臂塔台与一号仓库内残留完整的船期对账单。',
      en: 'Harbor gates slammed shut in dense fog, leaving the complete shipping ledger inside Warehouse 1.',
      ja: '濃霧の中で港湾ゲートが封鎖され、第一倉庫に完全な船荷台帳が残された。',
    },
    redactedHint: {
      'zh-Hant': '解鎖第 6 章碼頭倉庫以解封此紀錄。',
      'zh-Hans': '解锁第 6 章码头仓库以解封此记录。',
      en: 'Unlock Chapter 6 Dock Warehouse to unseal.',
      ja: '第6章「埠頭倉庫」を解放すると解除されます。',
    },
    unlockCheck: (s) =>
      s.clearedLevels.includes('L5') ||
      s.visitedRooms.some((r) => r.startsWith('room_5')),
  },
  {
    id: 'ev_1984_07',
    date: '1984-09-20',
    time: '00:00',
    levelId: 'HIDDEN',
    code: 'CASE-99',
    title: {
      'zh-Hant': '地下微縮膠片檔案庫永久封存',
      'zh-Hans': '地下微缩胶片档案库永久封存',
      en: 'Underground Microfilm Archive Sealed',
      ja: '地下マイクロフィルム資料室の永久封印',
    },
    summary: {
      'zh-Hant': '六枚高權限物證徽章被分散藏於各章節，唯獨集齊六件遺物方能開啟第 47 室並重播 1984 真相微縮片。',
      'zh-Hans': '六枚高权限物证徽章被分散藏于各章节，唯独集齐六件遗物方能开启第 47 室并重播 1984 真相微缩片。',
      en: 'Six high-clearance relics were scattered across chapters; uniting all six opens Room 47 and the 1984 microfilm.',
      ja: '六つの重要遺物が各章に分散され、全て集めることで第47室のマイクロフィルムが解放される。',
    },
    redactedHint: {
      'zh-Hant': '收集全部 6 件章節遺物或進入隱藏檔案室以解封。',
      'zh-Hans': '收集全部 6 件章节遗物或进入隐藏档案室以解封。',
      en: 'Collect all 6 chapter relics or enter the Hidden Archive to unseal.',
      ja: '全6種の遺物を集めるか隠し資料室に入ると解除されます。',
    },
    unlockCheck: (s) =>
      s.clearedLevels.includes('L6') ||
      s.collectibles.length >= 6 ||
      s.visitedRooms.includes('room_99_archive'),
  },
  {
    id: 'ev_1984_08',
    date: '1984-09-21',
    time: '08:00',
    levelId: 'HIDDEN',
    code: 'FINAL',
    title: {
      'zh-Hant': '真結局：1984 檔案全面解密',
      'zh-Hans': '真结局：1984 档案全面解密',
      en: 'True Ending: 1984 Dossier Declassified',
      ja: '真エンディング：1984年ファイル完全機密解除',
    },
    summary: {
      'zh-Hant': '全部 47 室的證據鏈已閉環，失蹤書記官的原始錄音與微縮膠片已成功送出港區。',
      'zh-Hans': '全部 47 室的证据链已闭环，失踪书记官的原始录音与微缩胶片已成功送出港区。',
      en: 'The evidence chain across all 47 rooms is complete; the clerk’s recordings and microfilm escaped the harbor.',
      ja: '全47室の証拠が繋がり、失踪した書記官の録音とマイクロフィルムが港外へ持ち出された。',
    },
    redactedHint: {
      'zh-Hant': '達成真結局後解封最終歷史結語。',
      'zh-Hans': '达成真结局后解封最终历史结语。',
      en: 'Achieve the True Ending to declassify the final epilogue.',
      ja: '真エンディングに到達すると最終記録が解除されます。',
    },
    unlockCheck: (s) => s.endingType === 'true',
  },
];

const UI_COPY: Record<
  LanguageCode,
  {
    heading: string;
    subtitle: string;
    reconstructed: string;
    sealed: string;
    jumpChapter: string;
    declassified: string;
  }
> = {
  'zh-Hant': {
    heading: '1984 案件時序檔案軸',
    subtitle: '隨章節推進自動解封的關鍵歷史節點與證據鏈紀錄',
    reconstructed: '時序還原度',
    sealed: '機密封存',
    jumpChapter: '查看章節',
    declassified: '已解密',
  },
  'zh-Hans': {
    heading: '1984 案件时序档案轴',
    subtitle: '随章节推进自动解封的关键历史节点与证据链记录',
    reconstructed: '时序还原度',
    sealed: '机密封存',
    jumpChapter: '查看章节',
    declassified: '已解密',
  },
  en: {
    heading: '1984 Case Chronology Timeline',
    subtitle: 'Key historical milestones automatically declassified as you advance',
    reconstructed: 'Reconstructed',
    sealed: 'CLASSIFIED',
    jumpChapter: 'Chapter',
    declassified: 'DECLASSIFIED',
  },
  ja: {
    heading: '1984年 事件時系列タイムライン',
    subtitle: '章の進行に合わせて機密解除される重要記録と証拠の連鎖',
    reconstructed: '時系列復元率',
    sealed: '機密封印',
    jumpChapter: '章へ移動',
    declassified: '機密解除済',
  },
};

export const CaseTimelineView: React.FC<CaseTimelineViewProps> = ({
  state,
  language,
  onJumpToChapter,
}) => {
  const copy = UI_COPY[language] || UI_COPY['zh-Hant'];

  const evaluated = useMemo(
    () =>
      TIMELINE_EVENTS.map((ev) => ({
        ...ev,
        unlocked: ev.unlockCheck(state),
      })),
    [state],
  );

  const unlockedCount = evaluated.filter((e) => e.unlocked).length;
  const pct = Math.round((unlockedCount / evaluated.length) * 100);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-amber-500/25 bg-[#121614]/85 px-4 py-3">
        <div className="flex items-center gap-2.5">
          <span className="flex h-8 w-8 items-center justify-center rounded-md border border-amber-500/35 bg-amber-950/40 text-amber-300">
            <TimelineIcon className="h-4 w-4" />
          </span>
          <div>
            <h3 className="text-sm font-semibold tracking-wide text-amber-100">{copy.heading}</h3>
            <p className="text-[11px] text-stone-400">{copy.subtitle}</p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <div className="text-right">
            <div className="text-[10px] uppercase tracking-widest text-stone-400">
              {copy.reconstructed}
            </div>
            <div className="font-mono text-sm font-semibold text-amber-300">
              {unlockedCount}/{evaluated.length} ({pct}%)
            </div>
          </div>
          <div className="h-2 w-24 overflow-hidden rounded-full bg-stone-800">
            <div
              className="h-full rounded-full bg-gradient-to-r from-amber-600 to-amber-300 transition-all duration-500"
              style={{ width: `${pct}%` }}
            />
          </div>
        </div>
      </div>

      <div className="relative pl-5 space-y-3">
        <div
          className="pointer-events-none absolute left-2 top-2 bottom-2 w-px bg-gradient-to-b from-amber-500/60 via-stone-700/60 to-stone-800/30"
          aria-hidden="true"
        />
        {evaluated.map((ev) => {
          const canJump =
            Boolean(onJumpToChapter) &&
            (ev.levelId === 'L1' || ev.unlocked);
          return (
            <div
              key={ev.id}
              className={`relative rounded-lg border px-3.5 py-3 transition-colors ${
                ev.unlocked
                  ? 'border-amber-500/30 bg-[#151a17]/90'
                  : 'border-stone-800/80 bg-[#0f1210]/70 opacity-75'
              }`}
            >
              <span
                className={`absolute -left-[15px] top-4 h-2.5 w-2.5 rounded-full border ${
                  ev.unlocked
                    ? 'border-amber-300 bg-amber-400 shadow-[0_0_8px_rgba(245,158,11,0.65)]'
                    : 'border-stone-600 bg-stone-900'
                }`}
                aria-hidden="true"
              />
              <div className="flex flex-wrap items-center justify-between gap-2 mb-1">
                <div className="flex items-center gap-2 font-mono text-[11px]">
                  <span className="rounded bg-stone-900/90 px-1.5 py-0.5 text-amber-300 border border-amber-500/25">
                    {ev.date} {ev.time}
                  </span>
                  <span className="text-stone-500">{ev.code}</span>
                  <span
                    className={`rounded px-1.5 py-0.5 text-[10px] tracking-wider ${
                      ev.unlocked
                        ? 'bg-emerald-950/60 text-emerald-300 border border-emerald-500/30'
                        : 'bg-stone-900 text-stone-500 border border-stone-700/60'
                    }`}
                  >
                    {ev.unlocked ? copy.declassified : copy.sealed}
                  </span>
                </div>
                {canJump && onJumpToChapter && (
                  <button
                    type="button"
                    onClick={() => onJumpToChapter(ev.levelId)}
                    className="rounded border border-amber-500/35 bg-amber-950/35 px-2 py-0.5 text-[11px] text-amber-200 hover:bg-amber-900/50 transition-colors"
                  >
                    {copy.jumpChapter} {ev.levelId}
                  </button>
                )}
              </div>
              <div className="text-xs font-semibold text-stone-100">
                {ev.unlocked ? ev.title[language] || ev.title['zh-Hant'] : '████████████████'}
              </div>
              <p className="mt-1 text-xs leading-relaxed text-stone-300/90">
                {ev.unlocked
                  ? ev.summary[language] || ev.summary['zh-Hant']
                  : ev.redactedHint[language] || ev.redactedHint['zh-Hant']}
              </p>
            </div>
          );
        })}
      </div>
    </div>
  );
};
