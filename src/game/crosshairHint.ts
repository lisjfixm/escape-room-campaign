export type CrosshairHoverKind = 'action' | 'inspect' | 'dual';

export interface CrosshairContext {
  actionMode: 'inspect' | 'interact' | 'use_item';
  equippedItemName: string | null;
  showDualInspectHint: boolean;
}

/**
 * Resolves exact optical crosshair prompt mode based on hovered target kind,
 * viewport input mode, and whether the player currently holds a selected item.
 */
export function resolveCrosshairContext(
  hoverKind: CrosshairHoverKind,
  isMobileMode: boolean,
  selectedItemName: string | null | undefined,
): CrosshairContext {
  const trimmed = selectedItemName?.trim() ? selectedItemName.trim() : null;
  const canUseEquipped = hoverKind !== 'inspect' && trimmed !== null;

  return {
    actionMode: hoverKind === 'inspect' ? 'inspect' : canUseEquipped ? 'use_item' : 'interact',
    equippedItemName: canUseEquipped ? trimmed : null,
    showDualInspectHint: hoverKind === 'dual' && !isMobileMode,
  };
}
