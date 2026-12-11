import React, { useMemo } from 'react';
import { CAMPAIGN_LEVELS, CAMPAIGN_ROOMS } from '../game/campaignData';
import { useI18n } from '../game/i18nContext';
import { getLocalizedLevel } from '../game/i18n';
import { GameState, LevelId, RoomId } from '../game/types';
import { CornerBrackets } from './UiOrnament';

interface DeductionBoardViewProps {
  gameState: GameState;
  onJumpToRoom: (roomId: RoomId) => void;
}

interface NodePos {
  levelId: LevelId;
  x: number;
  y: number;
  relicId?: string;
}

const BOARD_NODES: NodePos[] = [
  { levelId: 'L1', x: 115, y: 88, relicId: 'collectible_01' },
  { levelId: 'L2', x: 325, y: 66, relicId: 'collectible_02' },
  { levelId: 'L3', x: 545, y: 88, relicId: 'collectible_03' },
  { levelId: 'L4', x: 605, y: 245, relicId: 'collectible_04' },
  { levelId: 'L5', x: 465, y: 365, relicId: 'collectible_05' },
  { levelId: 'L6', x: 205, y: 365, relicId: 'collectible_06' },
  { levelId: 'HIDDEN', x: 345, y: 218 },
];

const CHAPTER_LINKS: Array<[LevelId, LevelId]> = [
  ['L1', 'L2'],
  ['L2', 'L3'],
  ['L3', 'L4'],
  ['L4', 'L5'],
  ['L5', 'L6'],
  ['L1', 'HIDDEN'],
  ['L2', 'HIDDEN'],
  ['L3', 'HIDDEN'],
  ['L4', 'HIDDEN'],
  ['L5', 'HIDDEN'],
  ['L6', 'HIDDEN'],
];

