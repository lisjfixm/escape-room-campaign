import React from 'react';
import { ItemId } from '../game/types';

export function TitleEmblemSvg({ className = '' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 380 128"
      className={className}
      aria-hidden="true"
      fill="none"
    >
      {/* Rusted iron prison bar frame */}
      <rect x="2" y="8" width="376" height="112" stroke="#5b574e" strokeWidth="1.5" fill="rgba(16,19,18,0.78)" />
      <rect x="8" y="14" width="364" height="100" stroke="#3c403c" strokeWidth="1" />
      {/* Vertical iron bars on left emblem crest */}
      <g stroke="#855a3c" strokeWidth="2.4" strokeLinecap="round">
        <line x1="28" y1="24" x2="28" y2="104" />
        <line x1="42" y1="24" x2="42" y2="104" />
        <line x1="56" y1="24" x2="56" y2="104" />
        <line x1="70" y1="24" x2="70" y2="104" />
      </g>
      <line x1="22" y1="42" x2="76" y2="42" stroke="#6c6960" strokeWidth="2.2" />
      <line x1="22" y1="86" x2="76" y2="86" stroke="#6c6960" strokeWidth="2.2" />
      {/* Keyhole plate centered on bars */}
      <rect x="41" y="54" width="16" height="22" fill="#181b19" stroke="#a68a4d" strokeWidth="1.5" />
      <circle cx="49" cy="62" r="3" fill="#a68a4d" />
      <path d="M47.5 64.5 L46.8 72 L51.2 72 L50.5 64.5 Z" fill="#a68a4d" />
      {/* Corner rivets */}
      <circle cx="14" cy="20" r="2" fill="#6b665c" />
      <circle cx="366" cy="20" r="2" fill="#6b665c" />
      <circle cx="14" cy="108" r="2" fill="#6b665c" />
      <circle cx="366" cy="108" r="2" fill="#6b665c" />
      {/* Carved geometric symbols motif (△ □ ○) */}
      <polygon points="322,30 330,44 314,44" stroke="#7d786d" strokeWidth="1.3" />
      <rect x="336" y="31" width="13" height="13" stroke="#7d786d" strokeWidth="1.3" />
      <circle cx="358" cy="37.5" r="6.5" stroke="#7d786d" strokeWidth="1.3" />
      {/* Title typography lockup inside plaque */}
      <text
        x="96"
        y="46"
        fill="#b89d6b"
        fontSize="12"
        letterSpacing="2.6"
        fontFamily="'Noto Sans TC', sans-serif"
      >
        密室逃脫・七章四十七房全戰役
      </text>
      <text
        x="96"
        y="88"
        fill="#e5e0d4"
        fontSize="36"
        fontWeight="700"
        letterSpacing="4"
        fontFamily="'Noto Serif TC', Georgia, serif"
      >
        廢棄監獄
      </text>
      <line x1="96" y1="99" x2="352" y2="99" stroke="#6e4b34" strokeWidth="1.2" />
    </svg>
  );
}

