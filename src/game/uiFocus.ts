/**
 * Pure keyboard focus-cycling helpers for accessible modal dialogs.
 * Kept DOM-independent so focus wrap-around rules are covered by node:test.
 */

export const FOCUSABLE_SELECTOR = [
  'a[href]',
  'button:not([disabled])',
  'input:not([disabled]):not([type="hidden"])',
  'select:not([disabled])',
  'textarea:not([disabled])',
  '[tabindex]:not([tabindex="-1"])',
].join(', ');

/**
 * Given the count of focusable controls inside a modal, the index of the currently
 * focused element (-1 if focus is on the dialog container itself or outside), and
 * whether Shift+Tab was pressed, returns the index to focus next when wrapping is needed,
 * or null to allow native browser Tab movement inside the dialog.
 */
export function computeFocusTrapNextIndex(
  count: number,
  currentIndex: number,
  shiftKey: boolean,
): number | null {
  if (count <= 0) return null;
  if (count === 1) return 0;

  if (shiftKey) {
    if (currentIndex <= 0) {
      return count - 1;
    }
    return null;
  }

  if (currentIndex === -1) {
    return 0;
  }
  if (currentIndex >= count - 1) {
    return 0;
  }
  return null;
}

/**
 * Computes the next tab index for roving-tabindex horizontal tablists
 * supporting ArrowRight, ArrowLeft, Home, and End.
 */
export function computeRovingTabIndex(
  count: number,
  currentIndex: number,
  key: string,
): number | null {
  if (count <= 0) return null;
  if (key === 'ArrowRight') return (currentIndex + 1) % count;
  if (key === 'ArrowLeft') return (currentIndex - 1 + count) % count;
  if (key === 'Home') return 0;
  if (key === 'End') return count - 1;
  return null;
}
