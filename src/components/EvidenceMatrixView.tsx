import React, { useMemo, useState } from 'react';
import { GameState, LevelId } from '../game/types';
import { LanguageCode } from '../game/i18n';
import { SuspectMatrixIcon } from './Icons';

interface EvidenceMatrixViewProps {
  state: GameState;
  language: LanguageCode;
  onJumpToChapter?: (levelId: LevelId) => void;
}

interface SuspectProfileDef {
  id: string;
  code: string;
  levelId: LevelId;
  name: Record<LanguageCode, string>;
  role: Record<LanguageCode, string>;
  dossier: Record<LanguageCode, string>;
  redactedNote: Record<LanguageCode, string>;
  verifyCheck: (state: GameState) => boolean;
}

const SUSPECT_PROFILES: SuspectProfileDef[] = [
  {
    id: 'sus_vance',
    code: 'SUBJ-01',
    levelId: 'L1',
    name: {
      'zh-Hant': '典獄長 范斯 (Warden Vance)',
      'zh-Hans': '典狱长 范斯 (Warden Vance)',
      en: 'Warden Arthur Vance',
      ja: '所長 アーサー・ヴァンス',
    },
    role: {
      'zh-Hant': '西翼監獄最高負責人 · 停電指令簽署者',
      'zh-Hans': '西翼监狱最高负责人 · 停电指令签署者',
      en: 'West Wing Prison Warden · Blackout Order Signatory',
      ja: '西棟監獄所長・停電命令の署名者',
    },
    dossier: {
      'zh-Hant': '1984 年 9 月 14 日深夜親自下令切斷監獄配電箱並拆分檔案室鑰匙，與港務貨櫃清關單存在直接簽名重疊。',
      'zh-Hans': '1984 年 9 月 14 日深夜亲自下令切断监狱配电箱并拆分档案室钥匙，与港务货柜清关单存在直接签名重叠。',
      en: 'Ordered the Sept 14 breaker shutoff and split the Archive Key; his signature overlaps directly with Harbor Container manifests.',
      ja: '1984年9月14日深夜に配電盤遮断と鍵の分割を命令。港湾コンテナ通関書類に同一の署名が確認されている。',
    },
    redactedNote: {
      'zh-Hant': '探索 L1 監獄並收集至少 1 條線索以解封此檔案。',
      'zh-Hans': '探索 L1 监狱并收集至少 1 条线索以解封此档案。',
      en: 'Explore L1 Prison to declassify this dossier.',
      ja: 'L1 監獄を探索すると調書が解除されます。',
    },
    verifyCheck: (s) => s.visitedRooms.includes('room_01_cell') || s.discoveredClues.length > 0,
  },
  {
    id: 'sus_cho',
    code: 'SUBJ-02',
    levelId: 'L2',
    name: {
      'zh-Hant': '夜班維修技師 曹明 (Tech R. Cho)',
      'zh-Hans': '夜班维修技师 曹明 (Tech R. Cho)',
      en: 'Maintenance Tech R. Cho',
      ja: '夜勤整備技師 R・チョウ',
    },
    role: {
      'zh-Hant': '地下排水網工程師 · 失蹤目擊者',
      'zh-Hans': '地下排水网工程师 · 失踪目击者',
      en: 'Sewer Sluice Engineer · Missing Key Witness',
      ja: '下水排水網技師・失踪した重要目撃者',
    },
    dossier: {
      'zh-Hant': '在泵房記錄到異常水壓與非法暗渠排污後失蹤，曾將封蠟編號 1984 的防水備份袋藏於涵洞維修廊道。',
      'zh-Hans': '在泵房记录到异常水压与非法暗渠排污后失踪，曾将封蜡编号 1984 的防水备份袋藏于涵洞维修廊道。',
      en: 'Vanished after logging illicit culvert transfers at the pump house; hid waxed backup pouch #1984 inside the service passage.',
      ja: 'ポンプ室で不正送水を記録した直後に失踪。暗渠の整備通路に封蝋バッグ1984を隠していた。',
    },
    redactedNote: {
      'zh-Hant': '通關 L1 或進入 L2 下水道後解封此人物檔案。',
      'zh-Hans': '通关 L1 或进入 L2 下水道后解封此人物档案。',
      en: 'Clear L1 or enter L2 Sewers to verify this profile.',
      ja: 'L1クリアまたはL2下水道到達で解除されます。',
    },
    verifyCheck: (s) => s.clearedLevels.includes('L1') || s.visitedRooms.some((r) => r.startsWith('room_1')),
  },
  {
    id: 'sus_lin',
    code: 'SUBJ-03',
    levelId: 'L4',
    name: {
      'zh-Hant': '署內書記官 林默 (Clerk M. Lin)',
      'zh-Hans': '署内书记官 林默 (Clerk M. Lin)',
      en: 'Precinct Clerk M. Lin',
      ja: '警察署書記官 M・リン',
    },
    role: {
      'zh-Hant': '警署檔案書記官 · 內部吹哨人',
      'zh-Hans': '警署档案书记官 · 内部吹哨人',
      en: 'Precinct Archivist · Internal Whistleblower',
      ja: '警察署資料書記官・内部告発者',
    },
    dossier: {
      'zh-Hant': '冒險在值班室以機械打字機與測謊紙帶備份全案資金流，將六枚遺物分別交付給海霧鎮與列車上的秘密接應點。',
      'zh-Hans': '冒险在值班室以机械打字机与测谎纸带备份全案资金流，将六枚遗物分别交付给海雾镇与列车上的秘密接应点。',
      en: 'Secretly duplicated financial ledgers via precinct typewriter and polygraph charts, dispersing six clearance relics across the route.',
      ja: 'タイプライターとポリグラフ記録紙で不正資金を複写し、6つの証拠遺物を各地の連絡拠点へ分散保管した。',
    },
    redactedNote: {
      'zh-Hant': '進入 L3 小鎮或 L4 警署後解封此人物檔案。',
      'zh-Hans': '进入 L3 小镇或 L4 警署后解封此人物档案。',
      en: 'Reach L3 Town or L4 Precinct to declassify.',
      ja: 'L3またはL4に到達すると解除されます。',
    },
    verifyCheck: (s) =>
      s.clearedLevels.includes('L2') ||
      s.visitedRooms.some((r) => r.startsWith('room_2') || r.startsWith('room_3')),
  },
  {
    id: 'sus_sato',
    code: 'SUBJ-04',
    levelId: 'L6',
    name: {
      'zh-Hant': '港務總管 佐藤健 (Master K. Sato)',
      'zh-Hans': '港务总管 佐藤健 (Master K. Sato)',
      en: 'Harbor Master K. Sato',
      ja: '港湾総括 佐藤健',
    },
    role: {
      'zh-Hant': '6 號深水碼頭調度長 · 末班船主事',
      'zh-Hans': '6 号深水码头调度长 · 末班船主事',
      en: 'Dock 06 Operations Chief · Final Freighter Dispatcher',
      ja: '第6埠頭管制長・最終貨物船の責任者',
    },
    dossier: {
      'zh-Hant': '操縱 04 號夜班貨運專列與 6 號深水碼頭雷達管制，於濃霧夜強行封鎖港務閘門以掩護未申報貨櫃出港。',
      'zh-Hans': '操纵 04 号夜班货运专列与 6 号深水码头雷达管制，于浓雾夜强行封锁港务闸门以掩护未申报货柜出港。',
      en: 'Coordinated Freight Express #04 and Dock 06 radar sweeps to seal the harbor gates during the midnight fog departure.',
      ja: '夜間貨物列車04号と第6埠頭レーダー管制を掌握し、濃霧の夜にゲートを封鎖して未申告貨物を出航させた。',
    },
    redactedNote: {
      'zh-Hant': '推進至 L5 貨運列車或 L6 碼頭倉庫後解封。',
      'zh-Hans': '推进至 L5 货运列车或 L6 码头仓库后解封。',
      en: 'Advance to L5 Freight Train or L6 Dock to declassify.',
      ja: 'L5貨物列車またはL6埠頭倉庫に到達すると解除されます。',
    },
    verifyCheck: (s) =>
      s.clearedLevels.includes('L4') ||
      s.visitedRooms.some((r) => r.startsWith('room_4') || r.startsWith('room_5')),
  },
  {
    id: 'sus_hale',
    code: 'SUBJ-99',
    levelId: 'HIDDEN',
    name: {
      'zh-Hant': '特別監察官 黑爾 (Inspector Hale)',
      'zh-Hans': '特别监察官 黑尔 (Inspector Hale)',
      en: 'Special Inspector E. Hale',
      ja: '特別監察官 E・ヘイル',
    },
    role: {
      'zh-Hant': '地下微縮檔案庫封存官 · 真結局見證者',
      'zh-Hans': '地下微缩档案库封存官 · 真结局见证者',
      en: 'Archive Vault Custodian · True Ending Arbiter',
      ja: '地下資料室封印官・真実の裁定者',
    },
    dossier: {
      'zh-Hant': '負責第 47 室微縮膠片庫的最終核驗，唯有集齊六枚遺物並完成時序對證，方能解除 1984 封鎖令。',
      'zh-Hans': '负责第 47 室微缩胶片库的最终核验，唯有集齐六枚遗物并完成时序对证，方能解除 1984 封锁令。',
      en: 'Custodian of Room 47’s microfilm vault; only uniting all six relics overturns the 1984 blackout decree.',
      ja: '第47室マイクロフィルム保管庫の最終管理者。6つの遺物を揃えることで1984年の封鎖令が覆される。',
    },
    redactedNote: {
      'zh-Hant': '集齊全部 6 件遺物或進入隱藏檔案室以解封最終人物檔。',
      'zh-Hans': '集齐全部 6 件遗物或进入隐藏档案室以解封最终人物档。',
      en: 'Collect all 6 relics or enter Hidden Archive to declassify.',
      ja: '全6種の遺物を集めるか隠し資料室到達で解除されます。',
    },
    verifyCheck: (s) =>
      s.collectibles.length >= 6 ||
      s.visitedRooms.includes('room_99_archive') ||
      s.endingType === 'true',
  },
];

