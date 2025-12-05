export const KEYBOARD_SHORTCUTS = {
  // Global shortcuts
  SEARCH: { key: 'k', meta: true, svg: '/hotkey_k.svg', description: 'Search' },
  PROFILE: {
    key: '/',
    meta: false,
    svg: '/hotkey_slash.svg',
    description: 'Profile',
  },
  TRACKER: {
    key: 'e',
    meta: true,
    svg: '/hotkey_e.svg',
    description: 'Tracker',
  },
  WATCHLIST: {
    key: 's',
    meta: true,
    svg: '/hotkey_s.svg',
    description: 'Watchlist',
  },

  // Search modal shortcuts
  NAVIGATE_UP: {
    key: 'ArrowUp',
    meta: false,
    svg: '/hotkey_up.svg',
    description: 'Navigate',
  },
  NAVIGATE_DOWN: {
    key: 'ArrowDown',
    meta: false,
    svg: '/hotkey_down.svg',
    description: 'Navigate',
  },
  SWITCH_TAB_LEFT: {
    key: 'ArrowLeft',
    meta: false,
    svg: '/hotkey_left.svg',
    description: 'Switch Tabs',
  },
  SWITCH_TAB_RIGHT: {
    key: 'ArrowRight',
    meta: false,
    svg: '/hotkey_right.svg',
    description: 'Switch Tabs',
  },
  SELECT: {
    key: 'Enter',
    meta: false,
    svg: '/hotkey_enter.svg',
    description: 'Select',
  },
  CLOSE: {
    key: 'Escape',
    meta: false,
    svg: '/hotkey_esc.svg',
    description: 'Close',
  },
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
