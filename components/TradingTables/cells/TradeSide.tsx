import { cn } from '@/lib/utils';
import { useTranslations } from 'next-intl';
import React, { FC } from 'react';

export const TradeSideHeader: FC<{
  className?: string;
  style?: React.CSSProperties;
  align?: 'left' | 'right';
  title?: string;
}> = ({ className, style, align = 'left', title }) => {
  const t = useTranslations();
  return (
    <span
      className={cn(
        'inline-flex w-full min-w-[100px]',
        align === 'left' ? 'justify-start' : 'justify-end',
        align === 'left' ? 'text-left' : 'text-right',
        className,
      )}
      style={style}
    >
      {title ?? t('Type')}
    </span>
  );
};

export const TradeSideCell: FC<{
  className?: string;
  style?: React.CSSProperties;
  align?: 'left' | 'right';
  isBuy: boolean;
  useLongShort?: boolean;
  isTPSL?: boolean;
}> = ({ className, style, align = 'left', isBuy, useLongShort, isTPSL }) => {
  return (
    <span
      className={cn(
        'inline-flex w-full font-sans text-sm',
        align === 'left' ? 'justify-start' : 'justify-end',
        {
          'text-green-400': isBuy,
          'text-red-400': !isBuy,
        },
        className,
      )}
      style={style}
    >
      {isBuy
        ? useLongShort
          ? isTPSL
            ? 'Close Short'
            : 'Long'
          : 'Buy'
        : useLongShort
          ? isTPSL
            ? 'Close Long'
            : 'Short'
          : 'Sell'}
    </span>
  );
};
