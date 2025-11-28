import { cn } from '@/lib/utils';
import dayjs from 'dayjs';
import { useTranslations } from 'next-intl';
import React, { FC } from 'react';

export const DateTimeHeader: FC<{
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
        className,
      )}
      style={style}
    >
      {title ?? t('Date')}
    </span>
  );
};

export const DateTimeCell: FC<{
  className?: string;
  style?: React.CSSProperties;
  align?: 'left' | 'right';
  unixTimestamp: number;
  format?: string;
}> = ({
  className,
  style,
  align = 'left',
  unixTimestamp,
  format = 'MM/DD/YY HH:mm:ss',
}) => {
  return (
    <span
      className={cn(
        'flex w-full min-w-[100px] items-center font-sans text-sm text-slate-400',
        align === 'left' ? 'justify-start' : 'justify-end',
        align === 'left' ? 'text-left' : 'text-right',
        className,
      )}
      style={style}
    >
      {dayjs.unix(unixTimestamp).format(format)}
    </span>
  );
};