export const EvidenceMatrixView: React.FC<EvidenceMatrixViewProps> = ({
  state,
  language,
  onJumpToChapter,
}) => {
  const [filter, setFilter] = useState<'all' | 'verified' | 'classified'>('all');

  const evaluated = useMemo(
    () => SUSPECT_PROFILES.map((p) => ({ ...p, verified: p.verifyCheck(state) })),
    [state],
  );

  const verifiedCount = evaluated.filter((e) => e.verified).length;
  const pct = Math.round((verifiedCount / evaluated.length) * 100);
  const visible = evaluated.filter((e) =>
    filter === 'all' ? true : filter === 'verified' ? e.verified : !e.verified,
  );

  const copy = useMemo(() => {
    if (language === 'en') {
      return {
        heading: '1984 Suspect & Evidence Matrix',
        subtitle: 'Cross-reference the five key figures behind the West Wing Blackout',
        verifiedRate: 'Profiles Verified',
        all: 'All (5)',
        verified: 'Verified',
        classified: 'Classified',
        jump: 'Inspect Chapter',
      };
    }
    if (language === 'ja') {
      return {
        heading: '1984年 重要人物・証拠マトリクス',
        subtitle: '西棟停電事件に関わる5名の関係者と証拠鎖を照合',
        verifiedRate: '照合完了率',
        all: '全て (5)',
        verified: '照合済',
        classified: '機密中',
        jump: '章へ移動',
      };
    }
    if (language === 'zh-Hans') {
      return {
        heading: '1984 关键人物与证据矩阵',
        subtitle: '交叉比对西翼停电案五名核心关系人、职权与章节证据链',
        verifiedRate: '档案核验率',
        all: '全部 (5)',
        verified: '已核验',
        classified: '机密封存',
        jump: '查看章节',
      };
    }
    return {
      heading: '1984 關鍵人物與證據矩陣',
      subtitle: '交叉比對西翼停電案五名核心關係人、職權與章節證據鏈',
      verifiedRate: '檔案核驗率',
      all: '全部 (5)',
      verified: '已核驗',
      classified: '機密封存',
      jump: '查看章節',
    };
  }, [language]);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-amber-500/25 bg-[#121614]/85 px-4 py-3">
        <div className="flex items-center gap-2.5">
          <span className="flex h-8 w-8 items-center justify-center rounded-md border border-amber-500/35 bg-amber-950/40 text-amber-300">
            <SuspectMatrixIcon className="h-4 w-4" />
          </span>
          <div>
            <h3 className="text-sm font-semibold tracking-wide text-amber-100">{copy.heading}</h3>
            <p className="text-[11px] text-stone-400">{copy.subtitle}</p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <div className="text-right">
            <div className="text-[10px] uppercase tracking-widest text-stone-400">
              {copy.verifiedRate}
            </div>
            <div className="font-mono text-sm font-semibold text-amber-300">
              {verifiedCount}/{evaluated.length} ({pct}%)
            </div>
          </div>
          <div className="h-2 w-24 overflow-hidden rounded-full bg-stone-800">
            <div
              className="h-full rounded-full bg-gradient-to-r from-amber-600 to-emerald-400 transition-all duration-500"
              style={{ width: `${pct}%` }}
            />
          </div>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-1.5">
        {(
          [
            ['all', copy.all],
            ['verified', copy.verified],
            ['classified', copy.classified],
          ] as const
        ).map(([key, label]) => (
          <button
            key={key}
            type="button"
            onClick={() => setFilter(key)}
            className={`px-2.5 py-1 text-[11px] border cursor-pointer transition-colors ${
              filter === key
                ? 'archival-btn-brass text-[#faf1dc]'
                : 'bg-[#121614] border-[#2c332f] text-[#9c978a] hover:text-[#e6dfd0]'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {visible.map((p) => (
          <div
            key={p.id}
            data-testid={`matrix-card-${p.id}`}
            className={`rounded-lg border p-3.5 flex flex-col justify-between gap-2.5 ${
              p.verified
                ? 'border-amber-500/35 bg-[#151a17]/92'
                : 'border-stone-800/80 bg-[#0f1210]/75 opacity-80'
            }`}
          >
            <div>
              <div className="flex items-center justify-between gap-2 mb-1.5 font-mono text-[10px]">
                <span className="px-1.5 py-0.5 rounded bg-stone-900 border border-amber-500/25 text-amber-300">
                  {p.code} · {p.levelId}
                </span>
                <span
                  className={`px-1.5 py-0.5 rounded border ${
                    p.verified
                      ? 'bg-emerald-950/60 border-emerald-500/30 text-emerald-300'
                      : 'bg-stone-900 border-stone-700 text-stone-500'
                  }`}
                >
                  {p.verified ? copy.verified : copy.classified}
                </span>
              </div>
              <div className="text-sm font-semibold text-stone-100">
                {p.verified ? p.name[language] || p.name['zh-Hant'] : '████████████'}
              </div>
              <div className="text-[11px] text-amber-200/80 mt-0.5">
                {p.verified ? p.role[language] || p.role['zh-Hant'] : 'CLASSIFIED PERSONNEL'}
              </div>
              <p className="mt-2 text-xs leading-relaxed text-stone-300/90">
                {p.verified
                  ? p.dossier[language] || p.dossier['zh-Hant']
                  : p.redactedNote[language] || p.redactedNote['zh-Hant']}
              </p>
            </div>
            {p.verified && onJumpToChapter && (
              <div className="pt-2 border-t border-stone-800/80 flex justify-end">
                <button
                  type="button"
                  onClick={() => onJumpToChapter(p.levelId)}
                  className="rounded border border-amber-500/35 bg-amber-950/35 px-2.5 py-1 text-[11px] text-amber-200 hover:bg-amber-900/50 cursor-pointer transition-colors"
                >
                  {copy.jump} {p.levelId}
                </button>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};
