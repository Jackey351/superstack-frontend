import { cn } from '@/lib/utils';
import React, { FC, ReactNode } from 'react';

export const BasicTextHeader: FC<{
  className?: string;
  style?: React.CSSProperties;
  align?: 'left' | 'right';
  title: string;
}> = ({ className, style, align = 'right', title }) => {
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
      {title}
    </span>
  );
};

export const BasicTextCell: FC<{
  className?: string;
  style?: React.CSSProperties;
  align?: 'left' | 'right';
  text: ReactNode;
}> = ({ className, style, align = 'right', text }) => {
  return (
    <span
      className={cn(
        'flex w-full min-w-[100px] items-center gap-1 text-sm lg:text-xs',
        align === 'left' ? 'justify-start' : 'justify-end',
        align === 'left' ? 'text-left' : 'text-right',
        className,
      )}
      style={style}
    >
      {text}
    </span>
  );
};
