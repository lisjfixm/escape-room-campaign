import { RefObject, useEffect } from 'react';
import { computeFocusTrapNextIndex, FOCUSABLE_SELECTOR } from '../game/uiFocus';

function getVisibleFocusableElements(container: HTMLElement): HTMLElement[] {
  const nodes = Array.from(container.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR));
  return nodes.filter((el) => {
    if (el.getAttribute('aria-hidden') === 'true') return false;
    // Roving-tab controls (tabIndex = -1) are skipped by native Tab; exclude them
    // so the trap's wrap-around index stays aligned with the real tab order.
    if (el.tabIndex === -1) return false;
    const style = window.getComputedStyle(el);
    if (style.display === 'none' || style.visibility === 'hidden') return false;
    return true;
  });
}

/**
 * Traps Tab / Shift+Tab keyboard navigation inside an active modal dialog container,
 * focuses the dialog when mounted, and restores focus to the previously focused
 * element when the dialog closes.
 */
export function useModalFocusTrap(
  containerRef: RefObject<HTMLElement | null>,
  active: boolean,
  focusKey?: string | number | null,
): void {
  useEffect(() => {
    if (!active) return;

    const previouslyFocused =
      document.activeElement instanceof HTMLElement ? document.activeElement : null;

    containerRef.current?.focus({ preventScroll: true });

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== 'Tab') return;
      const container = containerRef.current;
      if (!container) return;

      // If a nested modal (e.g. ModularAssetPreviewModal inside Notebook) is open above us,
      // only the top-most dialog that contains or owns the active element should handle Tab.
      const openDialogs = document.querySelectorAll<HTMLElement>('[role="dialog"]');
      const topDialog = openDialogs[openDialogs.length - 1];
      if (topDialog && !topDialog.contains(container) && topDialog !== container) {
        return;
      }

      const focusables = getVisibleFocusableElements(container);
      if (focusables.length === 0) {
        e.preventDefault();
        container.focus({ preventScroll: true });
        return;
      }

      const activeEl = document.activeElement as HTMLElement | null;
      const currentIndex = activeEl ? focusables.indexOf(activeEl) : -1;
      const nextIndex = computeFocusTrapNextIndex(focusables.length, currentIndex, e.shiftKey);
      if (nextIndex !== null) {
        e.preventDefault();
        focusables[nextIndex]?.focus();
      }
    };

    window.addEventListener('keydown', onKeyDown, true);
    return () => {
      window.removeEventListener('keydown', onKeyDown, true);
      if (previouslyFocused && document.contains(previouslyFocused)) {
        previouslyFocused.focus({ preventScroll: true });
      }
    };
  }, [active, containerRef, focusKey]);
}