export function ItemIconSvg({ itemId, className = 'w-6 h-6' }: { itemId: ItemId; className?: string }) {
  switch (itemId) {
    case 'half_key':
    case 'half_key_2':
    case 'repaired_key':
    case 'guard_key':
    case 'main_key':
    case 'master_key': {
      const color =
        itemId === 'master_key'
          ? '#a3a8a5'
          : itemId === 'half_key' || itemId === 'half_key_2'
            ? '#b58d52'
            : '#c7a454';
      return (
        <svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden="true">
          <circle cx="7.5" cy="12" r="4" stroke={color} strokeWidth="2" />
          {itemId !== 'half_key_2' && (
            <>
              <line x1="11.5" y1="12" x2="21" y2="12" stroke={color} strokeWidth="2" strokeLinecap="round" />
              <line x1="17" y1="12" x2="17" y2="16" stroke={color} strokeWidth="2" strokeLinecap="round" />
              <line x1="20" y1="12" x2="20" y2="15" stroke={color} strokeWidth="2" strokeLinecap="round" />
            </>
          )}
          {itemId === 'half_key_2' && (
            <path d="M11.5 12 L15 12 L14 10 L16 14" stroke={color} strokeWidth="1.8" strokeLinecap="round" />
          )}
        </svg>
      );
    }
    case 'metal_sliver':
      return (
        <svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden="true">
          <path d="M4 18 L18 4 L20 6 L8 20 Z" fill="#8f9592" stroke="#d0d4d0" strokeWidth="1.2" />
        </svg>
      );
    case 'hook':
    case 'iron_hook':
      return (
        <svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden="true">
          <path d="M12 4 V14 C12 17.5 16.5 19 18.5 16.5 C19.5 15 19 13 17.5 12.5" stroke="#b87852" strokeWidth="2.2" strokeLinecap="round" />
          <circle cx="12" cy="4.5" r="2" stroke="#b87852" strokeWidth="1.6" />
        </svg>
      );
    case 'note_pillow':
    case 'breaker_map':
      return (
        <svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden="true">
          <path d="M5 4 H16 L19 7 V20 H5 Z" fill="#b8ac8a" stroke="#524a38" strokeWidth="1.5" />
          <line x1="8" y1="10" x2="16" y2="10" stroke="#3c3528" strokeWidth="1.4" />
          <line x1="8" y1="13.5" x2="15" y2="13.5" stroke="#3c3528" strokeWidth="1.4" />
          <line x1="8" y1="17" x2="13" y2="17" stroke="#7a3a2a" strokeWidth="1.4" />
        </svg>
      );
    case 'mug':
      return (
        <svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden="true">
          <rect x="5" y="6" width="11" height="13" rx="1.5" stroke="#d0ccc0" strokeWidth="1.8" fill="#5e615c" />
          <path d="M16 9 H18.5 C20 9 20 15 18.5 15 H16" stroke="#d0ccc0" strokeWidth="1.8" />
        </svg>
      );
    case 'rope':
    case 'rope_hook':
      return (
        <svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden="true">
          <ellipse cx="11" cy="14" rx="6" ry="4.5" stroke="#b8a57a" strokeWidth="2.2" />
          <ellipse cx="11" cy="14" rx="3" ry="2" stroke="#857550" strokeWidth="1.5" />
          {itemId === 'rope_hook' && (
            <path d="M16 10 L19 5 C20 4 22 5 21 7" stroke="#c78858" strokeWidth="2" strokeLinecap="round" />
          )}
        </svg>
      );
    case 'rope_clip':
      return (
        <svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden="true">
          <rect x="7" y="4" width="10" height="16" rx="5" stroke="#bfa15a" strokeWidth="2.2" />
          <line x1="17" y1="9" x2="17" y2="14" stroke="#222" strokeWidth="2.6" />
        </svg>
      );
    case 'wire_cutter':
    case 'pliers':
      return (
        <svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden="true">
          <path d="M6 19 L11 12 L7 5" stroke="#9ea4a0" strokeWidth="2" strokeLinecap="round" />
          <path d="M18 19 L13 12 L17 5" stroke="#b0523c" strokeWidth="2" strokeLinecap="round" />
          <circle cx="12" cy="12" r="2" fill="#d4c7a5" />
        </svg>
      );
    case 'screwdriver':
      return (
        <svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden="true">
          <rect x="4" y="14" width="6" height="6" rx="1" transform="rotate(-45 4 14)" fill="#8c6745" stroke="#ccb08c" strokeWidth="1.2" />
          <line x1="10.5" y1="13.5" x2="19.5" y2="4.5" stroke="#b8beb9" strokeWidth="2" strokeLinecap="round" />
        </svg>
      );
    case 'flashlight':
      return (
        <svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden="true">
          <path d="M4 15 L12 7 L17 12 L9 20 Z" fill="#4f5654" stroke="#c8c5ba" strokeWidth="1.5" />
          <path d="M12 7 L16 4 L20 8 L17 12 Z" fill="#b89852" stroke="#e0cf9b" strokeWidth="1.3" />
        </svg>
      );
    case 'key_card':
      return (
        <svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden="true">
          <rect x="3" y="6" width="18" height="12" rx="1.5" fill="#c7c4b8" stroke="#454a47" strokeWidth="1.6" />
          <rect x="3" y="9" width="18" height="3" fill="#2c302e" />
          <rect x="6" y="14" width="5" height="2" fill="#7d523a" />
        </svg>
      );
    case 'old_cloth':
      return (
        <svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden="true">
          <path d="M5 7 C9 5 15 9 19 7 L18 18 C14 16 9 19 6 17 Z" fill="#7c7d72" stroke="#b5b2a4" strokeWidth="1.4" />
        </svg>
      );
    case 'spring':
      return (
        <svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden="true">
          <path d="M6 6 H18 L6 10 H18 L6 14 H18 L6 18 H18" stroke="#a8704a" strokeWidth="1.8" strokeLinejoin="round" />
        </svg>
      );
  }
}

