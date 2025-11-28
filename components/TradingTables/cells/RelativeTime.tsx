import { cn } from '@/lib/utils';
import dayjs from 'dayjs';
import React, { FC } from 'react';

export const RelativeTimeHeader: FC<{
  className?: string;
  style?: React.CSSProperties;
  align?: 'left' | 'right';
}> = ({ className, style, align = 'left' }) => {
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
      Date
    </span>
  );
};

export const RelativeTimeCell: FC<{
  className?: string;
  style?: React.CSSProperties;
  align?: 'left' | 'right';
  unixTimestamp: number;
}> = ({ className, style, align = 'left', unixTimestamp }) => {
  return (
    <span
      className={cn(
        'inline-block w-full min-w-[100px] font-sans text-[13px] text-slate-400',
        align === 'left' ? 'justify-start' : 'justify-end',
        className,
      )}
      style={style}
    >
      {dayjs.unix(unixTimestamp).fromNow(false)}
    </span>
  );
};
