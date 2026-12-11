import React from 'react';
import { ItemId } from '../game/types';
import { useI18n } from '../game/i18nContext';

/**
 * Unified 1984 Archival Brass & Forged-Steel Engraved SVG Icon System.
 * All UI icons share a 24x24 pixel-snapped drafting grid, crisp 1.65px primary
 * contours, 0.95px secondary etched details, and subtle recessed duotone fills.
 */

export function TitleEmblemSvg({ className = '' }: { className?: string }) {
  const { lang, t } = useI18n();
  const isEn = lang === 'en';
  const isJa = lang === 'ja';
  const isSingleWeightCjk = lang === 'zh-Hant' || lang === 'zh-Hans';
  const kickerSize = isEn ? 8.6 : isJa ? 10.6 : 11.4;
  const kickerTracking = isEn ? 1.55 : isJa ? 2.1 : 2.9;
  const mainSize = isEn ? 22 : isJa ? 34.5 : 39;
  const mainTracking = isEn ? 1.6 : isJa ? 4.2 : 5.4;

  return (
    <svg
      viewBox="0 0 420 146"
      className={className}
      aria-hidden="true"
      fill="none"
    >
      <defs>
        <linearGradient id="plaqueIronFill" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#1e2320" stopOpacity="0.96" />
          <stop offset="55%" stopColor="#121614" stopOpacity="0.97" />
          <stop offset="100%" stopColor="#0b0e0d" stopOpacity="0.99" />
        </linearGradient>
        <linearGradient id="brassRimGrad" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#dbb56c" stopOpacity="0.92" />
          <stop offset="48%" stopColor="#7a6139" stopOpacity="0.82" />
          <stop offset="100%" stopColor="#c49a52" stopOpacity="0.9" />
        </linearGradient>
        <linearGradient id="rustedBarGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#b57a50" />
          <stop offset="50%" stopColor="#7c4e31" />
          <stop offset="100%" stopColor="#52311d" />
        </linearGradient>
        <radialGradient id="keyholeWell" cx="50%" cy="38%" r="62%">
          <stop offset="0%" stopColor="#2e271c" />
          <stop offset="100%" stopColor="#0d100e" />
        </radialGradient>
      </defs>

      {/* Outer chamfered cast-iron plaque */}
      <path
        d="M12 6 H408 L414 12 V134 L408 140 H12 L6 134 V12 Z"
        fill="url(#plaqueIronFill)"
        stroke="url(#brassRimGrad)"
        strokeWidth="1.5"
      />
      {/* Recessed inner engraved border with fine inner miter */}
      <path
        d="M18 13 H402 L407 18 V128 L402 133 H18 L13 128 V18 Z"
        stroke="#464d47"
        strokeWidth="1"
      />
      <line x1="20" y1="14" x2="400" y2="14" stroke="#f0d9a8" strokeOpacity="0.2" strokeWidth="0.8" />
      <line x1="20" y1="132" x2="400" y2="132" stroke="#060807" strokeOpacity="0.6" strokeWidth="0.9" />

      {/* Slotted brass corner rivets */}
      {[
        [20, 20, 28],
        [400, 20, -34],
        [20, 126, -24],
        [400, 126, 42],
      ].map(([cx, cy, rot], idx) => (
        <g key={idx} transform={`translate(${cx}, ${cy})`}>
          <circle cx="0" cy="0" r="3.3" fill="#231e16" stroke="#b28e50" strokeWidth="0.95" />
          <circle cx="-0.6" cy="-0.6" r="2.2" fill="#5e4b2c" fillOpacity="0.35" />
          <line
            x1="-2.1"
            y1="0"
            x2="2.1"
            y2="0"
            stroke="#0e0c09"
            strokeWidth="1.15"
            transform={`rotate(${rot})`}
          />
        </g>
      ))}

      {/* Left architectural crest compartment (iron cell gate + escutcheon) */}
      <rect
        x="24"
        y="24"
        width="68"
        height="98"
        fill="#0c100e"
        stroke="#524d41"
        strokeWidth="1.05"
      />
      {/* Fine arch curve inside cell window */}
      <path
        d="M30 44 C30 29, 86 29, 86 44"
        stroke="#6b5e47"
        strokeWidth="1.1"
        strokeDasharray="2.5 2.5"
      />
      {/* Wrought iron vertical prison bars */}
      <g stroke="url(#rustedBarGrad)" strokeWidth="2.6" strokeLinecap="round">
        <line x1="36" y1="30" x2="36" y2="116" />
        <line x1="50.5" y1="28" x2="50.5" y2="116" />
        <line x1="65.5" y1="28" x2="65.5" y2="116" />
        <line x1="80" y1="30" x2="80" y2="116" />
      </g>
      {/* Riveted horizontal iron crossbars */}
      <rect x="28" y="45" width="60" height="4.2" fill="#3a3d39" stroke="#787165" strokeWidth="0.8" />
      <rect x="28" y="96" width="60" height="4.2" fill="#3a3d39" stroke="#787165" strokeWidth="0.8" />
      {[36, 50.5, 65.5, 80].map((rx) => (
        <React.Fragment key={rx}>
          <circle cx={rx} cy="47.1" r="0.85" fill="#9c8b6d" />
          <circle cx={rx} cy="98.1" r="0.85" fill="#9c8b6d" />
        </React.Fragment>
      ))}

      {/* Ornate brass keyhole escutcheon centered on bars */}
      <path
        d="M49 57 H67 L70.5 60.5 V85.5 L67 89 H49 L45.5 85.5 V60.5 Z"
        fill="url(#keyholeWell)"
        stroke="#d5ab60"
        strokeWidth="1.45"
      />
      <path
        d="M50.5 59.5 H65.5 L68 62 V84 L65.5 86.5 H50.5 L48 84 V62 Z"
        stroke="#735b32"
        strokeWidth="0.7"
      />
      <circle cx="58" cy="69" r="3.5" fill="#e2bb6e" />
      <path d="M56.2 71.5 L55 81.4 H61 L59.8 71.5 Z" fill="#e2bb6e" />
      <circle cx="58" cy="61.5" r="0.95" fill="#b59252" />
      <circle cx="58" cy="84.5" r="0.95" fill="#b59252" />

      {/* Vertical etched divider separating crest and typography */}
      <line x1="103" y1="24" x2="103" y2="122" stroke="#524a39" strokeWidth="1" />
      <polygon points="103,69.5 106.5,73 103,76.5 99.5,73" fill="#231c11" stroke="#c79e58" strokeWidth="1" />
      <circle cx="103" cy="73" r="1" fill="#f3dba0" />

      {/* Carved geometric cipher motif (△ □ ○) with registration hairline */}
      <g opacity="0.88">
        <line x1="334" y1="36.5" x2="343" y2="36.5" stroke="#7d6a49" strokeWidth="0.95" />
        <polygon points="354,30 361.5,42.5 346.5,42.5" fill="#c79e58" fillOpacity="0.1" stroke="#c09d62" strokeWidth="1.25" strokeLinejoin="round" />
        <rect x="366.5" y="30.5" width="12" height="12" fill="#c79e58" fillOpacity="0.1" stroke="#c09d62" strokeWidth="1.25" />
        <circle cx="389.5" cy="36.5" r="6" fill="#c79e58" fillOpacity="0.1" stroke="#c09d62" strokeWidth="1.25" />
      </g>

      {/* Kicker & Display Emblem Typography */}
      <text
        x="118"
        y="46"
        fill="#dbb874"
        fontSize={kickerSize}
        fontWeight="500"
        letterSpacing={kickerTracking}
        fontFamily="var(--font-serif)"
      >
        {t('title.emblemKicker')}
      </text>
      <text
        x="118"
        y={isEn ? 93 : 98}
        fill="#050706"
        fillOpacity="0.85"
        fontSize={mainSize}
        fontWeight={isSingleWeightCjk ? '400' : '600'}
        letterSpacing={mainTracking}
        fontFamily="var(--font-emblem)"
      >
        {t('title.emblemMain')}
      </text>
      <text
        x="118"
        y={isEn ? 91.5 : 96.5}
        fill="#f2ecdf"
        fontSize={mainSize}
        fontWeight={isSingleWeightCjk ? '400' : '600'}
        letterSpacing={mainTracking}
        fontFamily="var(--font-emblem)"
      >
        {t('title.emblemMain')}
      </text>

      {/* Engraved bottom architectural baseline with graduation ticks */}
      <line x1="118" y1="111" x2="394" y2="111" stroke="#8e6240" strokeWidth="1.25" />
      <line x1="118" y1="115" x2="310" y2="115" stroke="#484e48" strokeWidth="0.9" />
      {[118, 178, 238, 298, 358, 394].map((tx) => (
        <line key={tx} x1={tx} y1="108.5" x2={tx} y2="113.5" stroke="#c59c58" strokeOpacity="0.72" strokeWidth="1" />
      ))}
    </svg>
  );
}

