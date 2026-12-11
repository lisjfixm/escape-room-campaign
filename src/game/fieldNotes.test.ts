import test from 'node:test';
import assert from 'node:assert/strict';
import {
  addFieldNote,
  clearFieldNotes,
  deleteFieldNote,
  MAX_FIELD_NOTE_LENGTH,
  MAX_FIELD_NOTES,
  sanitizeFieldNotes,
  sanitizeFieldNoteText,
  togglePinFieldNote,
} from './fieldNotes';

test('fieldNotes: sanitizes whitespace and enforces 240-character limit', () => {
  assert.equal(sanitizeFieldNoteText('   0419   cell   code  '), '0419 cell code');
  const huge = 'A'.repeat(400);
  assert.equal(sanitizeFieldNoteText(huge).length, MAX_FIELD_NOTE_LENGTH);
});

test('fieldNotes: adds, pins, deletes, clears, and caps at 20 notes safely', () => {
  const list = clearFieldNotes();
  assert.deepEqual(list, []);

  const empty = addFieldNote(list, '   ', 'Cell 01');
  assert.equal(empty.added, null);

  const r1 = addFieldNote(list, 'Door code 7391', 'Cell 01');
  assert.equal(r1.added?.text, 'Door code 7391');
  assert.equal(r1.notes.length, 1);

  const r2 = addFieldNote(r1.notes, 'UV cipher on east wall', 'Guard Room');
  assert.equal(r2.notes.length, 2);

  const pinned = togglePinFieldNote(r2.notes, r1.added!.id);
  assert.equal(pinned[0].id, r1.added!.id);
  assert.equal(pinned[0].pinned, true);

  const afterDel = deleteFieldNote(pinned, r2.added!.id);
  assert.equal(afterDel.length, 1);

  let batch = afterDel;
  for (let i = 0; i < 30; i++) {
    batch = addFieldNote(batch, `Lead #${i}`, 'Archive').notes;
  }
  assert.equal(batch.length, MAX_FIELD_NOTES);
});

test('fieldNotes: handles malformed serialized payloads gracefully', () => {
  assert.deepEqual(sanitizeFieldNotes(null), []);
  assert.deepEqual(sanitizeFieldNotes('not-an-array'), []);
  const cleaned = sanitizeFieldNotes([
    null,
    { text: '   ' },
    { id: 'ok1', text: 'Valid lead', roomLabel: 'L4', pinned: true },
  ]);
  assert.equal(cleaned.length, 1);
  assert.equal(cleaned[0].id, 'ok1');
  assert.equal(cleaned[0].pinned, true);
});
