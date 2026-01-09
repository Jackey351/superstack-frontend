import { FC } from 'react';
import Image from 'next/image';
import { cn } from '@/lib/utils';
import { createKeyboardShortcuts, ShortcutKey } from '@/lib/keyboard-shortcuts';
import { useTranslations } from 'next-intl';

interface KeyboardShortcutBadgeProps {
  /** Use a key from KEYBOARD_SHORTCUTS for consistent labels */
  shortcutKey?: ShortcutKey;
  /** Or provide a custom shortcut SVG path */
  shortcut?: string;
  /** Override the label from KEYBOARD_SHORTCUTS or provide a custom one */
  label?: string;
  /** Whether to show the label next to the shortcut badge */
  showLabel?: boolean;
  className?: string;
  iconClassName?: string;
}

const KeyboardShortcutBadge: FC<KeyboardShortcutBadgeProps> = ({
  shortcutKey,
  shortcut,
  label,
  showLabel = false,
  className,
  iconClassName,
}) => {
  const t = useTranslations();
  const shortcuts = createKeyboardShortcuts(t);
  const config = shortcutKey ? shortcuts[shortcutKey] : null;
  const svgPath = config?.svg ?? shortcut;
  const displayLabel = showLabel
    ? (label ??
      (config?.description && !shortcut ? config.description : undefined))
    : undefined;

  if (!svgPath) return null;

  return (
    <div
      className={cn(
        'flex items-center gap-1.5 text-xs text-slate-500',
        displayLabel && 'gap-2',
        className,
      )}
    >
      <Image
        src={svgPath}
        alt=""
        width={20}
        height={20}
        className={iconClassName}
      />
      {displayLabel && <span>{displayLabel}</span>}
    </div>
  );
};

export default KeyboardShortcutBadge;