export function SoundIcon({ muted }: { muted: boolean }) {
  return (
    <svg viewBox="0 0 24 24" className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="1.9" aria-hidden="true">
      <path d="M4 9.5 H8 L13 5 V19 L8 14.5 H4 Z" strokeLinejoin="round" />
      {muted ? (
        <path d="M16.5 9.5 L21 14 M21 9.5 L16.5 14" strokeLinecap="round" />
      ) : (
        <path d="M16.5 8.5 C18.2 10.2 18.2 13.8 16.5 15.5 M19 6 C22 9 22 15 19 18" strokeLinecap="round" />
      )}
    </svg>
  );
}

export function JournalIcon() {
  return (
    <svg viewBox="0 0 24 24" className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="1.9" aria-hidden="true">
      <path d="M5 4 H17 C18.1 4 19 4.9 19 6 V19 C19 19.6 18.6 20 18 20 H5 Z" />
      <line x1="8.5" y1="4" x2="8.5" y2="20" />
      <line x1="11.5" y1="9" x2="16" y2="9" />
      <line x1="11.5" y1="13" x2="15.5" y2="13" />
    </svg>
  );
}

export function FlashlightIcon() {
  return (
    <svg viewBox="0 0 24 24" className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="1.9" aria-hidden="true">
      <path d="M6 15 L13 8 L17 12 L10 19 Z" strokeLinejoin="round" />
      <path d="M13 8 L16.5 4.5 L20.5 8.5 L17 12" strokeLinejoin="round" />
    </svg>
  );
}

export function PauseIcon() {
  return (
    <svg viewBox="0 0 24 24" className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="2.1" aria-hidden="true">
      <line x1="9" y1="5" x2="9" y2="19" strokeLinecap="round" />
      <line x1="15" y1="5" x2="15" y2="19" strokeLinecap="round" />
    </svg>
  );
}

