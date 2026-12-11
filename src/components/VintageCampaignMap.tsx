import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  CAMPAIGN_LEVELS,
  CAMPAIGN_ROOMS,
} from '../game/campaignData';
import { GameState, LevelId, RoomId } from '../game/types';
import type { LanguageCode } from '../game/i18n';
import { useI18n } from '../game/i18nContext';
import {
  CHAPTER_CARTOUCHES,
  MAP_HEIGHT,
  MAP_WIDTH,
  PARCHMENT_OUTLINE_D,
  VINTAGE_MAP_EDGES,
  VINTAGE_MAP_NODE_BY_ID,
  VINTAGE_MAP_NODES,
  getChapterProgress,
} from '../game/vintageMapLayout';
import { MinusGlyphIcon, PlusGlyphIcon } from './Icons';
import { CornerBrackets } from './UiOrnament';

interface VintageCampaignMapProps {
  state: GameState;
  onJumpRoom: (roomId: RoomId) => void;
}

interface ViewBoxRect {
  x: number;
  y: number;
  w: number;
  h: number;
}

const FULL_VIEWBOX: ViewBoxRect = { x: 0, y: 0, w: MAP_WIDTH, h: MAP_HEIGHT };

const CHAPTER_NUMERALS: Record<LanguageCode, Record<LevelId, string>> = {
  'zh-Hant': { L1: '壹', L2: '貳', L3: '參', L4: '肆', L5: '伍', L6: '陸', HIDDEN: '秘' },
  'zh-Hans': { L1: '壹', L2: '贰', L3: '参', L4: '肆', L5: '伍', L6: '陆', HIDDEN: '秘' },
  en: { L1: 'I', L2: 'II', L3: 'III', L4: 'IV', L5: 'V', L6: 'VI', HIDDEN: 'VII' },
  ja: { L1: '壱', L2: '弐', L3: '参', L4: '肆', L5: '伍', L6: '陸', HIDDEN: '秘' },
};

function clampViewBox(vb: ViewBoxRect): ViewBoxRect {
  const minW = 360;
  const maxW = MAP_WIDTH;
  const w = Math.max(minW, Math.min(maxW, vb.w));
  const h = (w / MAP_WIDTH) * MAP_HEIGHT;
  const maxX = Math.max(0, MAP_WIDTH - w);
  const maxY = Math.max(0, MAP_HEIGHT - h);
  return {
    x: Math.max(0, Math.min(maxX, vb.x)),
    y: Math.max(0, Math.min(maxY, vb.y)),
    w,
    h,
  };
}

