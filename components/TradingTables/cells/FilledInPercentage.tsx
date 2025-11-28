import DisplayNumber from '@/components/DisplayNumber';
import { cn } from '@/lib/utils';
import React, { FC } from 'react';

export const FilledInPercentageHeader: FC<{
  className?: string;
  style?: React.CSSProperties;
  align?: 'left' | 'right';
}> = ({ className, style, align = 'right' }) => {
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
      % Filled
    </span>
  );
};

export const FilledInPercentageCell: FC<{
  className?: string;
  style?: React.CSSProperties;
  align?: 'left' | 'right';
  filledInPercentage: number;
}> = ({ className, style, align = 'right', filledInPercentage }) => {
  return (
    <div
      className={cn(
        'flex w-full min-w-[100px] items-center gap-1 text-right text-sm lg:text-xs',
        align === 'left' ? 'justify-start' : 'justify-end',
        className,
      )}
      style={style}
    >
      {isNaN(filledInPercentage) ? (
        <span className="text-slate-500">-</span>
      ) : (
        <DisplayNumber amount={filledInPercentage} suffix="%" />
      )}
    </div>
  );
};