export function ItemIconSvg({ itemId, className = 'w-6 h-6' }: { itemId: ItemId; className?: string }) {
  switch (itemId) {
    case 'half_key':
      // Broken upper-bow half of an oxidized brass prison key
      return (
        <svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden="true">
          <path
            d="M8.2 7.2 A4.8 4.8 0 1 0 8.2 16.8 A4.8 4.8 0 1 0 8.2 7.2 Z"
            fill="#241c12"
            stroke="#d4a45c"
            strokeWidth="1.75"
          />
          <circle cx="8.2" cy="12" r="2" fill="#101311" stroke="#8f6c35" strokeWidth="1.1" />
          <path
            d="M13 10.7 H17.2 L16.1 12.1 L18.2 13.5 H13"
            fill="#8c6834"
            fillOpacity="0.35"
            stroke="#e3be76"
            strokeWidth="1.5"
            strokeLinejoin="round"
          />
          <path d="M16.5 9.2 L18.8 14.8" stroke="#f5dfab" strokeWidth="1" strokeLinecap="round" strokeDasharray="1.5 1.5" />
        </svg>
      );
    case 'half_key_2':
      // Broken serrated blade/bit half of the brass key
      return (
        <svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden="true">
          <path
            d="M6.4 10.6 L8.1 12 L6.6 13.4 H20.8 V10.6 Z"
            fill="#322515"
            stroke="#d8a85e"
            strokeWidth="1.6"
            strokeLinejoin="round"
          />
          <path d="M13.5 13.4 V17.5 H15.8 V15.3 H17.8 V17.5 H20 V13.4" fill="#c9994e" fillOpacity="0.32" stroke="#e4be76" strokeWidth="1.55" strokeLinejoin="round" />
          <path d="M5.4 9.2 L7.6 14.8" stroke="#f5dfab" strokeWidth="1" strokeLinecap="round" strokeDasharray="1.5 1.5" />
        </svg>
      );
    case 'repaired_key':
      // Riveted/welded restored skeleton key with brass collar patch
      return (
        <svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden="true">
          <circle cx="6.8" cy="12" r="4.3" fill="#231c12" stroke="#e2b965" strokeWidth="1.75" />
          <circle cx="6.8" cy="12" r="1.75" fill="#101311" stroke="#9a773c" strokeWidth="1.05" />
          <line x1="11.1" y1="12" x2="21" y2="12" stroke="#e2b965" strokeWidth="2.1" strokeLinecap="round" />
          {/* Steel splice collar where the two halves were repaired */}
          <rect x="12.2" y="10.1" width="3.2" height="3.8" rx="0.6" fill="#5e6863" stroke="#d5ded8" strokeWidth="1.05" />
          <circle cx="13.8" cy="12" r="0.65" fill="#f5e6bf" />
          <path d="M17.2 12 V16.4 M19.8 12 V15.2" stroke="#e2b965" strokeWidth="1.85" strokeLinecap="round" />
        </svg>
      );
    case 'guard_key':
      // Duty-room tagged brass key with lanyard ring
      return (
        <svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden="true">
          <circle cx="4.2" cy="8.5" r="2" stroke="#9ea6a0" strokeWidth="1.2" />
          <path
            d="M8.5 7.6 L11.5 10.6 L8.5 13.6 L5.5 10.6 Z"
            fill="#282012"
            stroke="#e4bd68"
            strokeWidth="1.65"
            strokeLinejoin="round"
          />
          <circle cx="8.5" cy="10.6" r="1.15" fill="#f3dea6" />
          <path d="M11.2 12.2 L20.4 18.8" stroke="#e4bd68" strokeWidth="2" strokeLinecap="round" />
          <path d="M15.8 15.6 L14.1 18 M18.3 17.4 L16.9 19.4" stroke="#e4bd68" strokeWidth="1.75" strokeLinecap="round" />
        </svg>
      );
    case 'main_key':
      // Heavy ceremonial prison main-gate warded brass key
      return (
        <svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden="true">
          <path
            d="M7.2 6.8 C9.8 6.8 11.4 8.7 11.4 12 C11.4 15.3 9.8 17.2 7.2 17.2 C4.5 17.2 3 15.1 3 12 C3 8.9 4.5 6.8 7.2 6.8 Z"
            fill="#2b2010"
            stroke="#ecc36a"
            strokeWidth="1.8"
          />
          <polygon points="7.2,9.3 9.4,12 7.2,14.7 5,12" fill="#111412" stroke="#b3883e" strokeWidth="1.1" />
          <line x1="11.4" y1="12" x2="21.4" y2="12" stroke="#ecc36a" strokeWidth="2.15" strokeLinecap="round" />
          <line x1="13.2" y1="10.2" x2="13.2" y2="13.8" stroke="#f9e6b4" strokeWidth="1.2" strokeLinecap="round" />
          <path d="M16.2 12 V16.8 H18.2 V14.6 H19.8 V16.8 H21 V12" stroke="#ecc36a" strokeWidth="1.55" strokeLinejoin="round" />
        </svg>
      );
    case 'master_key':
      // Forged hardened-steel twin-bitted master key
      return (
        <svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden="true">
          <polygon
            points="7.2,6.5 11.2,9.2 11.2,14.8 7.2,17.5 3.2,14.8 3.2,9.2"
            fill="#202624"
            stroke="#cfd7d2"
            strokeWidth="1.75"
            strokeLinejoin="round"
          />
          <circle cx="7.2" cy="12" r="1.9" fill="#101312" stroke="#7d8782" strokeWidth="1.1" />
          <line x1="11.2" y1="12" x2="21.2" y2="12" stroke="#cfd7d2" strokeWidth="2.1" strokeLinecap="round" />
          <path d="M16.2 8.8 V15.4 M19.4 9.5 V14.8" stroke="#e4ebe7" strokeWidth="1.7" strokeLinecap="round" />
        </svg>
      );
    case 'metal_sliver':
      return (
        <svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden="true">
          <path
            d="M4.2 18.8 L17.4 3.8 L20.4 6.2 L10.2 19.6 L6.8 18.2 Z"
            fill="#47504d"
            stroke="#dce3df"
            strokeWidth="1.45"
            strokeLinejoin="round"
          />
          <path d="M7.6 17.5 L18.4 5.5" stroke="#f5faf7" strokeWidth="1" strokeOpacity="0.78" strokeLinecap="round" />
          <path d="M12.5 14.2 L17.6 8.4" stroke="#242927" strokeWidth="0.95" strokeLinecap="round" />
        </svg>
      );
    case 'hook':
    case 'iron_hook':
      return (
        <svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden="true">
          <circle cx="11.2" cy="5.2" r="2.5" fill="#231a14" stroke="#e2a67a" strokeWidth="1.55" />
          <path
            d="M11.2 7.8 V14.4 C11.2 18.1 15.8 19.6 18.4 17.1 C20 15.5 19.6 12.7 17.5 11.7 L16.2 13.6"
            stroke="#d48958"
            strokeWidth="2.15"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <rect x="9.6" y="8.8" width="3.2" height="1.9" rx="0.5" fill="#5e4332" stroke="#e2a67a" strokeWidth="0.9" />
        </svg>
      );
    case 'note_pillow':
      return (
        <svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden="true">
          <path d="M4.8 3.6 H15.2 L19.4 7.8 V20.4 H4.8 Z" fill="#d5c6a1" stroke="#6b5c40" strokeWidth="1.45" strokeLinejoin="round" />
          <path d="M15.2 3.6 V7.8 H19.4" fill="#b3a178" stroke="#6b5c40" strokeWidth="1.15" strokeLinejoin="round" />
          <line x1="7.6" y1="9.6" x2="14.2" y2="9.6" stroke="#3c3323" strokeWidth="1.25" strokeLinecap="round" />
          <line x1="7.6" y1="12.6" x2="16.4" y2="12.6" stroke="#3c3323" strokeWidth="1.25" strokeLinecap="round" />
          {/* Tiny cipher symbols △ □ ○ */}
          <polygon points="8.6,15.2 9.8,17.4 7.4,17.4" stroke="#993224" strokeWidth="1.1" />
          <rect x="11.3" y="15.3" width="2.1" height="2.1" stroke="#993224" strokeWidth="1.1" />
          <circle cx="15.7" cy="16.3" r="1.1" stroke="#993224" strokeWidth="1.1" />
        </svg>
      );
    case 'breaker_map':
      return (
        <svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden="true">
          <rect x="3.5" y="4.5" width="17" height="15" rx="1" fill="#1a2829" stroke="#9ec4bd" strokeWidth="1.45" />
          <path d="M3.5 9.5 H20.5 M3.5 14.5 H20.5 M9.5 4.5 V19.5 M14.5 4.5 V19.5" stroke="#537876" strokeWidth="0.7" strokeOpacity="0.6" />
          <path d="M6.5 16.2 V11.5 H12.2 V8.2 H17.2" stroke="#e9c46a" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
          <circle cx="17.2" cy="8.2" r="1.6" fill="#d95341" stroke="#f9d8cf" strokeWidth="0.9" />
          <circle cx="6.5" cy="16.2" r="1.3" fill="#8ad49c" />
        </svg>
      );
    case 'mug':
      return (
        <svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden="true">
          <path d="M4.6 6.2 H15.8 V17.8 C15.8 18.8 15 19.6 14 19.6 H6.4 C5.4 19.6 4.6 18.8 4.6 17.8 Z" fill="#4f5652" stroke="#e0dacb" strokeWidth="1.55" strokeLinejoin="round" />
          <ellipse cx="10.2" cy="6.2" rx="5.6" ry="1.5" fill="#2c312e" stroke="#e0dacb" strokeWidth="1.35" />
          <path d="M15.8 8.8 H18.2 C20 8.8 20.2 15.2 18.2 15.2 H15.8" stroke="#e0dacb" strokeWidth="1.65" strokeLinecap="round" />
          <line x1="7.2" y1="9.2" x2="7.2" y2="16.8" stroke="#f4f2eb" strokeOpacity="0.4" strokeWidth="1.2" strokeLinecap="round" />
          <circle cx="12.6" cy="15.5" r="1.15" fill="#8f4a2e" />
        </svg>
      );
    case 'rope':
    case 'rope_hook':
      return (
        <svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden="true">
          <ellipse cx="10.5" cy="14.6" rx="6.5" ry="4.8" fill="#2b2419" stroke="#d4bd8a" strokeWidth="2.1" />
          <ellipse cx="10.5" cy="14.6" rx="3.5" ry="2.3" stroke="#998456" strokeWidth="1.4" />
          {/* Rope twist notches */}
          <path d="M5.6 12.6 L7.2 14.2 M9.8 10 L11.4 11.4 M14.2 16.6 L15.6 18" stroke="#665536" strokeWidth="1.1" strokeLinecap="round" />
          {itemId === 'rope_hook' && (
            <>
              <path d="M14.8 11.2 L18.6 5.2" stroke="#d99460" strokeWidth="2" strokeLinecap="round" />
              <path d="M15.8 6.4 C17.2 4.2 20.4 4.2 21.2 6.8 C21.6 8 20.6 9.2 19.3 9.2" stroke="#e8ad7c" strokeWidth="1.75" strokeLinecap="round" />
              <path d="M14.4 9.6 L17.2 11.2" stroke="#cbb584" strokeWidth="1.5" strokeLinecap="round" />
            </>
          )}
        </svg>
      );
    case 'rope_clip':
      return (
        <svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden="true">
          <path
            d="M12 3.8 C8.4 3.8 6.8 6.4 6.8 12 C6.8 17.6 8.6 20.2 12 20.2 C15.2 20.2 17.2 17.8 17.2 14.5"
            stroke="#deb968"
            strokeWidth="2.1"
            strokeLinecap="round"
          />
          <path d="M12 3.8 C15 3.8 17.2 5.8 17.2 8.4" stroke="#deb968" strokeWidth="2.1" strokeLinecap="round" />
          {/* Knurled spring gate sleeve */}
          <rect x="15.2" y="8.4" width="3.4" height="5.8" rx="1" fill="#464d49" stroke="#f0d99e" strokeWidth="1.2" />
          <line x1="15.6" y1="10.4" x2="18.2" y2="10.4" stroke="#b0a486" strokeWidth="0.85" />
          <line x1="15.6" y1="12.2" x2="18.2" y2="12.2" stroke="#b0a486" strokeWidth="0.85" />
        </svg>
      );
    case 'wire_cutter':
      return (
        <svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden="true">
          {/* Heavy bolt-cutter jaws */}
          <path d="M9.6 10.2 L7.8 5.4 L11.4 4.2 L12 8.8" fill="#5e6662" stroke="#dbe3de" strokeWidth="1.35" strokeLinejoin="round" />
          <path d="M14.4 10.2 L16.2 5.4 L12.6 4.2 L12 8.8" fill="#5e6662" stroke="#dbe3de" strokeWidth="1.35" strokeLinejoin="round" />
          {/* Dipped rust-red insulated grips */}
          <path d="M10.4 11.4 L5.4 19.6" stroke="#c7533b" strokeWidth="2.6" strokeLinecap="round" />
          <path d="M13.6 11.4 L18.6 19.6" stroke="#c7533b" strokeWidth="2.6" strokeLinecap="round" />
          <circle cx="12" cy="10.6" r="2.1" fill="#e5d3a8" stroke="#3b3121" strokeWidth="1" />
        </svg>
      );
    case 'pliers':
      return (
        <svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden="true">
          {/* Tapered needle-nose serrated jaws */}
          <path d="M10.6 11.2 L9.4 4.4 L11.8 4.4 L12 10.4" fill="#68726d" stroke="#dde4df" strokeWidth="1.3" strokeLinejoin="round" />
          <path d="M13.4 11.2 L14.6 4.4 L12.2 4.4 L12 10.4" fill="#68726d" stroke="#dde4df" strokeWidth="1.3" strokeLinejoin="round" />
          <path d="M10.8 12.2 C9.6 15.6 8.2 18 6.4 19.8" stroke="#b6bfba" strokeWidth="2.15" strokeLinecap="round" />
          <path d="M13.2 12.2 C14.4 15.6 15.8 18 17.6 19.8" stroke="#c77d4a" strokeWidth="2.15" strokeLinecap="round" />
          <circle cx="12" cy="11.6" r="1.9" fill="#e5d3a8" stroke="#362c1e" strokeWidth="0.95" />
        </svg>
      );
    case 'screwdriver':
      return (
        <svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden="true">
          <path
            d="M4.2 16.4 L8.4 12.2 L11.8 15.6 L7.6 19.8 C6.7 20.6 5.4 20.6 4.6 19.8 L4.2 19.4 C3.4 18.6 3.4 17.3 4.2 16.4 Z"
            fill="#9b6638"
            stroke="#e8c897"
            strokeWidth="1.4"
            strokeLinejoin="round"
          />
          <line x1="6.4" y1="16.8" x2="8.8" y2="14.4" stroke="#5c391c" strokeWidth="1" strokeLinecap="round" />
          {/* Brass ferrule + steel shaft + flathead tip */}
          <path d="M10.2 13.8 L11.6 12.4" stroke="#e2bb68" strokeWidth="2.8" strokeLinecap="round" />
          <line x1="11.8" y1="12.2" x2="18.2" y2="5.8" stroke="#d4dcd7" strokeWidth="1.9" strokeLinecap="round" />
          <path d="M17.8 6.2 L19.6 3.8 L20.4 4.6 L18 6.4 Z" fill="#eef4f0" stroke="#eef4f0" strokeWidth="0.8" />
        </svg>
      );
    case 'flashlight':
      return (
        <svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden="true">
          <path d="M4.2 15.4 L11.6 8 L16 12.4 L8.6 19.8 Z" fill="#3b4340" stroke="#d7d2c6" strokeWidth="1.45" strokeLinejoin="round" />
          <path d="M11.6 8 L15.4 4.2 L19.8 8.6 L16 12.4 Z" fill="#c79b4d" stroke="#f5e1ab" strokeWidth="1.35" strokeLinejoin="round" />
          <line x1="7.2" y1="14.6" x2="9.4" y2="16.8" stroke="#858e8a" strokeWidth="1" />
          <circle cx="10.4" cy="13.6" r="1.2" fill="#e8c474" />
          <path d="M18.6 4.2 L20.5 2.8 M20.6 6.8 L22.2 6.2" stroke="#f7e3a8" strokeWidth="1.25" strokeLinecap="round" />
        </svg>
      );
    case 'key_card':
      return (
        <svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden="true">
          <rect x="2.8" y="5.4" width="18.4" height="13.2" rx="1.6" fill="#d8d1c2" stroke="#4d5551" strokeWidth="1.45" />
          <rect x="2.8" y="8.4" width="18.4" height="2.8" fill="#202624" />
          <rect x="5.2" y="12.8" width="4.2" height="3.8" rx="0.5" fill="#7c8782" stroke="#424a46" strokeWidth="0.8" />
          <line x1="11.2" y1="13.8" x2="18.2" y2="13.8" stroke="#8c4e2d" strokeWidth="1.4" strokeLinecap="round" />
          <line x1="11.2" y1="16" x2="16.4" y2="16" stroke="#5d6661" strokeWidth="1.2" strokeLinecap="round" />
          <rect x="10.2" y="6.3" width="3.6" height="1.1" rx="0.5" fill="#464d49" />
        </svg>
      );
    case 'old_cloth':
      return (
        <svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden="true">
          <path
            d="M4.8 7.2 C8.8 5.2 14.8 8.8 19.2 6.8 L18.2 17.8 C14.2 16 9.2 19.2 5.6 17.2 Z"
            fill="#6f7368"
            stroke="#d2cebd"
            strokeWidth="1.45"
            strokeLinejoin="round"
          />
          <path d="M7.6 10.6 C10.6 9.6 13.8 11.8 16.4 10.6" stroke="#43473e" strokeWidth="1.05" strokeLinecap="round" />
          <path d="M8.2 14.2 C11 13.4 13.4 15.2 15.8 14" stroke="#43473e" strokeWidth="1.05" strokeLinecap="round" />
          <path d="M5.4 17.2 L4.4 19.2 M18 17.8 L19.2 19.4" stroke="#c7c3b2" strokeWidth="1" strokeLinecap="round" />
        </svg>
      );
    case 'spring':
      return (
        <svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden="true">
          <path d="M6.5 5.4 H17.5" stroke="#e4a472" strokeWidth="2.1" strokeLinecap="round" />
          <path d="M6.5 5.4 L17.5 9.2 M6.5 9.2 L17.5 13 M6.5 13 L17.5 16.8" stroke="#855131" strokeWidth="1.5" strokeLinecap="round" />
          <path d="M17.5 9.2 L6.5 9.2 M17.5 13 L6.5 13 M17.5 16.8 L6.5 16.8" stroke="#d99460" strokeWidth="2" strokeLinecap="round" />
          <path d="M6.5 16.8 L17.5 19.2 H6.5" stroke="#e4a472" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
  }
}

export function SoundIcon({ muted }: { muted: boolean }) {
  return (
    <svg viewBox="0 0 24 24" className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="1.65" aria-hidden="true">
      {/* Stepped machined horn speaker */}
      <path d="M3.8 9.2 H7.4 L12.8 4.8 V19.2 L7.4 14.8 H3.8 Z" fill="currentColor" fillOpacity="0.16" strokeLinejoin="round" />
      <line x1="7.4" y1="9.2" x2="7.4" y2="14.8" strokeOpacity="0.55" strokeWidth="1.1" />
      {muted ? (
        <>
          <path d="M16 9.2 L20.6 14.8 M20.6 9.2 L16 14.8" strokeLinecap="round" strokeWidth="1.8" />
        </>
      ) : (
        <>
          <path d="M15.8 8.6 C17.6 10.4 17.6 13.6 15.8 15.4" strokeLinecap="round" />
          <path d="M18.4 6.1 C21.3 9.2 21.3 14.8 18.4 17.9" strokeLinecap="round" strokeOpacity="0.72" />
        </>
      )}
    </svg>
  );
}

export function JournalIcon() {
  return (
    <svg viewBox="0 0 24 24" className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="1.65" aria-hidden="true">
      {/* Hardbound archival dossier ledger with brass clasp & bookmark */}
      <path d="M4.8 3.6 H17.2 C18.3 3.6 19.2 4.5 19.2 5.6 V18.6 C19.2 19.6 18.4 20.4 17.4 20.4 H4.8 Z" fill="currentColor" fillOpacity="0.14" strokeLinejoin="round" />
      <line x1="8.2" y1="3.6" x2="8.2" y2="20.4" strokeWidth="1.3" />
      <line x1="4.8" y1="7.5" x2="7.8" y2="7.5" strokeOpacity="0.55" strokeWidth="1.05" />
      <line x1="4.8" y1="16.5" x2="7.8" y2="16.5" strokeOpacity="0.55" strokeWidth="1.05" />
      <line x1="11" y1="8.8" x2="16.2" y2="8.8" strokeLinecap="round" strokeWidth="1.35" />
      <line x1="11" y1="12.2" x2="15.8" y2="12.2" strokeLinecap="round" strokeWidth="1.35" />
      <line x1="11" y1="15.6" x2="14.2" y2="15.6" strokeLinecap="round" strokeWidth="1.25" strokeOpacity="0.75" />
      {/* Brass side clasp */}
      <rect x="17.8" y="10.4" width="2.4" height="3.4" rx="0.5" fill="currentColor" fillOpacity="0.28" strokeWidth="1.15" />
    </svg>
  );
}

export function FlashlightIcon() {
  return (
    <svg viewBox="0 0 24 24" className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="1.65" aria-hidden="true">
      {/* Ribbed vintage metal torch with flared reflector & light rays */}
      <path d="M4.5 15.6 L11.4 8.7 L15.3 12.6 L8.4 19.5 Z" fill="currentColor" fillOpacity="0.15" strokeLinejoin="round" />
      <path d="M11.4 8.7 L14.8 5.2 L18.8 9.2 L15.3 12.6 Z" fill="currentColor" fillOpacity="0.24" strokeLinejoin="round" />
      <circle cx="9.8" cy="14.2" r="0.9" fill="currentColor" stroke="none" />
      <path d="M17.8 4.4 L19.8 2.8 M19.6 7.4 L21.8 6.8 M14.8 3.2 L15.4 1.4" strokeLinecap="round" strokeWidth="1.25" strokeOpacity="0.8" />
    </svg>
  );
}

export function PauseIcon() {
  return (
    <svg viewBox="0 0 24 24" className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="1.65" aria-hidden="true">
      {/* Twin beveled machined pause plates */}
      <rect x="6.5" y="5" width="3.8" height="14" rx="0.7" fill="currentColor" fillOpacity="0.22" strokeLinejoin="round" />
      <rect x="13.7" y="5" width="3.8" height="14" rx="0.7" fill="currentColor" fillOpacity="0.22" strokeLinejoin="round" />
    </svg>
  );
}

export function ChevronIcon({ up }: { up: boolean }) {
  return (
    <svg viewBox="0 0 24 24" className="w-3.5 h-3.5" fill="none" stroke="currentColor" strokeWidth="1.85" aria-hidden="true">
      <path d={up ? 'M5.5 15.2 L12 8.8 L18.5 15.2' : 'M5.5 8.8 L12 15.2 L18.5 8.8'} strokeLinecap="round" strokeLinejoin="round" />
      <path d={up ? 'M9 16.8 L12 13.8 L15 16.8' : 'M9 7.2 L12 10.2 L15 7.2'} strokeLinecap="round" strokeLinejoin="round" strokeOpacity="0.45" strokeWidth="1.2" />
    </svg>
  );
}

export function MapIcon({ className = 'w-4 h-4' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="1.65" aria-hidden="true">
      {/* Tri-fold cartographic parchment map with dashed route & pin */}
      <path d="M3.2 6.4 L9 4.2 L15 6.4 L20.8 4.2 V17.6 L15 19.8 L9 17.6 L3.2 19.8 Z" fill="currentColor" fillOpacity="0.14" strokeLinejoin="round" />
      <line x1="9" y1="4.2" x2="9" y2="17.6" strokeOpacity="0.7" strokeWidth="1.25" />
      <line x1="15" y1="6.4" x2="15" y2="19.8" strokeOpacity="0.7" strokeWidth="1.25" />
      <path d="M5.8 14.6 C7.6 13.8 10.2 10.2 12.2 11.4 C14.2 12.6 16.4 10.6 18.2 9.4" strokeDasharray="1.8 1.8" strokeWidth="1.15" strokeLinecap="round" />
      <circle cx="12" cy="11.2" r="1.15" fill="currentColor" stroke="none" />
    </svg>
  );
}

export function MusicIcon({ muted }: { muted: boolean }) {
  return (
    <svg viewBox="0 0 24 24" className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="1.65" aria-hidden="true">
      {/* Engraved double-beam musical note */}
      <path d="M9.4 17.4 V6.4 L19.2 4.2 V15.2" strokeLinecap="round" strokeLinejoin="round" />
      <line x1="9.4" y1="9.2" x2="19.2" y2="7" strokeWidth="1.2" strokeOpacity="0.72" />
      <ellipse cx="7" cy="17.6" rx="2.4" ry="1.85" transform="rotate(-18 7 17.6)" fill="currentColor" fillOpacity="0.24" />
      <ellipse cx="16.8" cy="15.5" rx="2.4" ry="1.85" transform="rotate(-18 16.8 15.5)" fill="currentColor" fillOpacity="0.24" />
      {muted && <line x1="3.4" y1="3.8" x2="20.6" y2="20.2" strokeLinecap="round" strokeWidth="1.85" />}
    </svg>
  );
}

export function HintIcon({ className = 'w-4 h-4' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="1.65" aria-hidden="true">
      {/* Vintage tungsten filament inspection bulb with brass screw base & micro rays */}
      <path
        d="M12 4.2 C8.8 4.2 6.6 6.5 6.6 9.4 C6.6 11.4 7.7 12.8 8.8 14 C9.3 14.5 9.5 15.1 9.5 15.8 H14.5 C14.5 15.1 14.7 14.5 15.2 14 C16.3 12.8 17.4 11.4 17.4 9.4 C17.4 6.5 15.2 4.2 12 4.2 Z"
        fill="currentColor"
        fillOpacity="0.16"
        strokeLinejoin="round"
      />
      {/* Internal tungsten filament */}
      <path d="M10.4 15.6 V11.4 L11.4 10 L12.6 11.4 L13.6 10 V15.6" strokeWidth="1.05" strokeOpacity="0.72" strokeLinecap="round" strokeLinejoin="round" />
      {/* Threaded brass socket */}
      <line x1="9.4" y1="18.2" x2="14.6" y2="18.2" strokeLinecap="round" />
      <line x1="10.4" y1="20.6" x2="13.6" y2="20.6" strokeLinecap="round" />
      {/* Subtle top illumination ticks */}
      <path d="M12 1.6 V2.6 M4.5 5.2 L5.4 5.9 M19.5 5.2 L18.6 5.9" strokeLinecap="round" strokeWidth="1.25" strokeOpacity="0.65" />
    </svg>
  );
}

export function ZoomInIcon({ className = 'w-4 h-4' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="1.65" aria-hidden="true">
      <circle cx="10.6" cy="10.6" r="6.6" fill="currentColor" fillOpacity="0.14" />
      <circle cx="10.6" cy="10.6" r="4.8" strokeOpacity="0.35" strokeWidth="0.95" />
      <path d="M15.6 15.6 L20.4 20.4" strokeLinecap="round" strokeWidth="2.1" />
      <path d="M10.6 7.8 V13.4 M7.8 10.6 H13.4" strokeLinecap="round" strokeWidth="1.65" />
    </svg>
  );
}

export function ZoomOutIcon({ className = 'w-4 h-4' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="1.65" aria-hidden="true">
      <circle cx="10.6" cy="10.6" r="6.6" fill="currentColor" fillOpacity="0.14" />
      <circle cx="10.6" cy="10.6" r="4.8" strokeOpacity="0.35" strokeWidth="0.95" />
      <path d="M15.6 15.6 L20.4 20.4" strokeLinecap="round" strokeWidth="2.1" />
      <path d="M7.8 10.6 H13.4" strokeLinecap="round" strokeWidth="1.65" />
    </svg>
  );
}

export function RetryIcon({ className = 'w-4 h-4' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="1.75" aria-hidden="true">
      <path d="M4.2 12 A7.8 7.8 0 1 1 6.8 17.8" strokeLinecap="round" />
      <path d="M4.2 7.2 V12.2 H9.2" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="12" cy="12" r="1.4" fill="currentColor" fillOpacity="0.55" stroke="none" />
    </svg>
  );
}

export function CompassNeedleIcon({ className = 'w-3.5 h-3.5' }: { className?: string }) {
  return (
    <svg viewBox="0 0 16 16" className={className} fill="none" aria-hidden="true">
      <polygon points="8,5.1 14.5,8 8,10.9" fill="#e2b96a" fillOpacity="0.36" stroke="#e2b96a" strokeWidth="1.15" strokeLinejoin="round" />
      <polygon points="8,5.1 1.5,8 8,10.9" fill="#232825" stroke="#8f7850" strokeWidth="1.1" strokeLinejoin="round" />
      <circle cx="8" cy="8" r="1.4" fill="#faf0cf" stroke="#5c4724" strokeWidth="0.6" />
    </svg>
  );
}

export function EscapementIcon({ className = 'w-4 h-4' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="1.55" aria-hidden="true">
      <circle cx="12" cy="12" r="6.4" fill="currentColor" fillOpacity="0.12" />
      <circle cx="12" cy="12" r="2.5" strokeWidth="1.35" />
      <circle cx="12" cy="12" r="0.9" fill="currentColor" stroke="none" />
      {[0, 90, 180, 270].map((deg) => (
        <line
          key={`sp-${deg}`}
          x1="12"
          y1="5.8"
          x2="12"
          y2="9.4"
          strokeOpacity="0.55"
          strokeWidth="1.1"
          transform={`rotate(${deg} 12 12)`}
        />
      ))}
      {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
        <path
          key={deg}
          d="M11.2 5.4 L12.4 2.4 L13.4 5.4"
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth="1.3"
          transform={`rotate(${deg} 12 12)`}
        />
      ))}
    </svg>
  );
}

