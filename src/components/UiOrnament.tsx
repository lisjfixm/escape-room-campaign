import React from 'react';

/**
 * Engraved oxidized-brass L-corner brackets with optional micro corner rivets.
 * Pure inline SVG, pointer-events-none, propagates a unified industrial-archival
 * hardware motif across panels, modals, keypads, and HUD plates.
 */
export const CornerBrackets: React.FC<{
  size?: number;
  color?: string;
  rivets?: boolean;
  inset?: number;
  className?: string;
}> = ({
  size = 10,
  color = '#b89254',
  rivets = false,
  inset = 3,
  className = '',
}) => {
  const s = size;
  const i = inset;
  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 overflow-hidden ${className}`}
    >
      {/* Top-Left */}
      <svg
        width={s}
        height={s}
        viewBox={`0 0 ${s} ${s}`}
        style={{ position: 'absolute', top: i, left: i }}
        fill="none"
      >
        <path d={`M0.75 ${s} V0.75 H${s}`} stroke={color} strokeWidth="1.25" strokeOpacity="0.82" />
        {rivets && <circle cx="3.2" cy="3.2" r="1" fill={color} fillOpacity="0.7" />}
      </svg>
      {/* Top-Right */}
      <svg
        width={s}
        height={s}
        viewBox={`0 0 ${s} ${s}`}
        style={{ position: 'absolute', top: i, right: i }}
        fill="none"
      >
        <path d={`M0 0.75 H${s - 0.75} V${s}`} stroke={color} strokeWidth="1.25" strokeOpacity="0.82" />
        {rivets && <circle cx={s - 3.2} cy="3.2" r="1" fill={color} fillOpacity="0.7" />}
      </svg>
      {/* Bottom-Left */}
      <svg
        width={s}
        height={s}
        viewBox={`0 0 ${s} ${s}`}
        style={{ position: 'absolute', bottom: i, left: i }}
        fill="none"
      >
        <path d={`M0.75 0 V${s - 0.75} H${s}`} stroke={color} strokeWidth="1.25" strokeOpacity="0.82" />
        {rivets && <circle cx="3.2" cy={s - 3.2} r="1" fill={color} fillOpacity="0.7" />}
      </svg>
      {/* Bottom-Right */}
      <svg
        width={s}
        height={s}
        viewBox={`0 0 ${s} ${s}`}
        style={{ position: 'absolute', bottom: i, right: i }}
        fill="none"
      >
        <path
          d={`M0 ${s - 0.75} H${s - 0.75} V0`}
          stroke={color}
          strokeWidth="1.25"
          strokeOpacity="0.82"
        />
        {rivets && <circle cx={s - 3.2} cy={s - 3.2} r="1" fill={color} fillOpacity="0.7" />}
      </svg>
    </div>
  );
};

/**
 * Engraved slotted brass screw head for heavy mechanical hardware (keypads, locks, status plaques).
 */
export const BrassScrew: React.FC<{ className?: string; angle?: number }> = ({
  className = 'w-2.5 h-2.5',
  angle = 32,
}) => (
  <svg viewBox="0 0 12 12" className={className} fill="none" aria-hidden="true">
    <circle cx="6" cy="6" r="4.8" fill="#2a241b" stroke="#8f7242" strokeWidth="1" />
    <circle cx="5.2" cy="5.2" r="3.6" fill="#4f4028" fillOpacity="0.45" />
    <line
      x1="2.8"
      y1="6"
      x2="9.2"
      y2="6"
      stroke="#14110c"
      strokeWidth="1.35"
      strokeLinecap="round"
      transform={`rotate(${angle} 6 6)`}
    />
    <line
      x1="3.1"
      y1="5.3"
      x2="8.9"
      y2="5.3"
      stroke="#d4b375"
      strokeWidth="0.55"
      strokeOpacity="0.55"
      transform={`rotate(${angle} 6 6)`}
    />
  </svg>
);

/**
 * Engraved archival hairline divider with central brass diamond lozenge.
 */
export const BrassRule: React.FC<{ className?: string; compact?: boolean }> = ({
  className = '',
  compact = false,
}) => (
  <div
    aria-hidden="true"
    className={`flex items-center gap-2 select-none pointer-events-none ${className}`}
  >
    <div className="h-px flex-1 bg-gradient-to-r from-transparent via-[#6f5a38]/75 to-[#9c7d48]/80" />
    <svg
      viewBox="0 0 16 10"
      className={compact ? 'w-3 h-2 shrink-0' : 'w-4 h-2.5 shrink-0'}
      fill="none"
    >
      <polygon
        points="8,1 13,5 8,9 3,5"
        fill="#231d13"
        stroke="#c59c56"
        strokeWidth="1.1"
      />
      <circle cx="8" cy="5" r="1.15" fill="#e5c784" />
    </svg>
    <div className="h-px flex-1 bg-gradient-to-l from-transparent via-[#6f5a38]/75 to-[#9c7d48]/80" />
  </div>
);

/**
 * Compact engraved diamond pip cluster showing collected relics (0..6) in real time.
 */
export const RelicSocketStrip: React.FC<{
  foundCount: number;
  total?: number;
  className?: string;
}> = ({ foundCount, total = 6, className = '' }) => (
  <div
    aria-hidden="true"
    className={`inline-flex items-center gap-1 ${className}`}
  >
    {Array.from({ length: total }).map((_, idx) => {
      const lit = idx < foundCount;
      return (
        <svg key={idx} viewBox="0 0 12 12" className="w-2.5 h-2.5 shrink-0" fill="none">
          <polygon
            points="6,0.9 11.1,6 6,11.1 0.9,6"
            fill={lit ? '#d9ae58' : '#151916'}
            stroke={lit ? '#fae5aa' : '#535852'}
            strokeWidth="1.05"
          />
          <polygon
            points="6,3.2 8.8,6 6,8.8 3.2,6"
            fill={lit ? '#fff2c9' : 'none'}
            stroke={lit ? 'none' : '#323733'}
            strokeWidth="0.8"
          />
        </svg>
      );
    })}
  </div>
);

/**
 * Ceremonial archival wax/brass emblem seal for Victory / Chapter Clear / True Ending modals.
 */
export const ArchivalSealSvg: React.FC<{
  variant: 'true' | 'normal' | 'chapter_clear';
  className?: string;
}> = ({ variant, className = 'w-14 h-14' }) => {
  const palette =
    variant === 'true'
      ? { outer: '#dfb458', inner: '#2f220e', rim: '#f8e2a4', core: '#ecc66d' }
      : variant === 'normal'
        ? { outer: '#b06d48', inner: '#271812', rim: '#e4b895', core: '#d48d60' }
        : { outer: '#929d89', inner: '#1a201b', rim: '#d5ddd0', core: '#bcc8b2' };

  return (
    <svg viewBox="0 0 64 64" className={className} fill="none" aria-hidden="true">
      {/* Outer milled brass medallion */}
      <circle
        cx="32"
        cy="32"
        r="28.5"
        fill={palette.inner}
        stroke={palette.outer}
        strokeWidth="1.8"
      />
      <circle
        cx="32"
        cy="32"
        r="24.2"
        fill="none"
        stroke={palette.rim}
        strokeWidth="0.95"
        strokeDasharray="2.8 2.4"
        strokeOpacity="0.78"
      />
      <circle
        cx="32"
        cy="32"
        r="18.2"
        fill="none"
        stroke={palette.outer}
        strokeWidth="1.25"
        strokeOpacity="0.88"
      />
      {/* 12-point horological bezel ticks */}
      {[0, 30, 60, 90, 120, 150, 180, 210, 240, 270, 300, 330].map((deg) => (
        <line
          key={deg}
          x1="32"
          y1="5.8"
          x2="32"
          y2={deg % 90 === 0 ? '10.6' : '8.6'}
          stroke={palette.rim}
          strokeWidth={deg % 90 === 0 ? '1.35' : '0.95'}
          strokeOpacity={deg % 90 === 0 ? '0.85' : '0.52'}
          transform={`rotate(${deg} 32 32)`}
        />
      ))}
      {variant === 'true' ? (
        /* Radiant 8-point archival truth star & keyhole */
        <g>
          <polygon
            points="32,16.2 35.4,26.6 45.8,27.2 37.6,33.5 40.4,43.6 32,37.5 23.6,43.6 26.4,33.5 18.2,27.2 28.6,26.6"
            fill={palette.core}
            fillOpacity="0.24"
            stroke={palette.rim}
            strokeWidth="1.4"
            strokeLinejoin="round"
          />
          <circle cx="32" cy="30.5" r="3" fill={palette.rim} />
          <path d="M30.8 32.5 L30 37.2 H34 L33.2 32.5 Z" fill={palette.rim} />
        </g>
      ) : variant === 'normal' ? (
        /* Archival open iron gate & moonlit horizon emblem */
        <g stroke={palette.rim} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
          <path d="M21.5 41.5 V27 C21.5 21.2 42.5 21.2 42.5 27 V41.5" fill={palette.core} fillOpacity="0.14" />
          <line x1="19.5" y1="41.5" x2="44.5" y2="41.5" />
          <line x1="27.5" y1="23.8" x2="27.5" y2="41.5" strokeOpacity="0.65" />
          <line x1="36.5" y1="23.8" x2="36.5" y2="41.5" strokeOpacity="0.65" />
          <circle cx="32" cy="30.5" r="2.2" fill={palette.rim} stroke="none" />
        </g>
      ) : (
        /* Chapter clearance warded skeleton key crest */
        <g stroke={palette.rim} strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="25.5" cy="32" r="5" fill={palette.core} fillOpacity="0.16" />
          <circle cx="25.5" cy="32" r="2" strokeWidth="1" strokeOpacity="0.65" />
          <line x1="30.5" y1="32" x2="43.5" y2="32" />
          <path d="M37.5 32 V37.2 H40 V35.2 H42.5 V36.8" />
        </g>
      )}
    </svg>
  );
};

/**
 * Tactile engraved keycap legend chip (desktop keyboard shortcut cue).
 */
export const KeyCap: React.FC<{ children: React.ReactNode; className?: string }> = ({
  children,
  className = '',
}) => (
  <kbd
    className={`inline-flex items-center justify-center font-mono-tabular text-[10px] leading-none px-1.5 py-[3px] bg-[#141816] border border-[#5a5343] text-[#d8ba7c] shadow-[inset_0_1px_0_rgba(255,240,205,0.14),0_1px_0_rgba(0,0,0,0.8)] ${className}`}
  >
    {children}
  </kbd>
);

/**
 * Subtle corner viewfinder framing marks for Close-Up Inspect Mode & Title Stage.
 */
export const ViewfinderFrame: React.FC<{
  insetClass?: string;
  color?: string;
}> = ({ insetClass = 'inset-4 sm:inset-6', color = 'rgba(208, 178, 118, 0.42)' }) => (
  <div aria-hidden="true" className={`fixed ${insetClass} pointer-events-none`}>
    {/* Top-Left */}
    <svg width="26" height="26" viewBox="0 0 26 26" className="absolute top-0 left-0" fill="none">
      <path d="M1 24 V1 H24" stroke={color} strokeWidth="1.2" />
      <line x1="7" y1="1" x2="7" y2="4.5" stroke={color} strokeWidth="1" />
      <line x1="1" y1="7" x2="4.5" y2="7" stroke={color} strokeWidth="1" />
    </svg>
    {/* Top-Right */}
    <svg width="26" height="26" viewBox="0 0 26 26" className="absolute top-0 right-0" fill="none">
      <path d="M2 1 H25 V24" stroke={color} strokeWidth="1.2" />
      <line x1="19" y1="1" x2="19" y2="4.5" stroke={color} strokeWidth="1" />
      <line x1="25" y1="7" x2="21.5" y2="7" stroke={color} strokeWidth="1" />
    </svg>
    {/* Bottom-Left */}
    <svg width="26" height="26" viewBox="0 0 26 26" className="absolute bottom-0 left-0" fill="none">
      <path d="M1 2 V25 H24" stroke={color} strokeWidth="1.2" />
      <line x1="7" y1="25" x2="7" y2="21.5" stroke={color} strokeWidth="1" />
      <line x1="1" y1="19" x2="4.5" y2="19" stroke={color} strokeWidth="1" />
    </svg>
    {/* Bottom-Right */}
    <svg width="26" height="26" viewBox="0 0 26 26" className="absolute bottom-0 right-0" fill="none">
      <path d="M2 25 H25 V2" stroke={color} strokeWidth="1.2" />
      <line x1="19" y1="25" x2="19" y2="21.5" stroke={color} strokeWidth="1" />
      <line x1="25" y1="19" x2="21.5" y2="19" stroke={color} strokeWidth="1" />
    </svg>
  </div>
);
