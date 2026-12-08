import test from 'node:test';
import assert from 'node:assert/strict';
import { resolveCrosshairContext } from './crosshairHint';

test('resolveCrosshairContext surfaces equipped item on action and dual targets only', () => {
  const withItem = resolveCrosshairContext('action', false, '生鏽小鐵鉤');
  assert.equal(withItem.actionMode, 'use_item');
  assert.equal(withItem.equippedItemName, '生鏽小鐵鉤');
  assert.equal(withItem.showDualInspectHint, false);

  const dualDesktop = resolveCrosshairContext('dual', false, '萬用鑰匙');
  assert.equal(dualDesktop.actionMode, 'use_item');
  assert.equal(dualDesktop.equippedItemName, '萬用鑰匙');
  assert.equal(dualDesktop.showDualInspectHint, true);

  const inspectOnly = resolveCrosshairContext('inspect', false, '萬用鑰匙');
  assert.equal(inspectOnly.actionMode, 'inspect');
  assert.equal(inspectOnly.equippedItemName, null);
  assert.equal(inspectOnly.showDualInspectHint, false);
});

test('resolveCrosshairContext falls back cleanly when item is empty or on mobile', () => {
  const noItem = resolveCrosshairContext('dual', true, '   ');
  assert.equal(noItem.actionMode, 'interact');
  assert.equal(noItem.equippedItemName, null);
  assert.equal(noItem.showDualInspectHint, false);
});