export function BackArrowIcon({ className = 'w-4 h-4' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="1.75" aria-hidden="true">
      <path d="M19.5 12 H5" strokeLinecap="round" />
      <path d="M11.2 5.8 L4.8 12 L11.2 18.2" strokeLinecap="round" strokeLinejoin="round" />
      <line x1="19.5" y1="9" x2="19.5" y2="15" strokeLinecap="round" strokeOpacity="0.55" strokeWidth="1.3" />
    </svg>
  );
}

export function CheckSealIcon({ className = 'w-3.5 h-3.5' }: { className?: string }) {
  return (
    <svg viewBox="0 0 16 16" className={className} fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
      <polygon points="8,1.4 14.6,8 8,14.6 1.4,8" fill="currentColor" fillOpacity="0.16" strokeWidth="1.15" />
      <path d="M4.8 8.2 L7 10.4 L11.4 5.8" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.65" />
    </svg>
  );
}

export function MagnifierIcon({ className = 'w-4 h-4' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="1.65" aria-hidden="true">
      <circle cx="10.8" cy="10.8" r="6.6" fill="currentColor" fillOpacity="0.14" />
      <path d="M8.2 8.2 C9.2 7.2 10.6 6.8 12 7.1" strokeLinecap="round" strokeWidth="1.1" strokeOpacity="0.65" />
      <path d="M15.8 15.8 L20.4 20.4" strokeLinecap="round" strokeWidth="2.1" />
    </svg>
  );
}

