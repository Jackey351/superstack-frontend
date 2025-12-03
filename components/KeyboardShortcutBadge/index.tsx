import { FC } from 'react';
import { cn } from '@/lib/utils';
import { KEYBOARD_SHORTCUTS, ShortcutKey } from '@/lib/keyboard-shortcuts';

interface KeyboardShortcutBadgeProps {
  /** Use a key from KEYBOARD_SHORTCUTS for consistent labels */
  shortcutKey?: ShortcutKey;
  /** Or provide a custom shortcut string */
  shortcut?: string;
  /** Override the label from KEYBOARD_SHORTCUTS or provide a custom one */
  label?: string;
  /** Whether to show the label next to the shortcut badge */
  showLabel?: boolean;
  className?: string;
}

const KeyboardShortcutBadge: FC<KeyboardShortcutBadgeProps> = ({
  shortcutKey,
  shortcut,
  label,
  showLabel = false,
  className,
}) => {
  const config = shortcutKey ? KEYBOARD_SHORTCUTS[shortcutKey] : null;
  const displayShortcut = config?.label ?? shortcut ?? '';
  const displayLabel = showLabel
    ? (label ??
      (config?.description && !shortcut ? config.description : undefined))
    : undefined;

  return (
    <div
      className={cn(
        'flex items-center gap-1.5 text-xs text-slate-500',
        displayLabel && 'gap-2',
        className,
      )}
    >
      <span className="flex items-center justify-center rounded bg-white/5 px-1.5 py-0.5 font-medium text-slate-400">
        {displayShortcut}
      </span>
      {displayLabel && <span>{displayLabel}</span>}
    </div>
  );
};

export default KeyboardShortcutBadge;
