import { CAMPAIGN_ROOMS } from './campaignData';
import { LevelId, RoomId } from './types';

export interface FieldBookmark {
  id: string;
  roomId: RoomId;
  levelId: LevelId;
  bearingDeg: number;
  createdAt: number;
  note: string;
}

export const FIELD_BOOKMARKS_STORAGE_KEY = 'prison_escape_v12_bookmarks';
export const MAX_FIELD_BOOKMARKS = 6;

export function sanitizeFieldBookmarks(raw: unknown): FieldBookmark[] {
  if (!Array.isArray(raw)) return [];
  const valid: FieldBookmark[] = [];
  for (const item of raw) {
    if (!item || typeof item !== 'object') continue;
    const rec = item as Partial<FieldBookmark>;
    if (typeof rec.id !== 'string' || !rec.id.trim()) continue;
    if (typeof rec.roomId !== 'string' || !(rec.roomId in CAMPAIGN_ROOMS)) continue;
    const roomSpec = CAMPAIGN_ROOMS[rec.roomId as RoomId];
    const bearingDeg =
      typeof rec.bearingDeg === 'number' && Number.isFinite(rec.bearingDeg)
        ? ((Math.round(rec.bearingDeg) % 360) + 360) % 360
        : 0;
    const createdAt =
      typeof rec.createdAt === 'number' && Number.isFinite(rec.createdAt)
        ? rec.createdAt
        : Date.now();
    const note = typeof rec.note === 'string' ? rec.note.slice(0, 120) : '';
    valid.push({
      id: rec.id,
      roomId: roomSpec.id,
      levelId: roomSpec.levelId,
      bearingDeg,
      createdAt,
      note,
    });
    if (valid.length >= MAX_FIELD_BOOKMARKS) break;
  }
  return valid;
}

export function loadFieldBookmarks(): FieldBookmark[] {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return [];
    const raw = window.localStorage.getItem(FIELD_BOOKMARKS_STORAGE_KEY);
    if (!raw) return [];
    return sanitizeFieldBookmarks(JSON.parse(raw));
  } catch {
    return [];
  }
}

export function saveFieldBookmarks(bookmarks: FieldBookmark[]): void {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return;
    window.localStorage.setItem(
      FIELD_BOOKMARKS_STORAGE_KEY,
      JSON.stringify(bookmarks.slice(0, MAX_FIELD_BOOKMARKS)),
    );
  } catch {
    // Ignore storage quota or private-mode errors safely
  }
}

export function addFieldBookmark(
  existing: FieldBookmark[],
  roomId: RoomId,
  bearingDeg: number,
  note: string,
  now = Date.now(),
): FieldBookmark[] {
  const spec = CAMPAIGN_ROOMS[roomId];
  if (!spec) return existing;
  const normalizedBearing = ((Math.round(bearingDeg) % 360) + 360) % 360;
  // Replace existing bookmark for same room so players don't spam duplicates
  const filtered = existing.filter((b) => b.roomId !== roomId);
  const next: FieldBookmark = {
    id: `bm_${roomId}_${now}`,
    roomId: spec.id,
    levelId: spec.levelId,
    bearingDeg: normalizedBearing,
    createdAt: now,
    note: note.trim().slice(0, 120),
  };
  return [next, ...filtered].slice(0, MAX_FIELD_BOOKMARKS);
}

export function removeFieldBookmark(existing: FieldBookmark[], id: string): FieldBookmark[] {
  return existing.filter((b) => b.id !== id);
}