export const VintageCampaignMap: React.FC<VintageCampaignMapProps> = ({
  state,
  onJumpRoom,
}) => {
  const { lang, t, levelText, roomText, collectibleText } = useI18n();
  const isEn = lang === 'en';
  const [viewBox, setViewBox] = useState<ViewBoxRect>(FULL_VIEWBOX);
  const [focusedChapter, setFocusedChapter] = useState<LevelId | 'ALL'>('ALL');
  const [selectedRoom, setSelectedRoom] = useState<RoomId>(state.currentRoom);
  const [hoveredRoom, setHoveredRoom] = useState<RoomId | null>(null);
  const [focusedRoom, setFocusedRoom] = useState<RoomId | null>(null);
  const [focusedCartouche, setFocusedCartouche] = useState<LevelId | null>(null);
  const [isDragging, setIsDragging] = useState(false);

  const svgRef = useRef<SVGSVGElement | null>(null);
  const dragRef = useRef<{
    active: boolean;
    moved: boolean;
    startClientX: number;
    startClientY: number;
    startVB: ViewBoxRect;
  }>({
    active: false,
    moved: false,
    startClientX: 0,
    startClientY: 0,
    startVB: FULL_VIEWBOX,
  });

  const activePreviewRoom: RoomId = hoveredRoom ?? focusedRoom ?? selectedRoom;
  const previewSpec = CAMPAIGN_ROOMS[activePreviewRoom];
  const previewLevelLoc = levelText(previewSpec.levelId);
  const previewRoomLoc = roomText(activePreviewRoom);
  const previewRelicLoc = previewSpec.collectibleId
    ? collectibleText(previewSpec.collectibleId)
    : null;
  const previewRelicFound = previewSpec.collectibleId
    ? state.collectibles.includes(previewSpec.collectibleId)
    : false;

  const connectedEdgeIds = useMemo(() => {
    const ids = new Set<string>();
    for (const e of VINTAGE_MAP_EDGES) {
      if (e.from === activePreviewRoom || e.to === activePreviewRoom) {
        ids.add(e.id);
      }
    }
    return ids;
  }, [activePreviewRoom]);

  const handleFocusChapter = useCallback((lvl: LevelId | 'ALL') => {
    setFocusedChapter(lvl);
    if (lvl === 'ALL') {
      setViewBox(FULL_VIEWBOX);
      return;
    }
    const cartouche = CHAPTER_CARTOUCHES.find((c) => c.levelId === lvl);
    if (cartouche) {
      // Preserve aspect ratio cleanly while centering the chapter viewBox
      const aspect = MAP_WIDTH / MAP_HEIGHT;
      let w = cartouche.viewBox.w;
      let h = cartouche.viewBox.h;
      if (w / h < aspect) {
        w = h * aspect;
      } else {
        h = w / aspect;
      }
      const cx = cartouche.viewBox.x + cartouche.viewBox.w / 2;
      const cy = cartouche.viewBox.y + cartouche.viewBox.h / 2;
      setViewBox(clampViewBox({ x: cx - w / 2, y: cy - h / 2, w, h }));
    }
    const lvlMeta = CAMPAIGN_LEVELS.find((l) => l.id === lvl);
    if (lvlMeta) {
      setSelectedRoom(lvlMeta.startRoom);
    }
  }, []);

  const handleZoom = useCallback((factor: number) => {
    setFocusedChapter('ALL');
    setViewBox((prev) => {
      const nextW = prev.w * factor;
      const nextH = (nextW / MAP_WIDTH) * MAP_HEIGHT;
      const cx = prev.x + prev.w / 2;
      const cy = prev.y + prev.h / 2;
      return clampViewBox({ x: cx - nextW / 2, y: cy - nextH / 2, w: nextW, h: nextH });
    });
  }, []);

  const handleWheel = useCallback((e: WheelEvent) => {
    e.preventDefault();
    const factor = e.deltaY > 0 ? 1.14 : 0.88;
    const svg = svgRef.current;
    if (!svg) return;
    const rect = svg.getBoundingClientRect();
    const rx = (e.clientX - rect.left) / rect.width;
    const ry = (e.clientY - rect.top) / rect.height;

    setFocusedChapter('ALL');
    setViewBox((prev) => {
      const targetX = prev.x + rx * prev.w;
      const targetY = prev.y + ry * prev.h;
      const clampedW = Math.max(360, Math.min(MAP_WIDTH, prev.w * factor));
      const clampedH = (clampedW / MAP_WIDTH) * MAP_HEIGHT;
      return clampViewBox({
        x: targetX - rx * clampedW,
        y: targetY - ry * clampedH,
        w: clampedW,
        h: clampedH,
      });
    });
  }, []);

  // Native non-passive wheel listener so preventDefault works (React attaches
  // onWheel as passive at the root); keeps the modal from scrolling while zooming the map.
  useEffect(() => {
    const svg = svgRef.current;
    if (!svg) return;
    svg.addEventListener('wheel', handleWheel, { passive: false });
    return () => svg.removeEventListener('wheel', handleWheel);
  }, [handleWheel]);

  const handlePointerDown = useCallback(
    (e: React.PointerEvent<SVGSVGElement>) => {
      // Allow clicking interactive room nodes without initiating pan immediately
      const target = e.target as Element;
      if (target instanceof Element && target.closest('[data-map-node="true"]')) return;
      dragRef.current = {
        active: true,
        moved: false,
        startClientX: e.clientX,
        startClientY: e.clientY,
        startVB: viewBox,
      };
      setIsDragging(true);
      e.currentTarget.setPointerCapture(e.pointerId);
    },
    [viewBox],
  );

  const handlePointerMove = useCallback((e: React.PointerEvent<SVGSVGElement>) => {
    if (!dragRef.current.active || !svgRef.current) return;
    const rect = svgRef.current.getBoundingClientRect();
    const dxPx = e.clientX - dragRef.current.startClientX;
    const dyPx = e.clientY - dragRef.current.startClientY;
    if (Math.hypot(dxPx, dyPx) > 3) {
      dragRef.current.moved = true;
    }
    const { startVB } = dragRef.current;
    const dxUnits = (dxPx / rect.width) * startVB.w;
    const dyUnits = (dyPx / rect.height) * startVB.h;
    setViewBox(
      clampViewBox({
        x: startVB.x - dxUnits,
        y: startVB.y - dyUnits,
        w: startVB.w,
        h: startVB.h,
      }),
    );
  }, []);

  const handlePointerUp = useCallback((e: React.PointerEvent<SVGSVGElement>) => {
    if (dragRef.current.active) {
      dragRef.current.active = false;
      setIsDragging(false);
      if (e.currentTarget.hasPointerCapture(e.pointerId)) {
        e.currentTarget.releasePointerCapture(e.pointerId);
      }
    }
  }, []);

  const handleNodeClick = useCallback(
    (roomId: RoomId) => {
      if (selectedRoom === roomId) {
        onJumpRoom(roomId);
      } else {
        setSelectedRoom(roomId);
      }
    },
    [selectedRoom, onJumpRoom],
  );

  const zoomPercent = Math.round((MAP_WIDTH / viewBox.w) * 100);

  return (
    <div className="flex flex-col gap-3">
      {/* Top Cartographer Controls: Chapter Focus Segmented Bar + Zoom Controls */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div
          className="flex items-center gap-1 overflow-x-auto no-scrollbar archival-well p-1"
          role="toolbar"
          aria-label={t('map.toolbarAria')}
        >
          <button
            type="button"
            aria-pressed={focusedChapter === 'ALL'}
            onClick={() => handleFocusChapter('ALL')}
            className={`px-2.5 py-1.5 min-h-[44px] sm:min-h-[34px] text-xs border transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
              focusedChapter === 'ALL'
                ? 'archival-btn-brass text-[#faf1de] font-medium'
                : 'border-transparent text-[#b4afa2] hover:bg-[#222825] hover:text-[#e8e2d4]'
            }`}
          >
            {t('map.overviewBtn')}
          </button>
          {CHAPTER_CARTOUCHES.map((ch) => {
            const active = focusedChapter === ch.levelId;
            const chLoc = levelText(ch.levelId);
            return (
              <button
                key={ch.levelId}
                type="button"
                aria-pressed={active}
                onClick={() => handleFocusChapter(ch.levelId)}
                className={`px-2.5 py-1.5 min-h-[44px] sm:min-h-[34px] text-xs border transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  active
                    ? 'archival-btn-brass text-[#faf1de] font-medium'
                    : 'border-transparent text-[#b4afa2] hover:bg-[#222825] hover:text-[#e8e2d4]'
                }`}
              >
                {CHAPTER_NUMERALS[lang][ch.levelId]} · {chLoc.cartoucheTitle}
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <span className="font-mono-tabular text-[11px] text-[#c4b89c] bg-[#101412] border border-[#3a3c35] px-2 py-1 mr-0.5">
            {zoomPercent}%
          </span>
          <div className="inline-flex items-center archival-plate divide-x divide-[#323834]">
            <button
              type="button"
              aria-label={t('map.zoomInAria')}
              title={t('map.zoomInAria')}
              onClick={() => handleZoom(0.78)}
              className="min-w-[44px] min-h-[44px] sm:min-w-0 sm:min-h-0 sm:w-8 sm:h-8 flex items-center justify-center hover:bg-[#282e2a] text-[#e5decb] cursor-pointer transition-colors focus-visible:outline-2 focus-visible:outline-[#d9b26f] focus-visible:outline-offset-2"
            >
              <PlusGlyphIcon className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              aria-label={t('map.zoomOutAria')}
              title={t('map.zoomOutAria')}
              onClick={() => handleZoom(1.28)}
              className="min-w-[44px] min-h-[44px] sm:min-w-0 sm:min-h-0 sm:w-8 sm:h-8 flex items-center justify-center hover:bg-[#282e2a] text-[#e5decb] cursor-pointer transition-colors focus-visible:outline-2 focus-visible:outline-[#d9b26f] focus-visible:outline-offset-2"
            >
              <MinusGlyphIcon className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => handleFocusChapter('ALL')}
              className="min-h-[44px] sm:min-h-0 sm:h-8 px-2.5 text-xs hover:bg-[#282e2a] text-[#dcd6c6] cursor-pointer whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:outline-[#d9b26f] focus-visible:outline-offset-2"
            >
              {t('map.resetBtn')}
            </button>
          </div>
        </div>
      </div>

      {/* Main Vintage Parchment Cartographic Canvas */}
      <div className="relative w-full bg-[#110f0c] border border-[#5e4d36] overflow-hidden shadow-[inset_0_0_24px_rgba(0,0,0,0.75)]">
        <svg
          ref={svgRef}
          viewBox={`${viewBox.x} ${viewBox.y} ${viewBox.w} ${viewBox.h}`}
          className={`w-full h-[54dvh] sm:h-[60dvh] min-h-[360px] max-h-[640px] block select-none touch-none ${
            isDragging ? 'cursor-grabbing' : 'cursor-grab'
          }`}
          role="img"
          aria-label={t('map.svgAria')}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          onLostPointerCapture={handlePointerUp}
        >
          <defs>
            {/* Aged Antique Parchment Gradient */}
            <radialGradient id="vintageParchmentGrad" cx="48%" cy="46%" r="64%">
              <stop offset="0%" stopColor="#e4d6b4" />
              <stop offset="56%" stopColor="#d7c49a" />
              <stop offset="86%" stopColor="#bfa677" />
              <stop offset="100%" stopColor="#9c8154" />
            </radialGradient>

            {/* Aged Tea-Stain & Foxing Spots */}
            <radialGradient id="parchmentStainA" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#8a6536" stopOpacity="0.22" />
              <stop offset="65%" stopColor="#8a6536" stopOpacity="0.08" />
              <stop offset="100%" stopColor="#8a6536" stopOpacity="0" />
            </radialGradient>

            <radialGradient id="parchmentStainB" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#6e4b26" stopOpacity="0.2" />
              <stop offset="70%" stopColor="#6e4b26" stopOpacity="0.05" />
              <stop offset="100%" stopColor="#6e4b26" stopOpacity="0" />
            </radialGradient>

            {/* Subtle Harbor Water Wash */}
            <linearGradient id="harborWaterGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#7a8d8a" stopOpacity="0.10" />
              <stop offset="55%" stopColor="#5c7576" stopOpacity="0.26" />
              <stop offset="100%" stopColor="#465e62" stopOpacity="0.38" />
            </linearGradient>

            {/* Subterranean Sewer Waterway Wash */}
            <linearGradient id="sewerWaterGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#4f6c66" stopOpacity="0.24" />
              <stop offset="100%" stopColor="#3e5954" stopOpacity="0.14" />
            </linearGradient>

            {/* Clip to hand-torn deckled parchment silhouette */}
            <clipPath id="parchmentClip">
              <path d={PARCHMENT_OUTLINE_D} />
            </clipPath>

            {/* Subtle Parchment Shadow over Dark Desk */}
            <filter id="parchmentShadow" x="-4%" y="-4%" width="108%" height="108%">
              <feDropShadow dx="0" dy="6" stdDeviation="7" floodColor="#000000" floodOpacity="0.65" />
            </filter>

            {/* Lightweight Paper Grain Overlay */}
            <filter id="paperGrain" x="0%" y="0%" width="100%" height="100%">
              <feTurbulence
                type="fractalNoise"
                baseFrequency="0.65"
                numOctaves="2"
                seed="1984"
                result="noise"
              />
              <feColorMatrix
                type="matrix"
                values="0 0 0 0 0.36  0 0 0 0 0.25  0 0 0 0 0.14  0 0 0 0.08 0"
                in="noise"
                result="sepiaNoise"
              />
            </filter>

            {/* Subtle Crosshatch Pattern for Underground / Harbor Shading */}
            <pattern id="inkHatch" width="12" height="12" patternUnits="userSpaceOnUse" patternTransform="rotate(32)">
              <line x1="0" y1="0" x2="0" y2="12" stroke="#4d5e5c" strokeWidth="0.9" strokeOpacity="0.22" />
            </pattern>
          </defs>

          {/* Dark Mahogany Desk Background */}
          <rect x="0" y="0" width={MAP_WIDTH} height={MAP_HEIGHT} fill="#14110e" />

          {/* Hand-Torn Parchment Silhouette with Soft Drop Shadow */}
          <g filter="url(#parchmentShadow)">
            <path
              d={PARCHMENT_OUTLINE_D}
              fill="url(#vintageParchmentGrad)"
              stroke="#6b5234"
              strokeWidth="2.2"
            />
          </g>

          {/* Clipped Cartographic Contents Inside Parchment */}
          <g clipPath="url(#parchmentClip)">
            {/* Paper Grain & Aged Stains */}
            <rect
              x="0"
              y="0"
              width={MAP_WIDTH}
              height={MAP_HEIGHT}
              filter="url(#paperGrain)"
              opacity="0.7"
              pointerEvents="none"
            />
            <ellipse cx="265" cy="210" rx="230" ry="150" fill="url(#parchmentStainA)" pointerEvents="none" />
            <ellipse cx="1140" cy="610" rx="270" ry="200" fill="url(#parchmentStainB)" pointerEvents="none" />
            <ellipse cx="670" cy="590" rx="240" ry="160" fill="url(#parchmentStainA)" pointerEvents="none" />

            {/* Subtle Folded-Chart Paper Creases */}
            <g stroke="#5e462b" strokeOpacity="0.14" strokeWidth="1.5" pointerEvents="none">
              <line x1="480" y1="16" x2="480" y2={MAP_HEIGHT - 16} />
              <line x1="960" y1="16" x2="960" y2={MAP_HEIGHT - 16} />
              <line x1="16" y1="430" x2={MAP_WIDTH - 16} y2="430" />
            </g>

            {/* Delicate Compass Rhumb Lines Radiating from Compass Rose (118, 742) */}
            <g stroke="#6c5437" strokeOpacity="0.12" strokeWidth="0.9" pointerEvents="none">
              {[0, 22.5, 45, 67.5, 90, 112.5, 135, 157.5].map((deg) => {
                const rad = (deg * Math.PI) / 180;
                const x2 = 118 + Math.cos(rad) * 1450;
                const y2 = 742 - Math.sin(rad) * 1450;
                return <line key={deg} x1="118" y1="742" x2={x2} y2={y2} />;
              })}
            </g>

            {/* === HAND-DRAWN GEOGRAPHIC TERRAIN UNDERLAY === */}

            {/* 1. NW Prison Highland Topographic Contours (L1) */}
            <g fill="none" stroke="#7c6343" strokeOpacity="0.28" pointerEvents="none">
              <path
                d="M 62 110 C 145 58, 345 62, 462 128 C 510 175, 492 268, 434 295 C 330 315, 140 285, 72 225 C 45 190, 44 135, 62 110 Z"
                strokeWidth="1.4"
              />
              <path
                d="M 88 128 C 160 88, 326 92, 424 146 C 460 182, 448 248, 396 270 C 306 286, 156 260, 96 208 C 72 184, 74 146, 88 128 Z"
                strokeWidth="1"
                strokeDasharray="6 4"
              />
            </g>

            {/* 2. Subterranean Sewer Aqueduct Channel Shading (L2) */}
            <g pointerEvents="none">
              <path
                d="M 380 302 C 300 326, 185 335, 112 396 C 72 444, 118 525, 184 568 C 236 604, 294 646, 368 614 C 414 594, 444 574, 470 554 C 440 520, 390 494, 342 462 C 306 436, 336 376, 396 346 Z"
                fill="url(#sewerWaterGrad)"
              />
              <path
                d="M 380 302 C 300 326, 185 335, 112 396 C 72 444, 118 525, 184 568 C 236 604, 294 646, 368 614"
                fill="none"
                stroke="#4d6862"
                strokeOpacity="0.34"
                strokeWidth="1.3"
                strokeDasharray="4 4"
              />
            </g>

            {/* 3. Abandoned Town Old Street Plots & Civic Contours (L3) */}
            <g fill="none" stroke="#7d6140" strokeOpacity="0.22" strokeWidth="1.1" pointerEvents="none">
              <path d="M 480 486 C 578 462, 746 472, 876 534 C 912 608, 884 720, 784 762 C 668 802, 502 806, 442 746 C 418 674, 442 544, 480 486 Z" />
              {/* Tiny sketched town rooftops */}
              <rect x="615" y="546" width="22" height="14" transform="rotate(-8 626 553)" />
              <rect x="650" y="578" width="26" height="15" transform="rotate(6 663 585)" />
              <rect x="572" y="618" width="20" height="16" transform="rotate(-4 582 626)" />
              <rect x="706" y="622" width="24" height="14" transform="rotate(9 718 629)" />
            </g>

            {/* 4. Civic Precinct Hilltop Contour (L4) */}
            <g fill="none" stroke="#6f583c" strokeOpacity="0.26" pointerEvents="none">
              <path
                d="M 556 176 C 618 112, 774 106, 858 176 C 905 248, 898 398, 846 478 C 756 502, 622 456, 566 378 C 534 312, 526 226, 556 176 Z"
                strokeWidth="1.3"
              />
              <path
                d="M 594 200 C 646 150, 758 148, 822 204 C 856 262, 850 364, 804 422 C 734 442, 640 404, 600 344 C 578 298, 574 236, 594 200 Z"
                strokeWidth="0.9"
                strokeDasharray="5 5"
              />
            </g>

            {/* 5. Sweeping Curved Freight Railway Viaduct (L5) */}
            <g fill="none" stroke="#5d462e" strokeOpacity="0.32" pointerEvents="none">
              <path
                d="M 838 146 C 942 122, 1086 130, 1210 194 C 1280 232, 1286 300, 1218 358"
                strokeWidth="4.5"
                strokeDasharray="2 7"
              />
              <path
                d="M 838 146 C 942 122, 1086 130, 1210 194 C 1280 232, 1286 300, 1218 358"
                strokeWidth="1.1"
              />
            </g>

            {/* 6. Coastal Harbor Bay, Pier Shoreline & Secret Sanctuary Cove (L6 + HIDDEN) */}
            <g pointerEvents="none">
              <path
                d="M 1018 844 C 986 782, 976 728, 1014 670 C 1044 624, 1134 612, 1204 560 C 1266 512, 1300 442, 1352 386 L 1424 386 L 1424 844 Z"
                fill="url(#harborWaterGrad)"
              />
              <path
                d="M 1018 844 C 986 782, 976 728, 1014 670 C 1044 624, 1134 612, 1204 560 C 1266 512, 1300 442, 1352 386 L 1424 386 L 1424 844 Z"
                fill="url(#inkHatch)"
              />
              {/* Irregular Hand-Drawn Coastline Double Ink Stroke */}
              <path
                d="M 1018 844 C 986 782, 976 728, 1014 670 C 1044 624, 1134 612, 1204 560 C 1266 512, 1300 442, 1352 386"
                fill="none"
                stroke="#4a5b5c"
                strokeOpacity="0.58"
                strokeWidth="2.1"
              />
              <path
                d="M 1034 844 C 1004 786, 994 736, 1028 682 C 1058 638, 1144 624, 1214 574 C 1274 526, 1310 458, 1362 404"
                fill="none"
                stroke="#4a5b5c"
                strokeOpacity="0.28"
                strokeWidth="1.1"
                strokeDasharray="8 5"
              />
              {/* Offshore Secret Sanctuary Ringed Island for room_99_archive */}
              <path
                d="M 1264 652 C 1284 622, 1338 620, 1360 652 C 1378 680, 1362 722, 1322 732 C 1282 740, 1248 708, 1254 678 C 1256 666, 1258 660, 1264 652 Z"
                fill="#d8c397"
                stroke="#6b3828"
                strokeWidth="1.8"
                strokeDasharray="4 2.5"
              />
              {/* Nautical Wave Hatching */}
              <g stroke="#4b6162" strokeOpacity="0.34" strokeWidth="1.1" fill="none">
                <path d="M 1318 520 Q 1332 514 1346 520 Q 1360 526 1374 520" />
                <path d="M 1340 560 Q 1354 554 1368 560 Q 1382 566 1396 560" />
                <path d="M 1236 778 Q 1252 772 1268 778 Q 1284 784 1300 778" />
                <path d="M 1326 770 Q 1340 764 1354 770 Q 1368 776 1382 770" />
              </g>
            </g>

            {/* Double-Ruled Antique Cartographic Inner Margin Frame */}
            <rect
              x="32"
              y="32"
              width={MAP_WIDTH - 64}
              height={MAP_HEIGHT - 64}
              fill="none"
              stroke="#5c452b"
              strokeOpacity="0.45"
              strokeWidth="1.6"
              pointerEvents="none"
            />
            <rect
              x="38"
              y="38"
              width={MAP_WIDTH - 76}
              height={MAP_HEIGHT - 76}
              fill="none"
              stroke="#5c452b"
              strokeOpacity="0.28"
              strokeWidth="0.9"
              strokeDasharray="12 4"
              pointerEvents="none"
            />

            {/* Vintage Archival Chart Title Stamp (Top-Left Margin) */}
            <g transform="translate(52, 56)" pointerEvents="none">
              <text
                x="0"
                y="0"
                fill="#44301a"
                fontSize={isEn ? '12.5' : '13.5'}
                letterSpacing={isEn ? '1.2' : '2.4'}
                fontFamily="var(--font-serif)"
                fontWeight="700"
              >
                {t('map.chartStamp')}
              </text>
              <line
                x1="0"
                y1="6"
                x2={isEn ? '275' : '246'}
                y2="6"
                stroke="#6c5030"
                strokeWidth="1.2"
                strokeOpacity="0.65"
              />
            </g>

            {/* Antique Brass Corner Tacks holding parchment to desk */}
            <g pointerEvents="none">
              {[
                [44, 44],
                [MAP_WIDTH - 44, 44],
                [44, MAP_HEIGHT - 44],
                [MAP_WIDTH - 44, MAP_HEIGHT - 44],
              ].map(([tx, ty], i) => (
                <g key={i} transform={`translate(${tx}, ${ty})`}>
                  <circle cx="1.5" cy="2" r="6" fill="#2e1f11" fillOpacity="0.35" />
                  <circle cx="0" cy="0" r="5.5" fill="#9c7a42" stroke="#473317" strokeWidth="1.2" />
                  <circle cx="-1.5" cy="-1.5" r="1.6" fill="#e6cfa0" fillOpacity="0.7" />
                </g>
              ))}
            </g>

            {/* Hand-Sketched Vintage Landmark Vignettes (Pure Inline SVG Ink Etchings) */}
            <g stroke="#5a4328" strokeOpacity="0.36" fill="none" strokeWidth="1.2" pointerEvents="none">
              {/* L1 Watchtower Silhouette */}
              <g transform="translate(362, 108)">
                <path d="M -8 18 L -5 -4 L 5 -4 L 8 18 M -9 -4 L 0 -12 L 9 -4 Z M -5 6 L 5 6" />
              </g>
              {/* L4 Precinct Building Dome */}
              <g transform="translate(658, 178)">
                <path d="M -14 12 H 14 M -11 12 V 0 H 11 V 12 M -7 0 C -7 -8, 7 -8, 7 0 M 0 -8 V -14" />
              </g>
              {/* L6 Harbor Anchor Etching in Sea */}
              <g transform="translate(1366, 472)">
                <circle cx="0" cy="-12" r="3" />
                <line x1="0" y1="-9" x2="0" y2="11" />
                <line x1="-6" y1="-4" x2="6" y2="-4" />
                <path d="M -10 4 C -8 12, 8 12, 10 4" />
              </g>
            </g>

            {/* Antique 16-Point Compass Rose (Lower-Left Margin) */}
            <g transform="translate(114, 742)" pointerEvents="none">
              <circle cx="0" cy="0" r="46" fill="none" stroke="#5b4328" strokeWidth="1.2" strokeOpacity="0.6" />
              <circle cx="0" cy="0" r="39" fill="none" stroke="#5b4328" strokeWidth="0.8" strokeDasharray="3 3" strokeOpacity="0.55" />
              <polygon points="0,-32 6,-6 32,0 6,6 0,32 -6,6 -32,0 -6,-6" fill="#9c8056" fillOpacity="0.45" stroke="#5b4328" strokeWidth="0.9" transform="rotate(45)" />
              <polygon points="0,-44 7,-7 0,0" fill="#4a331c" />
              <polygon points="0,-44 -7,-7 0,0" fill="#d9c69e" stroke="#4a331c" strokeWidth="0.9" />
              <polygon points="44,0 7,7 0,0" fill="#4a331c" />
              <polygon points="44,0 7,-7 0,0" fill="#d9c69e" stroke="#4a331c" strokeWidth="0.9" />
              <polygon points="0,44 -7,7 0,0" fill="#4a331c" />
              <polygon points="0,44 7,7 0,0" fill="#d9c69e" stroke="#4a331c" strokeWidth="0.9" />
              <polygon points="-44,0 -7,-7 0,0" fill="#4a331c" />
              <polygon points="-44,0 -7,7 0,0" fill="#d9c69e" stroke="#4a331c" strokeWidth="0.9" />
              <circle cx="0" cy="0" r="4.5" fill="#9c3224" stroke="#4a331c" strokeWidth="1" />
              <text x="0" y="-51" textAnchor="middle" fill="#4a331c" fontSize="12" fontWeight="600" fontFamily="var(--font-emblem)">{t('map.compassN')}</text>
              <text x="0" y="61" textAnchor="middle" fill="#6b5134" fontSize="11" fontFamily="var(--font-emblem)">{t('map.compassS')}</text>
              <text x="54" y="4" textAnchor="start" fill="#6b5134" fontSize="11" fontFamily="var(--font-emblem)">{t('map.compassE')}</text>
              <text x="-54" y="4" textAnchor="end" fill="#6b5134" fontSize="11" fontFamily="var(--font-emblem)">{t('map.compassW')}</text>
            </g>

            {/* Compact Two-Line Scale Bar & Ink Legend */}
            <g transform="translate(184, 744)" pointerEvents="none" fill="#4a351e">
              <text x="0" y="0" fontSize={isEn ? '9.5' : '10.5'} letterSpacing={isEn ? '0.4' : '1'} fontFamily="var(--font-sans)" opacity="0.9">
                {t('map.legendLine1')}
              </text>
              <text x="0" y="15" fontSize={isEn ? '9.5' : '10.5'} letterSpacing={isEn ? '0.4' : '1'} fontFamily="var(--font-sans)" opacity="0.9">
                {t('map.legendLine2')}
              </text>
              <line x1="0" y1="28" x2="120" y2="28" stroke="#4a351e" strokeWidth="1.4" />
              <rect x="0" y="24" width="30" height="4" fill="#4a351e" />
              <rect x="30" y="24" width="30" height="4" fill="none" stroke="#4a351e" strokeWidth="1" />
              <rect x="60" y="24" width="30" height="4" fill="#4a351e" />
              <rect x="90" y="24" width="30" height="4" fill="none" stroke="#4a351e" strokeWidth="1" />
              <text x="0" y="40" fontSize="9.5" fontFamily="var(--font-mono)">0</text>
              <text x="54" y="40" fontSize="9.5" fontFamily="var(--font-mono)">150m</text>
              <text x="108" y="40" fontSize="9.5" fontFamily="var(--font-mono)">300m</text>
            </g>

            {/* === 7 CHAPTER REGION CARTOUCHES (Hand-Inked Parchment Banners) === */}
            {CHAPTER_CARTOUCHES.map((ch) => {
              const prog = getChapterProgress(ch.levelId, state.visitedRooms);
              const isHidden = ch.levelId === 'HIDDEN';
              const isCleared = state.clearedLevels.includes(ch.levelId);
              const chLoc = levelText(ch.levelId);
              return (
                <g
                  key={ch.levelId}
                  transform={`translate(${ch.x}, ${ch.y})`}
                  role="button"
                  tabIndex={0}
                  aria-label={t('title.chapterRomanAria', {
                    roman: CHAPTER_NUMERALS[lang][ch.levelId],
                    level: chLoc.cartoucheTitle,
                  })}
                  className="cursor-pointer focus:outline-none"
                  onFocus={() => setFocusedCartouche(ch.levelId)}
                  onBlur={() => setFocusedCartouche((prev) => (prev === ch.levelId ? null : prev))}
                  onClick={() => handleFocusChapter(ch.levelId)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      handleFocusChapter(ch.levelId);
                    }
                  }}
                >
                  {focusedCartouche === ch.levelId && (
                    <rect
                      x={-70}
                      y={-13}
                      width={140}
                      height={36}
                      rx={4}
                      fill="none"
                      stroke="#f5d98a"
                      strokeWidth={1.6}
                      strokeDasharray="4 2.5"
                    />
                  )}
                  <text
                    x="0"
                    y="0"
                    textAnchor="middle"
                    fill={isHidden ? '#7e221b' : '#3a2714'}
                    fontSize={isEn ? '13.5' : '16.5'}
                    fontWeight={lang === 'zh-Hant' || lang === 'zh-Hans' ? '400' : '600'}
                    letterSpacing={isEn ? '0.9' : '2.2'}
                    fontFamily="var(--font-emblem)"
                    style={{ paintOrder: 'stroke', stroke: '#dfd0ac', strokeWidth: '4.2px' }}
                  >
                    {CHAPTER_NUMERALS[lang][ch.levelId]} · {chLoc.cartoucheTitle}
                  </text>
                  <line
                    x1="-52"
                    y1="6"
                    x2="52"
                    y2="6"
                    stroke={isHidden ? '#8c2c23' : '#6e5232'}
                    strokeWidth="1.2"
                    strokeOpacity="0.65"
                  />
                  <text
                    x="0"
                    y="19"
                    textAnchor="middle"
                    fill={isCleared ? '#365834' : '#644c30'}
                    fontSize="10.5"
                    fontFamily="var(--font-mono)"
                    style={{ paintOrder: 'stroke', stroke: '#dfd0ac', strokeWidth: '3.2px' }}
                  >
                    {prog.visited}/{prog.total}
                    {isCleared ? t('map.clearedSuffix') : ''}
                  </text>
                </g>
              );
            })}

            {/* === IRREGULAR, ORGANIC HAND-DRAWN CURVED ROUTE LINES === */}
            <g fill="none" strokeLinecap="round" strokeLinejoin="round">
              {VINTAGE_MAP_EDGES.map((edge) => {
                const fromVisited = state.visitedRooms.includes(edge.from);
                const toVisited = state.visitedRooms.includes(edge.to);
                const bothVisited = fromVisited && toVisited;
                const isConnectedToPreview = connectedEdgeIds.has(edge.id);

                const baseStroke = edge.isSecretArchive
                  ? '#8f261e'
                  : edge.isBranchEdge
                    ? '#8a3929'
                    : edge.isLevelExit
                      ? '#5b331b'
                      : bothVisited
                        ? '#382513'
                        : '#665035';

                const strokeWidth = isConnectedToPreview
                  ? 3.4
                  : edge.isLevelExit
                    ? 2.6
                    : bothVisited
                      ? 2.8
                      : 2.0;

                const dashArray = edge.isSecretArchive
                  ? '3 5'
                  : edge.isBranchEdge
                    ? '4 4.5'
                    : edge.isLevelExit
                      ? '9 4 2.5 4'
                      : bothVisited
                        ? undefined
                        : '6.5 4.5';

                return (
                  <g key={edge.id}>
                    {/* Soft hand-brushed highlight aura under explored or active routes */}
                    {(bothVisited || isConnectedToPreview) && (
                      <path
                        d={edge.pathD}
                        stroke={isConnectedToPreview ? '#c47b2b' : '#b88b46'}
                        strokeWidth={isConnectedToPreview ? 7.5 : 5.5}
                        strokeOpacity={isConnectedToPreview ? 0.36 : 0.25}
                      />
                    )}
                    {/* Primary irregular curved ink trail */}
                    <path
                      d={edge.pathD}
                      stroke={isConnectedToPreview ? '#9e2b1f' : baseStroke}
                      strokeWidth={strokeWidth}
                      strokeDasharray={dashArray}
                      strokeOpacity={bothVisited || isConnectedToPreview ? 0.92 : 0.72}
                    />
                    {/* Subtle cross-chapter transit diamond tick at curve midpoint */}
                    {edge.isLevelExit && (
                      <polygon
                        points={`${edge.midX},${edge.midY - 4.5} ${edge.midX + 4.5},${edge.midY} ${edge.midX},${edge.midY + 4.5} ${edge.midX - 4.5},${edge.midY}`}
                        fill="#e2d1aa"
                        stroke="#6b381e"
                        strokeWidth="1.3"
                      />
                    )}
                  </g>
                );
              })}
            </g>

            {/* === 47 INTERACTIVE HAND-DRAWN WAYPOINT NODES === */}
            {VINTAGE_MAP_NODES.map((node) => {
              const room = CAMPAIGN_ROOMS[node.roomId];
              const roomLoc = roomText(node.roomId);
              const isCurrent = state.currentRoom === node.roomId;
              const isVisited = state.visitedRooms.includes(node.roomId);
              const isSelected = selectedRoom === node.roomId;
              const isHovered = hoveredRoom === node.roomId;
              const isActiveHighlight = isSelected || isHovered;
              const hasRelic = Boolean(room.collectibleId);
              const relicFound = room.collectibleId
                ? state.collectibles.includes(room.collectibleId)
                : false;

              let labelX = 0;
              let labelY = -14;
              let textAnchor: 'middle' | 'start' | 'end' = 'middle';
              if (node.labelPos === 'bottom') {
                labelX = 0;
                labelY = 21;
                textAnchor = 'middle';
              } else if (node.labelPos === 'left') {
                labelX = -14;
                labelY = 4;
                textAnchor = 'end';
              } else if (node.labelPos === 'right') {
                labelX = 14;
                labelY = 4;
                textAnchor = 'start';
              }

              const statusLabel = isCurrent
                ? t('map.statusCurrent')
                : isVisited
                  ? t('map.statusVisited')
                  : t('map.statusUnvisited');

              return (
                <g
                  key={node.roomId}
                  transform={`translate(${node.x}, ${node.y})`}
                  data-map-node="true"
                  data-map-room={node.roomId}
                  role="button"
                  tabIndex={0}
                  aria-label={`${roomLoc.name} (${statusLabel})`}
                  className="cursor-pointer focus:outline-none"
                  onMouseEnter={() => setHoveredRoom(node.roomId)}
                  onMouseLeave={() => setHoveredRoom((prev) => (prev === node.roomId ? null : prev))}
                  onFocus={() => setFocusedRoom(node.roomId)}
                  onBlur={() => setFocusedRoom((prev) => (prev === node.roomId ? null : prev))}
                  onClick={(e) => {
                    e.stopPropagation();
                    handleNodeClick(node.roomId);
                  }}
                  onDoubleClick={(e) => {
                    e.stopPropagation();
                    onJumpRoom(node.roomId);
                  }}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      handleNodeClick(node.roomId);
                    }
                  }}
                >
                  {/* Generous invisible hit circle for easy clicking/tapping */}
                  <circle cx="0" cy="0" r="18" fill="transparent" />

                  {/* Keyboard Focus Ring (high-contrast double halo for Tab navigation) */}
                  {focusedRoom === node.roomId && (
                    <circle
                      data-map-focus-ring="true"
                      cx="0"
                      cy="0"
                      r="17"
                      fill="none"
                      stroke="#1f140a"
                      strokeWidth="3.2"
                      strokeDasharray="4 2.5"
                    />
                  )}
                  {focusedRoom === node.roomId && (
                    <circle
                      cx="0"
                      cy="0"
                      r="15"
                      fill="none"
                      stroke="#f5d98a"
                      strokeWidth="1.8"
                    />
                  )}

                  {/* Selected / Hovered Warm Antique Gold Halo */}
                  {isActiveHighlight && (
                    <circle
                      cx="0"
                      cy="0"
                      r="14.5"
                      fill="#c48a32"
                      fillOpacity="0.22"
                      stroke="#9e621c"
                      strokeWidth="1.5"
                    />
                  )}

                  {/* Current Location Crimson Wax-Seal Compass Ring */}
                  {isCurrent && (
                    <circle
                      cx="0"
                      cy="0"
                      r="12"
                      fill="none"
                      stroke="#9e261d"
                      strokeWidth="1.7"
                      strokeDasharray="3.5 2.5"
                    />
                  )}

                  {/* Waypoint Dot Geometry */}
                  {isCurrent ? (
                    <>
                      <circle cx="0" cy="0" r="7.5" fill="#9e261d" stroke="#2e1810" strokeWidth="1.6" />
                      <circle cx="0" cy="0" r="2.6" fill="#f2deb0" />
                    </>
                  ) : room.id === 'room_99_archive' ? (
                    <>
                      <polygon
                        points="0,-10 8.5,0 0,10 -8.5,0"
                        fill={isVisited ? '#8f2920' : '#d8c295'}
                        stroke="#5e1b15"
                        strokeWidth="1.8"
                      />
                      <circle cx="0" cy="0" r="2.6" fill="#e8c36b" />
                    </>
                  ) : isVisited ? (
                    <>
                      <circle cx="0" cy="0" r="6.8" fill="#6e4422" stroke="#2c1d10" strokeWidth="1.5" />
                      <circle cx="0" cy="0" r="2.3" fill="#ebd9b0" />
                    </>
                  ) : (
                    <>
                      <circle
                        cx="0"
                        cy="0"
                        r="6.2"
                        fill="#e2d3ae"
                        stroke={room.isBranch ? '#8a3526' : '#57422a'}
                        strokeWidth="1.6"
                      />
                      <circle
                        cx="0"
                        cy="0"
                        r="1.9"
                        fill={room.isBranch ? '#8a3526' : '#57422a'}
                      />
                    </>
                  )}

                  {/* 4-Point Engraved Collectible Star Marker */}
                  {hasRelic && (
                    <polygon
                      points="10,-12 11.7,-8.3 15.5,-6.6 11.7,-4.9 10,-1.2 8.3,-4.9 4.5,-6.6 8.3,-8.3"
                      fill={relicFound ? '#c99326' : '#e5d5af'}
                      stroke={relicFound ? '#4f350d' : '#942e24'}
                      strokeWidth="1.1"
                    />
                  )}

                  {/* Crisp Haloed Cartographic Label */}
                  <text
                    x={labelX}
                    y={labelY}
                    textAnchor={textAnchor}
                    fill={
                      isCurrent
                        ? '#7d1b14'
                        : isActiveHighlight
                          ? '#2b1809'
                          : isVisited
                            ? '#2d1d0e'
                            : '#4c3923'
                    }
                    fontSize={
                      isEn
                        ? isCurrent || isActiveHighlight
                          ? '11.5'
                          : '10.5'
                        : isCurrent || isActiveHighlight
                          ? '13'
                          : '12'
                    }
                    fontWeight={isCurrent || isActiveHighlight || isVisited ? '700' : '600'}
                    fontFamily="var(--font-serif)"
                    style={{
                      paintOrder: 'stroke',
                      stroke: '#dfd0ac',
                      strokeWidth: '3.8px',
                      strokeLinejoin: 'round',
                    }}
                  >
                    {roomLoc.mapLabel}
                  </text>
                </g>
              );
            })}
          </g>
        </svg>
      </div>

      {/* Bottom Archival Field-Note Inspection Ledger for Selected/Hovered Point */}
      <div className="relative archival-plate-brass px-4 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <CornerBrackets size={8} color="#d6ad63" inset={2} />
        <div className="min-w-0 flex flex-col gap-1">
          <div className="flex flex-wrap items-center gap-2 text-xs text-[#b5aa93]">
            <span className="font-mono-tabular text-[#e2b86b]">
              {previewLevelLoc.shortName} · {VINTAGE_MAP_NODE_BY_ID[activePreviewRoom].code}
            </span>
            <span aria-hidden="true">·</span>
            <span className="font-display-serif text-sm sm:text-base font-bold text-[#f6efe0]">
              {previewRoomLoc.name}
            </span>
            <span aria-hidden="true">·</span>
            <span>
              {state.currentRoom === activePreviewRoom
                ? t('map.statusCurrent')
                : state.visitedRooms.includes(activePreviewRoom)
                  ? t('map.statusVisited')
                  : t('map.statusUnvisited')}
            </span>
            {previewSpec.isBranch && (
              <>
                <span aria-hidden="true">·</span>
                <span className="text-[#dfb466]">{t('map.branchArea')}</span>
              </>
            )}
            {previewRelicLoc && (
              <>
                <span aria-hidden="true">·</span>
                <span className={previewRelicFound ? 'text-[#a3d9a8]' : 'text-[#ecc46d]'}>
                  {previewRelicFound
                    ? t('map.relicFound', { name: previewRelicLoc.name })
                    : t('map.relicHidden')}
                </span>
              </>
            )}
          </div>

          <p className="text-xs text-[#d2cab9] prose-archival truncate sm:whitespace-normal">
            {previewRoomLoc.role}
            <span className="text-[#9e9684] ml-2">
              {t('map.connectionsLabel')}
              {previewSpec.connections
                .map((c) => (CAMPAIGN_ROOMS[c.targetRoom] ? roomText(c.targetRoom).name : c.targetRoom))
                .join(isEn ? ', ' : '、')}
            </span>
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            data-teleport-room={activePreviewRoom}
            onClick={() => onJumpRoom(activePreviewRoom)}
            className="px-4 py-2.5 min-h-[44px] sm:min-h-[40px] archival-cta text-[#fbf5e8] text-xs sm:text-sm font-medium tracking-cta cursor-pointer whitespace-nowrap"
          >
            {state.currentRoom === activePreviewRoom
              ? t('map.returnRoomBtn')
              : t('map.teleportBtn', { room: previewRoomLoc.name })}
          </button>
        </div>
      </div>

      <div className="text-[11px] text-[#8c8678] flex flex-wrap items-center justify-between gap-2 px-0.5">
        <span>{t('map.footerLeft')}</span>
        <span>{t('map.footerRight')}</span>
      </div>
    </div>
  );
};