export function ChevronIcon({ up }: { up: boolean }) {
  return (
    <svg viewBox="0 0 24 24" className="w-3.5 h-3.5" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden="true">
      <path d={up ? 'M6 15 L12 9 L18 15' : 'M6 9 L12 15 L18 9'} strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function MapIcon({ className = 'w-4 h-4' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
      <path d="M3 6.5 L9 4 L15 6.5 L21 4 V17.5 L15 20 L9 17.5 L3 20 Z" strokeLinejoin="round" />
      <line x1="9" y1="4" x2="9" y2="17.5" />
      <line x1="15" y1="6.5" x2="15" y2="20" />
    </svg>
  );
}

export function MusicIcon({ muted }: { muted: boolean }) {
  return (
    <svg viewBox="0 0 24 24" className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="1.85" aria-hidden="true">
      <path d="M9 17.5 V6.5 L19 4.5 V15.5" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="6.8" cy="17.5" r="2.2" />
      <circle cx="16.8" cy="15.5" r="2.2" />
      {muted && <line x1="3.5" y1="4" x2="20.5" y2="20" strokeLinecap="round" />}
    </svg>
  );
}

export function HintIcon({ className = 'w-4 h-4' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="1.85" aria-hidden="true">
      <path d="M9 18 H15 M10 21 H14" strokeLinecap="round" />
      <path d="M12 3 C8.7 3 6.5 5.4 6.5 8.5 C6.5 10.6 7.7 12.2 8.8 13.4 C9.3 14 9.5 14.7 9.5 15.5 H14.5 C14.5 14.7 14.7 14 15.2 13.4 C16.3 12.2 17.5 10.6 17.5 8.5 C17.5 5.4 15.3 3 12 3 Z" strokeLinejoin="round" />
    </svg>
  );
}

export function ZoomInIcon({ className = 'w-4 h-4' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="1.9" aria-hidden="true">
      <circle cx="11" cy="11" r="6.5" />
      <path d="M20 20 L15.8 15.8 M11 8.2 V13.8 M8.2 11 H13.8" strokeLinecap="round" />
    </svg>
  );
}

export function ZoomOutIcon({ className = 'w-4 h-4' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="1.9" aria-hidden="true">
      <circle cx="11" cy="11" r="6.5" />
      <path d="M20 20 L15.8 15.8 M8.2 11 H13.8" strokeLinecap="round" />
    </svg>
  );
}

export function RetryIcon({ className = 'w-4 h-4' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="1.9" aria-hidden="true">
      <path d="M4 12 A8 8 0 1 1 6.5 17.8" strokeLinecap="round" />
      <path d="M4 7.5 V12.5 H9" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function CampaignItemIconSvg({ itemId, className = 'w-5 h-5' }: { itemId: string; className?: string }) {
  const id = itemId.toLowerCase();
  if (id.includes('key')) {
    return (
      <svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden="true">
        <circle cx="7.5" cy="12" r="4" stroke="#d4af62" strokeWidth="2" />
        <line x1="11.5" y1="12" x2="21" y2="12" stroke="#d4af62" strokeWidth="2" strokeLinecap="round" />
        <line x1="17" y1="12" x2="17" y2="16" stroke="#d4af62" strokeWidth="2" strokeLinecap="round" />
        <line x1="20" y1="12" x2="20" y2="15" stroke="#d4af62" strokeWidth="2" strokeLinecap="round" />
      </svg>
    );
  }
  if (id.includes('valve') || id.includes('wheel')) {
    return (
      <svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden="true">
        <circle cx="12" cy="12" r="7.5" stroke="#c85c42" strokeWidth="2.1" />
        <circle cx="12" cy="12" r="2.2" fill="#d9c6a3" />
        <line x1="12" y1="4.5" x2="12" y2="19.5" stroke="#c85c42" strokeWidth="1.7" />
        <line x1="4.5" y1="12" x2="19.5" y2="12" stroke="#c85c42" strokeWidth="1.7" />
      </svg>
    );
  }
  if (id.includes('fuse') || id.includes('battery') || id.includes('power') || id.includes('breaker')) {
    return (
      <svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden="true">
        <rect x="6" y="4" width="12" height="16" rx="1.5" fill="#2c3330" stroke="#7fb88a" strokeWidth="1.6" />
        <path d="M13 7 L9.5 12.5 H12.5 L11 17 L15 11.2 H12 Z" fill="#e5c774" />
      </svg>
    );
  }
  if (id.includes('card') || id.includes('pass') || id.includes('badge') || id.includes('permit')) {
    return (
      <svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden="true">
        <rect x="3" y="6" width="18" height="12" rx="1.5" fill="#c7c4b8" stroke="#4f5754" strokeWidth="1.5" />
        <rect x="3" y="9" width="18" height="2.8" fill="#2d3431" />
        <rect x="6" y="13.8" width="6" height="2" fill="#9a5c3a" />
      </svg>
    );
  }
  if (id.includes('bar') || id.includes('crow') || id.includes('lever') || id.includes('wrench') || id.includes('cutter') || id.includes('hook') || id.includes('handle')) {
    return (
      <svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden="true">
        <path d="M5 19 L16 8 C17.5 6.5 19.5 6.5 20.5 8" stroke="#b6beb9" strokeWidth="2.3" strokeLinecap="round" />
        <path d="M4 18 L7 21" stroke="#b65a3e" strokeWidth="2.4" strokeLinecap="round" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden="true">
      <rect x="5" y="5" width="14" height="14" rx="2" fill="#323834" stroke="#bfa065" strokeWidth="1.7" />
      <circle cx="12" cy="12" r="3" stroke="#e5cf9c" strokeWidth="1.6" />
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
          <circle cx="12" cy="13" r="7" stroke="#d9b25f" strokeWidth="1.9" fill="#242016" />
          <path d="M10 3 H14 M12 3 V6" stroke="#d9b25f" strokeWidth="1.8" strokeLinecap="round" />
          <path d="M12 13 V9.5 M12 13 L15 14.5" stroke="#f2dfb0" strokeWidth="1.6" strokeLinecap="round" />
        </svg>
      );
    case 'plaque':
      return (
        <svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden="true">
          <ellipse cx="12" cy="12" rx="9" ry="6" fill="#22302b" stroke="#c89e52" strokeWidth="1.8" />
          <line x1="7.5" y1="10.5" x2="16.5" y2="10.5" stroke="#e5cf9a" strokeWidth="1.4" />
          <line x1="9" y1="13.8" x2="15" y2="13.8" stroke="#9ec4b0" strokeWidth="1.4" />
        </svg>
      );
    case 'seal':
      return (
        <svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden="true">
          <path d="M9 5 C9 3.5 15 3.5 15 5 L13.5 12 H10.5 Z" fill="#a88040" stroke="#e5c57e" strokeWidth="1.4" />
          <rect x="6" y="12" width="12" height="4" rx="1" fill="#c99c4e" stroke="#f0d99f" strokeWidth="1.4" />
          <rect x="5" y="16" width="14" height="3" fill="#7c382c" />
        </svg>
      );
    case 'badge':
      return (
        <svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden="true">
          <path d="M12 3 L19 6.5 V12.5 C19 16.8 15.8 19.8 12 21 C8.2 19.8 5 16.8 5 12.5 V6.5 Z" fill="#252b30" stroke="#d4af5f" strokeWidth="1.8" />
          <polygon points="12,7.5 13.4,10.5 16.6,10.9 14.2,13 14.9,16.1 12,14.5 9.1,16.1 9.8,13 7.4,10.9 10.6,10.5" fill="#e6c678" />
        </svg>
      );
    case 'tag':
      return (
        <svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden="true">
          <path d="M5 7 H15 L20 12 L15 17 H5 Z" fill="#2c2822" stroke="#d4a756" strokeWidth="1.8" strokeLinejoin="round" />
          <circle cx="15.5" cy="12" r="1.5" fill="#f0d79a" />
          <line x1="7.5" y1="10.5" x2="12.5" y2="10.5" stroke="#c2b494" strokeWidth="1.4" />
          <line x1="7.5" y1="13.5" x2="11.5" y2="13.5" stroke="#c2b494" strokeWidth="1.4" />
        </svg>
      );
    case 'compass':
      return (
        <svg viewBox="0 0 24 24" className={className} fill="none" aria-hidden="true">
          <circle cx="12" cy="12" r="8" fill="#1e2422" stroke="#d4af5e" strokeWidth="1.8" />
          <polygon points="12,6.5 14,12 12,17.5 10,12" stroke="#e8cf8e" strokeWidth="1.2" fill="#b84a38" />
          <circle cx="12" cy="12" r="1.4" fill="#f5e6bf" />
        </svg>
      );
  }
}

