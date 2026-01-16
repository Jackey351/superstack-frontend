import React, { FC, useCallback, useState } from 'react';
import Copy from '@/public/content_copy.svg';
import { Check } from 'lucide-react';
import { cn } from '@/lib/utils';
import copy from 'copy-to-clipboard';
import { toast } from 'sonner';
import { useTranslations } from 'next-intl';

const CopyIcon: FC<{
  value: string;
  className?: string;
  displayText?: string;
  textClassName?: string;
  iconClassName?: string;
  toastMessage?: string;
}> = ({
  value,
  className,
  displayText,
  textClassName,
  iconClassName,
  toastMessage,
}) => {
  const t = useTranslations();
  const [copied, setCopied] = useState(false);

  const handleCopy = useCallback(
    (e: React.MouseEvent) => {
      e.preventDefault();
      e.stopPropagation();
      copy(value);
      toast.success(toastMessage ?? t('Copied_to_clipboard'));
      setCopied(true);

      setTimeout(() => {
        setCopied(false);
      }, 1000);
    },
    [value, t, toastMessage],
  );

  if (displayText) {
    return (
      <div className="flex items-center gap-2">
        <span
          className={cn('cursor-pointer', textClassName)}
          onClick={handleCopy}
        >
          {displayText}
        </span>
        <div
          className={cn('size-4 cursor-pointer', className)}
          onClick={handleCopy}
        >
          {copied ? (
            <Check className={cn('size-4', iconClassName)} />
          ) : (
            <Copy className={cn('size-4', iconClassName)} />
          )}
        </div>
      </div>
    );
  }

  return (
    <div
      className={cn(
        'size-4 cursor-pointer transition-colors duration-200 hover:text-slate-50',
        className,
      )}
      onClick={handleCopy}
    >
      {copied ? (
        <Check className={cn('size-4', iconClassName)} />
      ) : (
        <Copy className={cn('size-4', iconClassName)} />
      )}
    </div>
  );
};

export default CopyIcon;
