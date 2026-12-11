/**
 * Persistent Detective Field Scratchpad (v1.4.0 Director's Cut)
 * Lets investigators jot down door codes, cipher leads, and room observations
 * directly inside the Case Notebook without leaving the 3D campaign.
 */

export interface FieldNote {
  id: string;
  text: string;
  roomLabel: string;
  createdAt: number;
  pinned: boolean;
}

export const FIELD_NOTES_STORAGE_KEY = 'prison_escape_v14_field_notes';
export const MAX_FIELD_NOTES = 20;
export const MAX_FIELD_NOTE_LENGTH = 240;

export function sanitizeFieldNoteText(raw: string): string {
  return raw.replace(/\s+/g, ' ').trim().slice(0, MAX_FIELD_NOTE_LENGTH);
}

export function sanitizeFieldNotes(raw: unknown): FieldNote[] {
  if (!Array.isArray(raw)) return [];
  const out: FieldNote[] = [];
  for (const item of raw) {
    if (!item || typeof item !== 'object') continue;
    const obj = item as Partial<FieldNote>;
    const text = typeof obj.text === 'string' ? sanitizeFieldNoteText(obj.text) : '';
    if (!text) continue;
    const id =
      typeof obj.id === 'string' && obj.id.trim().length > 0
        ? obj.id.trim().slice(0, 64)
        : `note_${out.length}_${Date.now()}`;
    const roomLabel =
      typeof obj.roomLabel === 'string' ? obj.roomLabel.trim().slice(0, 48) : '';
    const createdAt =
      typeof obj.createdAt === 'number' && Number.isFinite(obj.createdAt)
        ? obj.createdAt
        : Date.now();
    out.push({
      id,
      text,
      roomLabel,
      createdAt,
      pinned: Boolean(obj.pinned),
    });
    if (out.length >= MAX_FIELD_NOTES) break;
  }
  return out;
}

export function loadFieldNotes(): FieldNote[] {
  try {
    if (typeof window === 'undefined' || !window.localStorage) return [];
    const raw = window.localStorage.getItem(FIELD_NOTES_STORAGE_KEY);
    if (!raw) return [];
    return sanitizeFieldNotes(JSON.parse(raw));
  } catch {
    return [];
  }
}

export function saveFieldNotes(notes: FieldNote[]): FieldNote[] {
  const clean = sanitizeFieldNotes(notes);
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      window.localStorage.setItem(FIELD_NOTES_STORAGE_KEY, JSON.stringify(clean));
    }
  } catch {
    // Ignore storage quota errors in restricted/private environments
  }
  return clean;
}

export function addFieldNote(
  existing: FieldNote[],
  rawText: string,
  roomLabel = '',
): { notes: FieldNote[]; added: FieldNote | null } {
  const text = sanitizeFieldNoteText(rawText);
  if (!text) return { notes: existing, added: null };
  const note: FieldNote = {
    id: `fn_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`,
    text,
    roomLabel: roomLabel.trim().slice(0, 48),
    createdAt: Date.now(),
    pinned: false,
  };
  const next = [note, ...existing].slice(0, MAX_FIELD_NOTES);
  return { notes: saveFieldNotes(next), added: note };
}

export function togglePinFieldNote(existing: FieldNote[], id: string): FieldNote[] {
  const updated = existing.map((n) => (n.id === id ? { ...n, pinned: !n.pinned } : n));
  // Sort pinned notes first while preserving relative order
  const sorted = [
    ...updated.filter((n) => n.pinned),
    ...updated.filter((n) => !n.pinned),
  ];
  return saveFieldNotes(sorted);
}

export function deleteFieldNote(existing: FieldNote[], id: string): FieldNote[] {
  return saveFieldNotes(existing.filter((n) => n.id !== id));
}

export function clearFieldNotes(): FieldNote[] {
  return saveFieldNotes([]);
}
