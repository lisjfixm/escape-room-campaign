import test from 'node:test';
import assert from 'node:assert/strict';
import { computeFocusTrapNextIndex, computeRovingTabIndex, FOCUSABLE_SELECTOR } from './uiFocus';

test('uiFocus: computeFocusTrapNextIndex wraps cleanly on first/last elements and container focus', () => {
  assert.equal(computeFocusTrapNextIndex(0, -1, false), null);
  assert.equal(computeFocusTrapNextIndex(1, 0, false), 0);
  assert.equal(computeFocusTrapNextIndex(1, 0, true), 0);

  // Focus on dialog container (-1) -> Tab goes to first, Shift+Tab goes to last
  assert.equal(computeFocusTrapNextIndex(4, -1, false), 0);
  assert.equal(computeFocusTrapNextIndex(4, -1, true), 3);

  // At boundaries -> wrap around
  assert.equal(computeFocusTrapNextIndex(4, 3, false), 0);
  assert.equal(computeFocusTrapNextIndex(4, 0, true), 3);

  // In the middle -> let native browser tab order advance
  assert.equal(computeFocusTrapNextIndex(4, 1, false), null);
  assert.equal(computeFocusTrapNextIndex(4, 2, true), null);
});

test('uiFocus: computeRovingTabIndex supports ArrowRight, ArrowLeft, Home, and End', () => {
  assert.equal(computeRovingTabIndex(4, 0, 'ArrowRight'), 1);
  assert.equal(computeRovingTabIndex(4, 3, 'ArrowRight'), 0);
  assert.equal(computeRovingTabIndex(4, 0, 'ArrowLeft'), 3);
  assert.equal(computeRovingTabIndex(4, 2, 'ArrowLeft'), 1);
  assert.equal(computeRovingTabIndex(4, 2, 'Home'), 0);
  assert.equal(computeRovingTabIndex(4, 1, 'End'), 3);
  assert.equal(computeRovingTabIndex(4, 1, 'Enter'), null);
  assert.equal(computeRovingTabIndex(0, 0, 'ArrowRight'), null);
});

test('uiFocus: FOCUSABLE_SELECTOR covers standard interactive elements without disabled nodes', () => {
  assert.ok(FOCUSABLE_SELECTOR.includes('button:not([disabled])'));
  assert.ok(FOCUSABLE_SELECTOR.includes('a[href]'));
  assert.ok(FOCUSABLE_SELECTOR.includes('[tabindex]:not([tabindex="-1"])'));
});