export const DeductionBoardView: React.FC<DeductionBoardViewProps> = ({
  gameState,
  onJumpToRoom,
}) => {
  const { lang } = useI18n();

  const copy = useMemo(() => {
    if (lang === 'en') {
      return {
        title: '1984 Case Deduction Corkboard',
        subtitle: 'Click any chapter dossier pin to jump directly to its entry room. Collect all 6 relics to illuminate the Sealed Archive hub.',
        relicFound: 'Relic Secured',
        relicMissing: 'Relic Pending',
        truthHub: '1984 SEALED TRUTH',
        truthUnlocked: 'Archive Seal Broken',
        truthLocked: 'Requires 6/6 Relics',
        roomsLabel: 'Rooms',
      };
    }
    if (lang === 'ja') {
      return {
        title: '1984 事件推演コルクボード',
        subtitle: '各章のピンをクリックすると入口部屋へ即移動できます。全6種の遺留証拠を集めると中央の真相アーカイブが点灯します。',
        relicFound: '証拠確保済',
        relicMissing: '未回収証拠',
        truthHub: '1984 封鎖真相',
        truthUnlocked: '檔案室封印解除',
        truthLocked: '証拠 6/6 で解放',
        roomsLabel: '探索室',
      };
    }
    if (lang === 'zh-Hans') {
      return {
        title: '1984 案件线索推演板',
        subtitle: '点击任一章节图钉即可快速前往该章起点；集齐六枚遗落证物后，中央「1984 封锁真相」核心连线将全数点亮。',
        relicFound: '证物已归档',
        relicMissing: '证物待发掘',
        truthHub: '1984 封锁真相',
        truthUnlocked: '档案室封印已解',
        truthLocked: '需集齐 6/6 证物',
        roomsLabel: '已探房间',
      };
    }
    return {
      title: '1984 案件線索推演板',
      subtitle: '點擊任一章節圖釘即可快速前往該章起點；集齊六枚遺落證物後，中央「1984 封鎖真相」核心連線將全數點亮。',
      relicFound: '證物已歸檔',
      relicMissing: '證物待發掘',
      truthHub: '1984 封鎖真相',
      truthUnlocked: '檔案室封印已解',
      truthLocked: '需集齊 6/6 證物',
      roomsLabel: '已探房間',
    };
  }, [lang]);

  const visitedSet = useMemo(() => new Set(gameState.visitedRooms), [gameState.visitedRooms]);
  const relicSet = useMemo(() => new Set(gameState.collectibles), [gameState.collectibles]);
  const currentLevel = CAMPAIGN_ROOMS[gameState.currentRoom]?.levelId ?? 'L1';
  const nodeMap = useMemo(() => new Map(BOARD_NODES.map((n) => [n.levelId, n])), []);

  const chapterStats = useMemo(() => {
    const map = new Map<LevelId, { visited: number; total: number; entryRoom: RoomId; relicFound: boolean }>();
    for (const lvl of CAMPAIGN_LEVELS) {
      const rooms = Object.values(CAMPAIGN_ROOMS).filter((r) => r.levelId === lvl.id);
      const visited = rooms.filter((r) => visitedSet.has(r.id)).length;
      const node = nodeMap.get(lvl.id);
      const relicFound = node?.relicId ? relicSet.has(node.relicId as never) : gameState.collectibles.length >= 6;
      map.set(lvl.id, {
        visited,
        total: rooms.length,
        entryRoom: lvl.startRoom,
        relicFound,
      });
    }
    return map;
  }, [visitedSet, relicSet, gameState.collectibles.length, nodeMap]);

  return (
    <div className="flex flex-col gap-3">
      <div className="relative bg-[#131715] border border-[#3a423d] px-4 py-3">
        <CornerBrackets size={8} color="#cfa358" inset={3} />
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <div className="text-sm font-display-serif font-semibold text-[#f4ecdb]">{copy.title}</div>
            <p className="text-[11px] text-[#a7a093] mt-0.5">{copy.subtitle}</p>
          </div>
          <div className="px-2.5 py-1 border border-[#4a4232] bg-[#1a1813] text-[11px] font-mono-tabular text-[#e8c479]">
            {gameState.collectibles.length}/6 {copy.relicFound}
          </div>
        </div>
      </div>

      {/* Archival SVG Corkboard Graph */}
      <div className="relative bg-[#101412] border border-[#323a35] overflow-hidden">
        <svg
          viewBox="0 0 700 440"
          className="w-full h-auto block select-none"
          role="img"
          aria-label={copy.title}
        >
          <defs>
            <pattern id="deduction-grid" width="28" height="28" patternUnits="userSpaceOnUse">
              <path d="M 28 0 L 0 0 0 28" fill="none" stroke="rgba(182,150,94,0.06)" strokeWidth="1" />
            </pattern>
            <radialGradient id="hub-glow" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="rgba(229,190,112,0.28)" />
              <stop offset="100%" stopColor="rgba(229,190,112,0)" />
            </radialGradient>
          </defs>

          <rect width="700" height="440" fill="#101412" />
          <rect width="700" height="440" fill="url(#deduction-grid)" />
          <circle cx="345" cy="218" r="105" fill="url(#hub-glow)" />

          {/* Connecting brass / forensic threads */}
          {CHAPTER_LINKS.map(([fromId, toId]) => {
            const a = nodeMap.get(fromId);
            const b = nodeMap.get(toId);
            if (!a || !b) return null;
            const isHubLink = toId === 'HIDDEN';
            const fromStat = chapterStats.get(fromId);
            const active = isHubLink
              ? Boolean(fromStat?.relicFound)
              : Boolean(fromStat && fromStat.visited > 0);
            const mx = (a.x + b.x) / 2;
            const my = (a.y + b.y) / 2 - (isHubLink ? 8 : 14);
            return (
              <path
                key={`${fromId}-${toId}`}
                d={`M ${a.x} ${a.y} Q ${mx} ${my} ${b.x} ${b.y}`}
                fill="none"
                stroke={active ? (isHubLink ? '#e5be70' : '#7cb892') : '#333b36'}
                strokeWidth={active ? (isHubLink ? 2 : 1.6) : 1.1}
                strokeDasharray={active ? undefined : '4 5'}
                opacity={active ? 0.88 : 0.55}
              />
            );
          })}

          {/* Interactive Chapter & Central Hub Nodes */}
          {BOARD_NODES.map((node) => {
            const stat = chapterStats.get(node.levelId);
            const loc = getLocalizedLevel(node.levelId, lang);
            const isCurrent = currentLevel === node.levelId;
            const isHub = node.levelId === 'HIDDEN';
            const visited = stat?.visited ?? 0;
            const total = stat?.total ?? 1;
            const pct = Math.round((visited / Math.max(1, total)) * 100);

            if (isHub) {
              const unlocked = gameState.collectibles.length >= 6;
              return (
                <g
                  key={node.levelId}
                  transform={`translate(${node.x}, ${node.y})`}
                  onClick={() => stat && onJumpToRoom(stat.entryRoom)}
                  className="cursor-pointer"
                >
                  <circle
                    r="52"
                    fill={unlocked ? '#241e14' : '#151a17'}
                    stroke={unlocked ? '#e5be70' : '#574e3c'}
                    strokeWidth={isCurrent ? 2.6 : 1.8}
                  />
                  <circle
                    r="44"
                    fill="none"
                    stroke={unlocked ? '#c49b52' : '#353c37'}
                    strokeDasharray="3 3"
                    strokeWidth="1"
                  />
                  <text
                    y="-12"
                    textAnchor="middle"
                    fill="#e8c479"
                    fontSize="10"
                    fontFamily="monospace"
                    letterSpacing="1"
                  >
                    {copy.truthHub}
                  </text>
                  <text
                    y="6"
                    textAnchor="middle"
                    fill={unlocked ? '#f8f1e0' : '#9c9689'}
                    fontSize="11"
                    fontWeight="600"
                  >
                    {unlocked ? copy.truthUnlocked : copy.truthLocked}
                  </text>
                  <text
                    y="24"
                    textAnchor="middle"
                    fill="#b8ad96"
                    fontSize="10"
                    fontFamily="monospace"
                  >
                    {gameState.collectibles.length} / 6
                  </text>
                </g>
              );
            }

            return (
              <g
                key={node.levelId}
                transform={`translate(${node.x}, ${node.y})`}
                onClick={() => stat && onJumpToRoom(stat.entryRoom)}
                className="cursor-pointer"
              >
                <rect
                  x="-74"
                  y="-34"
                  width="148"
                  height="68"
                  rx="2"
                  fill={isCurrent ? '#212924' : '#151a17'}
                  stroke={isCurrent ? '#e5be70' : stat?.relicFound ? '#7cb892' : '#3e4742'}
                  strokeWidth={isCurrent ? 2 : 1.2}
                />
                {/* Top brass tack pin */}
                <circle cx="0" cy="-34" r="5" fill={stat?.relicFound ? '#e5be70' : '#7b7466'} stroke="#111" strokeWidth="1.2" />
                <text x="-62" y="-12" fill="#e2ba6d" fontSize="10" fontFamily="monospace" fontWeight="600">
                  {node.levelId}
                </text>
                <text x="62" y="-12" textAnchor="end" fill={stat?.relicFound ? '#88d4a4' : '#857f73'} fontSize="9.5">
                  {stat?.relicFound ? copy.relicFound : copy.relicMissing}
                </text>
                <text x="-62" y="7" fill="#f2ead9" fontSize="11.5" fontWeight="600">
                  {loc.shortName.slice(0, 14)}
                </text>
                <text x="-62" y="23" fill="#9ea39b" fontSize="9.5" fontFamily="monospace">
                  {copy.roomsLabel} {visited}/{total} ({pct}%)
                </text>
              </g>
            );
          })}
        </svg>
      </div>
    </div>
  );
};