export function TargetReticleIcon({ className = 'w-4 h-4' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="1.65" aria-hidden="true">
      <polygon points="12,7.2 16.8,12 12,16.8 7.2,12" fill="currentColor" fillOpacity="0.18" strokeLinejoin="round" />
      <circle cx="12" cy="12" r="1.3" fill="currentColor" stroke="none" />
      <path d="M12 2.4 V5.6 M12 18.4 V21.6 M2.4 12 H5.6 M18.4 12 H21.6" strokeLinecap="round" />
    </svg>
  );
}

export function ExitDoorIcon({ className = 'w-5 h-5' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="1.65" aria-hidden="true">
      <path d="M10.5 20 H5.2 C4.5 20 4 19.5 4 18.8 V5.2 C4 4.5 4.5 4 5.2 4 H10.5" strokeLinecap="round" />
      <path d="M15.4 16.6 L20 12 L15.4 7.4" strokeLinecap="round" strokeLinejoin="round" />
      <line x1="9.2" y1="12" x2="19.6" y2="12" strokeLinecap="round" />
    </svg>
  );
}

export function ExportIcon({ className = 'w-4 h-4' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="1.65" aria-hidden="true">
      <path d="M12 3.5 V14.6" strokeLinecap="round" />
      <path d="M8.2 11 L12 14.8 L15.8 11" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M4.2 15.8 V19 C4.2 19.8 4.8 20.4 5.6 20.4 H18.4 C19.2 20.4 19.8 19.8 19.8 19 V15.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function Cube3DIcon({ className = 'w-3.5 h-3.5' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="1.65" aria-hidden="true">
      <path d="M12 2.8 L20 7.4 V16.6 L12 21.2 L4 16.6 V7.4 Z" fill="currentColor" fillOpacity="0.14" strokeLinejoin="round" />
      <path d="M12 21.2 V12 M20 7.4 L12 12 L4 7.4" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function PlayTriangleIcon({ className = 'w-3.5 h-3.5' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="1.65" aria-hidden="true">
      <polygon points="7.5,5 19.2,12 7.5,19" fill="currentColor" fillOpacity="0.28" strokeLinejoin="round" />
    </svg>
  );
}

export function PlusGlyphIcon({ className = 'w-3.5 h-3.5' }: { className?: string }) {
  return (
    <svg viewBox="0 0 16 16" className={className} fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true">
      <line x1="8" y1="3" x2="8" y2="13" strokeLinecap="round" />
      <line x1="3" y1="8" x2="13" y2="8" strokeLinecap="round" />
    </svg>
  );
}

export function MinusGlyphIcon({ className = 'w-3.5 h-3.5' }: { className?: string }) {
  return (
    <svg viewBox="0 0 16 16" className={className} fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true">
      <line x1="3" y1="8" x2="13" y2="8" strokeLinecap="round" />
    </svg>
  );
}

export function LoadingEscapementSvg({
  error = false,
  className = 'w-10 h-10',
}: {
  error?: boolean;
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 48 48"
      className={`${className} ${error ? 'text-[#e3876b]' : 'text-[#e2b969] animate-spin'}`}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      aria-hidden="true"
    >
      <circle cx="24" cy="24" r="20" strokeOpacity="0.22" />
      <circle cx="24" cy="24" r="14.5" strokeDasharray="3 4" strokeOpacity="0.48" strokeWidth="1.2" />
      {[0, 90, 180, 270].map((deg) => (
        <line
          key={deg}
          x1="24"
          y1="3.5"
          x2="24"
          y2="7.5"
          strokeOpacity="0.6"
          strokeWidth="1.3"
          transform={`rotate(${deg} 24 24)`}
        />
      ))}
      {error ? (
        <>
          <line x1="24" y1="14.5" x2="24" y2="26.5" strokeWidth="2.4" strokeLinecap="round" />
          <circle cx="24" cy="31.5" r="1.5" fill="currentColor" stroke="none" />
        </>
      ) : (
        <>
          <path d="M24 4 A20 20 0 0 1 44 24" strokeLinecap="round" strokeWidth="2.3" />
          <polygon points="24,15.5 27.8,24 24,32.5 20.2,24" fill="currentColor" fillOpacity="0.24" strokeWidth="1.3" />
          <circle cx="24" cy="24" r="1.8" fill="#faf0cf" stroke="none" />
        </>
      )}
    </svg>
  );
}

export function CampaignItemIconSvg({ itemId, className = 'w-5 h-5' }: { itemId: string; className?: string }) {
  const id = itemId.toLowerCase();

  // Square gas/air valve key (e.g. crew_valve_key)
  if (id.includes('valve_key')) {
    return (
      <svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden="true">
        <path d="M5 7.5 H19" stroke="#d9b364" strokeWidth="2.4" strokeLinecap="round" />
        <path d="M12 7.5 V17.5" stroke="#d9b364" strokeWidth="2.2" strokeLinecap="round" />
        <rect x="9.2" y="16" width="5.6" height="4.2" rx="0.6" fill="#2c2418" stroke="#f0d592" strokeWidth="1.4" />
        <circle cx="12" cy="7.5" r="1.2" fill="#faf0d2" />
      </svg>
    );
  }

  // Warded keys (archive_key, dock_key_alpha/beta, kitchen_boltkey, cell_bypass_key)
  if (id.includes('key')) {
    const isSteel = id.includes('bypass') || id.includes('beta');
    const primary = isSteel ? '#cfd8d3' : '#e4bc66';
    const inner = isSteel ? '#6f7a75' : '#967134';
    return (
      <svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden="true">
        <circle cx="7.2" cy="12" r="4.3" fill="#181c19" stroke={primary} strokeWidth="1.85" />
        <polygon points="7.2,9.7 9.2,12 7.2,14.3 5.2,12" stroke={inner} strokeWidth="1.05" />
        <line x1="11.5" y1="12" x2="21.2" y2="12" stroke={primary} strokeWidth="2.05" strokeLinecap="round" />
        <path d="M16.5 12 V16.4 H18.4 V14.6 H20.2 V16.2" stroke={primary} strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    );
  }

  // Heavy pipe wrench / box wrench (sewer_wrench, tail_bolt_wrench)
  if (id.includes('wrench')) {
    return (
      <svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden="true">
        <path
          d="M14.6 5.2 C16.6 4.4 19 5.3 19.8 7.3 C20.4 8.9 19.8 10.8 18.4 11.7 L16.2 9.5 L14.4 11.3 L16.6 13.5 C15.2 14.3 13.4 14.1 12.2 13 L6.8 18.4 C5.9 19.3 4.5 19.3 3.8 18.6 C3.1 17.9 3.1 16.5 4 15.6 L9.4 10.2 C8.8 8.2 10.1 6.1 12.2 5.6 L14.1 7.5 L15.9 5.7 Z"
          fill="#353d3a"
          stroke="#cfd7d2"
          strokeWidth="1.45"
          strokeLinejoin="round"
        />
        <circle cx="5.4" cy="17.2" r="1.05" fill="#d97a54" />
      </svg>
    );
  }

  // Industrial red cast-iron valve wheel (valve_handle)
  if (id.includes('valve') || id.includes('wheel')) {
    return (
      <svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden="true">
        <circle cx="12" cy="12" r="7.8" fill="#2a1613" fillOpacity="0.45" stroke="#d86446" strokeWidth="2.2" />
        <line x1="12" y1="4.4" x2="12" y2="19.6" stroke="#d86446" strokeWidth="1.65" />
        <line x1="4.4" y1="12" x2="19.6" y2="12" stroke="#d86446" strokeWidth="1.65" />
        <circle cx="12" cy="12" r="2.7" fill="#2b241c" stroke="#edd49c" strokeWidth="1.35" />
        <circle cx="12" cy="12" r="0.9" fill="#faf0d2" />
      </svg>
    );
  }

  // High-amp ceramic fuse / power cell (pump_fuse)
  if (id.includes('fuse') || id.includes('battery') || id.includes('power') || id.includes('breaker')) {
    return (
      <svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden="true">
        <rect x="6.5" y="3.5" width="11" height="3.2" rx="0.8" fill="#b89048" stroke="#f0d592" strokeWidth="1.1" />
        <rect x="6.5" y="17.3" width="11" height="3.2" rx="0.8" fill="#b89048" stroke="#f0d592" strokeWidth="1.1" />
        <rect x="7.5" y="6.7" width="9" height="10.6" fill="#202a25" stroke="#8ec79a" strokeWidth="1.4" />
        <path d="M12.8 8.2 L9.8 12.2 H12.4 L11.2 15.8 L14.4 11.6 H11.8 Z" fill="#f3d682" />
      </svg>
    );
  }

  // Masonry cold chisel (masonry_chisel)
  if (id.includes('chisel')) {
    return (
      <svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden="true">
        <path d="M16.2 4.4 L19.6 7.8 L9.8 17.6 L4.6 19.4 L6.4 14.2 Z" fill="#4e5753" stroke="#d8e0db" strokeWidth="1.5" strokeLinejoin="round" />
        <line x1="14.2" y1="6.4" x2="17.6" y2="9.8" stroke="#b5834a" strokeWidth="1.35" />
        <line x1="8.6" y1="15.4" x2="14.8" y2="9.2" stroke="#eef4f0" strokeOpacity="0.6" strokeWidth="1" />
      </svg>
    );
  }

  // Shutter / winch rotary crank (shutter_crank, winch_crank)
  if (id.includes('crank')) {
    return (
      <svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden="true">
        <path d="M4.5 17.5 H10.2 L13.8 7.5 H19.5" stroke="#cdd6d0" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" />
        <rect x="16.4" y="5.7" width="4.4" height="3.6" rx="1.2" fill="#9a6439" stroke="#e8c896" strokeWidth="1.15" />
        <circle cx="5.2" cy="17.5" r="2.2" fill="#242a27" stroke="#d9b264" strokeWidth="1.4" />
      </svg>
    );
  }

  // Forged manhole / coupling hook (alley_hook, coupling_hook)
  if (id.includes('hook')) {
    return (
      <svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden="true">
        <circle cx="7.4" cy="6.6" r="2.6" fill="#241c15" stroke="#e2a67a" strokeWidth="1.55" />
        <path d="M9.4 8.6 L16.2 15.4 C17.8 17 16.6 19.8 14.2 19.6 C12.4 19.4 11.4 18 11.8 16.4" stroke="#d48958" strokeWidth="2.15" strokeLinecap="round" />
      </svg>
    );
  }

  // Cargo cord utility knife (cargo_knife)
  if (id.includes('knife') || id.includes('blade')) {
    return (
      <svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden="true">
        <path d="M11.4 10.6 L19.6 4.4 C20 8.2 18.2 11.4 14.4 13.6 Z" fill="#636e69" stroke="#e4ebe7" strokeWidth="1.4" strokeLinejoin="round" />
        <path d="M4.2 17.4 L10.8 10.8 L13.8 13.8 L7.2 20.4 Z" fill="#8f5c35" stroke="#e6c38e" strokeWidth="1.4" strokeLinejoin="round" />
        <circle cx="9.2" cy="15.4" r="0.9" fill="#f3e0b2" />
      </svg>
    );
  }

  // Heavy container seal bolt-cutter (seal_cutter)
  if (id.includes('cutter')) {
    return (
      <svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden="true">
        <path d="M9.6 10.2 L7.8 5.2 L11.4 4.2 L12 8.8" fill="#5e6662" stroke="#dce3de" strokeWidth="1.35" strokeLinejoin="round" />
        <path d="M14.4 10.2 L16.2 5.2 L12.6 4.2 L12 8.8" fill="#5e6662" stroke="#dce3de" strokeWidth="1.35" strokeLinejoin="round" />
        <path d="M10.4 11.4 L5.4 19.6" stroke="#c9543c" strokeWidth="2.5" strokeLinecap="round" />
        <path d="M13.6 11.4 L18.6 19.6" stroke="#c9543c" strokeWidth="2.5" strokeLinecap="round" />
        <circle cx="12" cy="10.6" r="2" fill="#e5d3a8" stroke="#362c1e" strokeWidth="0.95" />
      </svg>
    );
  }

  // Maritime mooring rope coil (mooring_rope)
  if (id.includes('rope') || id.includes('cable')) {
    return (
      <svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden="true">
        <ellipse cx="12" cy="12.5" rx="7.2" ry="5.2" fill="#2b2419" stroke="#d8c08c" strokeWidth="2.1" />
        <ellipse cx="12" cy="12.5" rx="3.8" ry="2.5" stroke="#998456" strokeWidth="1.35" />
        <path d="M16.5 16.5 L20 19.5" stroke="#d8c08c" strokeWidth="2" strokeLinecap="round" />
      </svg>
    );
  }

  // Security access card / rooftop pass (precinct_card, rooftop_pass)
  if (id.includes('card') || id.includes('pass') || id.includes('badge') || id.includes('permit')) {
    return (
      <svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden="true">
        <rect x="2.8" y="5.4" width="18.4" height="13.2" rx="1.6" fill="#d8d1c2" stroke="#4f5754" strokeWidth="1.45" />
        <rect x="2.8" y="8.4" width="18.4" height="2.8" fill="#232a28" />
        <rect x="5.4" y="13.2" width="5.2" height="2.6" rx="0.4" fill="#b46a3f" />
        <line x1="12.6" y1="14.5" x2="18.2" y2="14.5" stroke="#66706b" strokeWidth="1.4" strokeLinecap="round" />
      </svg>
    );
  }

  // Crowbar / railway switch lever bar (storage_crowbar, switch_lever_bar)
  if (id.includes('bar') || id.includes('crow') || id.includes('lever') || id.includes('handle')) {
    return (
      <svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden="true">
        <path d="M5.4 18.8 L15.4 8.8 C16.8 7.4 18.8 7.2 20 8.6" stroke="#c8d2cc" strokeWidth="2.3" strokeLinecap="round" />
        <path d="M4.2 17.6 L7.2 20.6" stroke="#cc6144" strokeWidth="2.4" strokeLinecap="round" />
        <path d="M18.8 6.4 L20.6 8.2" stroke="#e8b86d" strokeWidth="1.4" strokeLinecap="round" />
      </svg>
    );
  }

  // Fallback: riveted archival evidence dossier case
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden="true">
      <rect x="4" y="6.2" width="16" height="13.2" rx="1.4" fill="#242b27" stroke="#d4af68" strokeWidth="1.6" />
      <path d="M9 6.2 V4.5 C9 4 9.4 3.6 10 3.6 H14 C14.6 3.6 15 4 15 4.5 V6.2" stroke="#d4af68" strokeWidth="1.4" />
      <line x1="4" y1="11.2" x2="20" y2="11.2" stroke="#856e43" strokeWidth="1.15" />
      <rect x="10.4" y="10" width="3.2" height="2.8" rx="0.5" fill="#e6c478" />
    </svg>
  );
}

export function RelicIconSvg({
  shape,
  className = 'w-6 h-6',
}: {
  shape: 'watch' | 'plaque' | 'seal' | 'badge' | 'tag' | 'compass';
  className?: string;
}) {
  switch (shape) {
    case 'watch':
      return (
        <svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden="true">
          {/* Chain bail & crown */}
          <circle cx="12" cy="3.6" r="1.6" stroke="#e4bc66" strokeWidth="1.25" />
          <rect x="10.6" y="5.1" width="2.8" height="1.7" rx="0.4" fill="#c99e50" />
          {/* Pocket watch brass bezel & engraved dial */}
          <circle cx="12" cy="13.8" r="7.2" fill="#231c11" stroke="#e6be68" strokeWidth="1.75" />
          <circle cx="12" cy="13.8" r="5.1" stroke="#967438" strokeWidth="0.9" strokeDasharray="1.3 1.8" />
          <path d="M12 13.8 V9.9 M12 13.8 L15.2 15.2" stroke="#faf0ce" strokeWidth="1.5" strokeLinecap="round" />
          <circle cx="12" cy="13.8" r="1" fill="#e6be68" />
        </svg>
      );
    case 'plaque':
      return (
        <svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden="true">
          <ellipse cx="12" cy="12" rx="9.2" ry="6.4" fill="#1b2b26" stroke="#dfb25c" strokeWidth="1.75" />
          <ellipse cx="12" cy="12" rx="7.1" ry="4.5" stroke="#7c968b" strokeWidth="0.9" />
          <circle cx="4.8" cy="12" r="0.8" fill="#f0d592" />
          <circle cx="19.2" cy="12" r="0.8" fill="#f0d592" />
          <line x1="7.8" y1="10.4" x2="16.2" y2="10.4" stroke="#f2e4bd" strokeWidth="1.4" strokeLinecap="round" />
          <line x1="9.2" y1="13.6" x2="14.8" y2="13.6" stroke="#a6cdb8" strokeWidth="1.35" strokeLinecap="round" />
        </svg>
      );
    case 'seal':
      return (
        <svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden="true">
          <circle cx="12" cy="5.4" r="2.2" fill="#a87c39" stroke="#f2d692" strokeWidth="1.25" />
          <path d="M10.4 7.4 L9.4 12.2 H14.6 L13.6 7.4 Z" fill="#c49446" stroke="#f2d692" strokeWidth="1.2" strokeLinejoin="round" />
          <rect x="6" y="12.2" width="12" height="3.8" rx="0.9" fill="#daa855" stroke="#faecc4" strokeWidth="1.25" />
          <path d="M4.8 16 H19.2 V18.6 C19.2 19.3 18.6 19.8 17.8 19.8 H6.2 C5.4 19.8 4.8 19.3 4.8 18.6 Z" fill="#8f3628" stroke="#d8826e" strokeWidth="0.95" />
        </svg>
      );
    case 'badge':
      return (
        <svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden="true">
          <path
            d="M12 2.8 L19.2 6.2 V12.4 C19.2 16.8 15.9 20 12 21.2 C8.1 20 4.8 16.8 4.8 12.4 V6.2 Z"
            fill="#1f272d"
            stroke="#e2bc68"
            strokeWidth="1.75"
            strokeLinejoin="round"
          />
          <path
            d="M12 4.8 L17.4 7.4 V12.2 C17.4 15.5 14.9 18 12 19.1 C9.1 18 6.6 15.5 6.6 12.2 V7.4 Z"
            stroke="#8a7242"
            strokeWidth="0.8"
          />
          <polygon points="12,7.6 13.3,10.4 16.4,10.8 14.1,12.9 14.7,15.9 12,14.4 9.3,15.9 9.9,12.9 7.6,10.8 10.7,10.4" fill="#f0d384" />
        </svg>
      );
    case 'tag':
      return (
        <svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden="true">
          <path d="M4.4 6.8 H14.8 L20.2 12 L14.8 17.2 H4.4 Z" fill="#29231a" stroke="#e2b660" strokeWidth="1.7" strokeLinejoin="round" />
          <circle cx="15.4" cy="12" r="1.65" fill="#111412" stroke="#f5dfa6" strokeWidth="1.15" />
          <path d="M17.2 11.4 C19.4 10.6 21 8.8 21.2 6.8" stroke="#c8b07e" strokeWidth="1.2" strokeLinecap="round" />
          <line x1="7" y1="10.4" x2="12.2" y2="10.4" stroke="#e0d0a8" strokeWidth="1.35" strokeLinecap="round" />
          <line x1="7" y1="13.6" x2="11.2" y2="13.6" stroke="#b5a47f" strokeWidth="1.3" strokeLinecap="round" />
        </svg>
      );
    case 'compass':
      return (
        <svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden="true">
          <circle cx="12" cy="12" r="8.2" fill="#18201e" stroke="#e4bc68" strokeWidth="1.75" />
          <circle cx="12" cy="12" r="5.8" stroke="#7d6a46" strokeWidth="0.85" strokeDasharray="1.8 1.8" />
          <polygon points="12,5.6 14.2,12 12,12" fill="#d9533f" stroke="#f5e0a8" strokeWidth="0.85" strokeLinejoin="round" />
          <polygon points="12,5.6 9.8,12 12,12" fill="#a83a2a" stroke="#f5e0a8" strokeWidth="0.85" strokeLinejoin="round" />
          <polygon points="12,18.4 14.2,12 9.8,12" fill="#3a4540" stroke="#c9b484" strokeWidth="0.95" strokeLinejoin="round" />
          <circle cx="12" cy="12" r="1.45" fill="#faf0cf" />
        </svg>
      );
  }
}

export function AutoPlayIcon({ active = false, className = 'w-4 h-4' }: { active?: boolean; className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="1.65" aria-hidden="true">
      {/* Clockwork bezel with 4 cardinal ticks */}
      <circle cx="12" cy="12" r="8.4" fill="currentColor" fillOpacity={active ? '0.18' : '0.1'} strokeDasharray={active ? 'none' : '3.2 2.2'} />
      {[0, 90, 180, 270].map((deg) => (
        <line
          key={deg}
          x1="12"
          y1="2.2"
          x2="12"
          y2="4.2"
          strokeLinecap="round"
          strokeWidth="1.3"
          transform={`rotate(${deg} 12 12)`}
        />
      ))}
      {active ? (
        <>
          <rect x="8.8" y="8.4" width="2.4" height="7.2" rx="0.5" fill="currentColor" stroke="none" />
          <rect x="12.8" y="8.4" width="2.4" height="7.2" rx="0.5" fill="currentColor" stroke="none" />
        </>
      ) : (
        <polygon points="10,8.2 16.6,12 10,15.8" fill="currentColor" stroke="none" />
      )}
    </svg>
  );
}

/** Stacked 1984 archival chapter dossier index icon */
export function ChaptersIcon({ className = 'w-4 h-4' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      className={className}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.55"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {/* Back stepped dossier tabs */}
      <path d="M5.5 7.2 V5.4 C5.5 4.7 6 4.2 6.7 4.2 H11.2 L12.8 5.8 H18.3 C19 5.8 19.5 6.3 19.5 7 V8.4" opacity="0.72" />
      {/* Front bound folio */}
      <rect x="3.5" y="7.8" width="17" height="12.2" rx="1.2" fill="currentColor" fillOpacity="0.12" />
      {/* Spine binding rivets & engraved chapter bars */}
      <line x1="7.2" y1="7.8" x2="7.2" y2="20" strokeWidth="1.2" opacity="0.7" />
      <line x1="10" y1="11.5" x2="17.2" y2="11.5" strokeWidth="1.35" />
      <line x1="10" y1="14.5" x2="15.8" y2="14.5" strokeWidth="1.2" opacity="0.82" />
      <line x1="10" y1="17.2" x2="13.8" y2="17.2" strokeWidth="1.1" opacity="0.65" />
    </svg>
  );
}

/** Crisp engraved close cross icon */
export function CloseIcon({ className = 'w-4 h-4' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      className={className}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      aria-hidden="true"
    >
      <path d="M6.5 6.5 L17.5 17.5 M17.5 6.5 L6.5 17.5" />
    </svg>
  );
}

/** Bespoke engraved architectural silhouette emblem for each of the 7 campaign chapters */
export function ChapterThemeEmblemSvg({
  theme,
  className = 'w-16 h-11',
}: {
  theme: 'prison' | 'sewer' | 'town' | 'precinct' | 'train' | 'dock' | 'archive';
  className?: string;
}) {
  switch (theme) {
    case 'prison':
      return (
        <svg viewBox="0 0 64 44" className={className} fill="none" aria-hidden="true">
          <rect x="2" y="2" width="60" height="40" fill="#131715" stroke="#806841" strokeWidth="1" />
          <path d="M12 36 V16 C12 9 20 7 32 7 C44 7 52 9 52 16 V36" stroke="#cfa45c" strokeWidth="1.4" />
          {[20, 26, 32, 38, 44].map((x) => (
            <line key={x} x1={x} y1="9" x2={x} y2="36" stroke="#a68c5c" strokeWidth="1.25" />
          ))}
          <line x1="12" y1="22" x2="52" y2="22" stroke="#d8b56c" strokeWidth="1.15" />
          <line x1="8" y1="36" x2="56" y2="36" stroke="#7c6844" strokeWidth="1.2" />
        </svg>
      );
    case 'sewer':
      return (
        <svg viewBox="0 0 64 44" className={className} fill="none" aria-hidden="true">
          <rect x="2" y="2" width="60" height="40" fill="#111716" stroke="#62786d" strokeWidth="1" />
          <path d="M10 34 C10 14 20 8 32 8 C44 8 54 14 54 34" stroke="#88b5a0" strokeWidth="1.5" />
          <path d="M18 34 C18 20 24 15 32 15 C40 15 46 20 46 34" stroke="#5c7d6e" strokeWidth="1.1" strokeDasharray="2 2" />
          <path d="M10 33 Q18 30 26 33 T42 33 T54 33" stroke="#9ec9b8" strokeWidth="1.25" />
          <path d="M14 37 Q22 35 30 37 T46 37 T52 37" stroke="#6d9987" strokeWidth="1" />
        </svg>
      );
    case 'town':
      return (
        <svg viewBox="0 0 64 44" className={className} fill="none" aria-hidden="true">
          <rect x="2" y="2" width="60" height="40" fill="#141715" stroke="#85704a" strokeWidth="1" />
          {/* Moon & coastal fog */}
          <circle cx="49" cy="11" r="3.4" stroke="#e4c680" strokeWidth="1.1" fill="#e4c680" fillOpacity="0.16" />
          {/* Abandoned town gabled roofs & streetlamp */}
          <path d="M8 36 V21 L18 13 L28 21 V36" stroke="#cfa560" strokeWidth="1.35" strokeLinejoin="round" />
          <path d="M28 36 V18 L39 11 L50 18 V36" stroke="#a68a58" strokeWidth="1.25" strokeLinejoin="round" />
          <rect x="15" y="24" width="6" height="6" stroke="#dfc17d" strokeWidth="1" />
          <line x1="55" y1="36" x2="55" y2="17" stroke="#c8a86b" strokeWidth="1.2" />
          <path d="M55 17 H51.5" stroke="#c8a86b" strokeWidth="1.2" />
          <circle cx="51.5" cy="19" r="1.4" fill="#f0d28b" />
          <line x1="6" y1="36" x2="58" y2="36" stroke="#7d6c4d" strokeWidth="1.1" />
        </svg>
      );
    case 'precinct':
      return (
        <svg viewBox="0 0 64 44" className={className} fill="none" aria-hidden="true">
          <rect x="2" y="2" width="60" height="40" fill="#131618" stroke="#6f7782" strokeWidth="1" />
          <polygon points="10,16 32,7 54,16" stroke="#c7b07c" strokeWidth="1.35" strokeLinejoin="round" fill="#c7b07c" fillOpacity="0.08" />
          {[16, 24, 32, 40, 48].map((x) => (
            <line key={x} x1={x} y1="16" x2={x} y2="35" stroke="#9aa5b0" strokeWidth="1.3" />
          ))}
          <line x1="8" y1="35" x2="56" y2="35" stroke="#c7b07c" strokeWidth="1.4" />
          <line x1="12" y1="38" x2="52" y2="38" stroke="#788088" strokeWidth="1" />
        </svg>
      );
    case 'train':
      return (
        <svg viewBox="0 0 64 44" className={className} fill="none" aria-hidden="true">
          <rect x="2" y="2" width="60" height="40" fill="#151513" stroke="#856544" strokeWidth="1" />
          {/* Freight boxcar & rails */}
          <rect x="9" y="13" width="46" height="17" rx="1" stroke="#d5a662" strokeWidth="1.4" fill="#d5a662" fillOpacity="0.08" />
          <line x1="21" y1="13" x2="21" y2="30" stroke="#997748" strokeWidth="1.1" />
          <line x1="43" y1="13" x2="43" y2="30" stroke="#997748" strokeWidth="1.1" />
          <rect x="26" y="16.5" width="12" height="13.5" stroke="#e4c27d" strokeWidth="1.15" />
          <circle cx="17" cy="33.5" r="3" stroke="#c9a468" strokeWidth="1.3" />
          <circle cx="47" cy="33.5" r="3" stroke="#c9a468" strokeWidth="1.3" />
          <line x1="6" y1="37" x2="58" y2="37" stroke="#847052" strokeWidth="1.2" />
        </svg>
      );
    case 'dock':
      return (
        <svg viewBox="0 0 64 44" className={className} fill="none" aria-hidden="true">
          <rect x="2" y="2" width="60" height="40" fill="#111618" stroke="#647882" strokeWidth="1" />
          {/* Harbor gantry crane & shipping containers */}
          <path d="M12 34 L19 11 L26 34 M10 11 H48 L43 16" stroke="#c9ad74" strokeWidth="1.35" strokeLinejoin="round" />
          <line x1="42" y1="16" x2="42" y2="23" stroke="#9ab0ba" strokeWidth="1.1" />
          <rect x="34" y="24" width="16" height="9" stroke="#85a4b2" strokeWidth="1.25" fill="#85a4b2" fillOpacity="0.1" />
          <path d="M6 37 Q14 35 22 37 T38 37 T58 37" stroke="#789aa8" strokeWidth="1.15" />
        </svg>
      );
    case 'archive':
      return (
        <svg viewBox="0 0 64 44" className={className} fill="none" aria-hidden="true">
          <rect x="2" y="2" width="60" height="40" fill="#161411" stroke="#b38744" strokeWidth="1.1" />
          {/* Vault ring with 6 relic sockets */}
          <circle cx="32" cy="22" r="13.5" stroke="#e3bc6b" strokeWidth="1.35" />
          <circle cx="32" cy="22" r="8.2" stroke="#9e7b3f" strokeWidth="1" strokeDasharray="2 2" />
          <polygon points="32,15.5 35.5,22 32,28.5 28.5,22" stroke="#f4d892" strokeWidth="1.15" fill="#e6be6c" fillOpacity="0.22" />
          {[0, 60, 120, 180, 240, 300].map((deg) => (
            <circle
              key={deg}
              cx="32"
              cy="8.5"
              r="1.35"
              fill="#ecc876"
              transform={`rotate(${deg} 32 22)`}
            />
          ))}
        </svg>
      );
  }
}


export const PulseIcon: React.FC<{ className?: string }> = ({ className = 'w-4 h-4' }) => (
  <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <circle cx="12" cy="12" r="2.2" fill="currentColor" />
    <circle cx="12" cy="12" r="6.2" opacity="0.82" />
    <circle cx="12" cy="12" r="10" strokeDasharray="3 3" opacity="0.58" />
  </svg>
);

export const CameraIcon: React.FC<{ className?: string }> = ({ className = 'w-4 h-4' }) => (
  <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z" />
    <circle cx="12" cy="13" r="4" />
  </svg>
);

export const MedalIcon: React.FC<{ className?: string }> = ({ className = 'w-4 h-4' }) => (
  <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <circle cx="12" cy="9" r="5.5" />
    <path d="M8.5 13.8L7 22l5-2.6L17 22l-1.5-8.2" />
    <circle cx="12" cy="9" r="2" />
  </svg>
);

export const CommandIcon: React.FC<{ className?: string }> = ({ className = 'w-4 h-4' }) => (
  <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <rect x="3" y="4" width="18" height="16" rx="1.5" />
    <polyline points="8 10 11 12.5 8 15" />
    <line x1="13" y1="15" x2="17" y2="15" />
  </svg>
);

export const Cube3dIcon: React.FC<{ className?: string }> = ({ className = 'w-4 h-4' }) => (
  <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z" />
    <polyline points="3.27 6.96 12 12.01 20.73 6.96" />
    <line x1="12" y1="22.08" x2="12" y2="12" />
  </svg>
);



export const UvLampIcon: React.FC<{ className?: string }> = ({ className = 'w-4 h-4' }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
    <path d="M9 18h6" />
    <path d="M10 22h4" />
    <path d="M12 2a6 6 0 0 0-4 10.5c.8.7 1.3 1.7 1.5 2.5h5c.2-.8.7-1.8 1.5-2.5A6 6 0 0 0 12 2Z" />
    <path d="M12 6v4" />
    <path d="M10 8h4" />
  </svg>
);

export const BookmarkIcon: React.FC<{ className?: string }> = ({ className = 'w-4 h-4' }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
    <path d="M6 4a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v18l-6-4-6 4V4Z" />
  </svg>
);

export const ExplodeIcon: React.FC<{ className?: string }> = ({ className = 'w-4 h-4' }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
    <path d="M15 3h6v6" />
    <path d="M9 21H3v-6" />
    <path d="M21 3l-6 6" />
    <path d="M3 21l6-6" />
    <rect x="9" y="9" width="6" height="6" rx="1" />
  </svg>
);

export const GridOverlayIcon: React.FC<{ className?: string }> = ({ className = 'w-4 h-4' }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
    <rect x="3" y="3" width="18" height="18" rx="1" />
    <path d="M9 3v18M15 3v18M3 9h18M3 15h18" />
  </svg>
);

export const DeductionIcon: React.FC<{ className?: string }> = ({ className = 'w-4 h-4' }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
    <circle cx="5" cy="6" r="2.2" />
    <circle cx="19" cy="6" r="2.2" />
    <circle cx="12" cy="18" r="2.5" />
    <path d="M7.1 7.2 10.6 15.8M16.9 7.2 13.4 15.8M7.2 6h9.6" />
  </svg>
);

export const XRayIcon: React.FC<{ className?: string }> = ({ className = 'w-4 h-4' }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
    <rect x="4" y="4" width="16" height="16" rx="2" strokeDasharray="3 2" />
    <circle cx="12" cy="12" r="4" />
    <path d="M12 2v2M12 20v2M2 12h2M20 12h2" />
  </svg>
);

export const StopwatchIcon: React.FC<{ className?: string }> = ({ className = 'w-4 h-4' }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
    <circle cx="12" cy="13" r="8" />
    <path d="M12 9v4l2.8 1.8M9 2h6M12 2v3" />
  </svg>
);

export const RadioIcon: React.FC<{ className?: string }> = ({ className = 'w-4 h-4' }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
    <rect x="3" y="8" width="18" height="12" rx="2" />
    <path d="M7 8 15 3" />
    <circle cx="8.5" cy="14" r="2.2" />
    <path d="M14 12h4M14 15.5h4" />
  </svg>
);

export const TimelineIcon: React.FC<{ className?: string }> = ({ className = 'w-4 h-4' }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
    <path d="M5 4v16" />
    <circle cx="5" cy="7" r="2" />
    <circle cx="5" cy="12" r="2" />
    <circle cx="5" cy="17" r="2" />
    <path d="M10 7h9M10 12h7M10 17h10" />
  </svg>
);

export const NotePadIcon: React.FC<{ className?: string }> = ({ className = 'w-4 h-4' }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
    <rect x="4" y="3" width="16" height="18" rx="2" />
    <path d="M8 7h8M8 11h8M8 15h5" />
    <path d="M9 2v2M15 2v2" />
  </svg>
);

export const BlueprintIcon: React.FC<{ className?: string }> = ({ className = 'w-4 h-4' }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
    <rect x="3" y="4" width="18" height="16" rx="1.5" />
    <path d="M3 10h18M9 4v16M15 10v10" />
    <circle cx="12" cy="15" r="2" />
  </svg>
);

export const CinemaOrbitIcon: React.FC<{ className?: string }> = ({ className = 'w-4 h-4' }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
    <ellipse cx="12" cy="12" rx="9" ry="4.5" transform="rotate(-22 12 12)" />
    <circle cx="12" cy="12" r="2.2" />
    <circle cx="18.5" cy="9.2" r="1.4" fill="currentColor" />
  </svg>
);

export const SuspectMatrixIcon: React.FC<{ className?: string }> = ({ className = 'w-4 h-4' }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
    <rect x="3" y="3" width="7" height="7" rx="1" />
    <rect x="14" y="3" width="7" height="7" rx="1" />
    <rect x="3" y="14" width="7" height="7" rx="1" />
    <path d="M14 17.5h7M17.5 14v7" />
  </svg>
);

export const AcousticWaveIcon: React.FC<{ className?: string }> = ({ className = 'w-4 h-4' }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
    <path d="M4 10v4M8 7v10M12 4v16M16 8v8M20 10v4" />
  </svg>
);
