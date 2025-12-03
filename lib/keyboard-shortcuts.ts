export const KEYBOARD_SHORTCUTS = {
  // Global shortcuts
  SEARCH: { key: 'k', meta: true, label: '⌘ K', description: 'Search' },
  PROFILE: { key: '/', meta: false, label: '/', description: 'Profile' },
  TRACKER: { key: 'e', meta: true, label: '⌘ E', description: 'Tracker' },

  // Search modal shortcuts
  NAVIGATE_UP: {
    key: 'ArrowUp',
    meta: false,
    label: '↑',
    description: 'Navigate',
  },
  NAVIGATE_DOWN: {
    key: 'ArrowDown',
    meta: false,
    label: '↓',
    description: 'Navigate',
  },
  SWITCH_TAB_LEFT: {
    key: 'ArrowLeft',
    meta: false,
    label: '←',
    description: 'Switch Tabs',
  },
  SWITCH_TAB_RIGHT: {
    key: 'ArrowRight',
    meta: false,
    label: '→',
    description: 'Switch Tabs',
  },
  SELECT: { key: 'Enter', meta: false, label: '↵', description: 'Select' },
  CLOSE: { key: 'Escape', meta: false, label: 'Esc', description: 'Close' },
} as const;

export type ShortcutKey = keyof typeof KEYBOARD_SHORTCUTS;

export function matchesShortcut(
  event: KeyboardEvent,
  shortcut: (typeof KEYBOARD_SHORTCUTS)[ShortcutKey],
): boolean {
  const metaPressed = event.metaKey || event.ctrlKey;

  if (shortcut.meta && !metaPressed) return false;
  if (!shortcut.meta && metaPressed) return false;

  return event.key.toLowerCase() === shortcut.key.toLowerCase();
}

export function isInputElement(target: EventTarget | null): boolean {
  if (!target || !(target instanceof HTMLElement)) return false;

  return (
    target.tagName === 'INPUT' ||
    target.tagName === 'TEXTAREA' ||
    target.isContentEditable
  );
}
