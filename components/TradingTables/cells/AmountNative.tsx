import DisplayNumber from '@/components/DisplayNumber';
import { cn } from '@/lib/utils';
import React, { FC } from 'react';

export const AmountNativeHeader: FC<{
  className?: string;
  style?: React.CSSProperties;
  align?: 'left' | 'right';
  title?: string;
}> = ({ className, style, align = 'right', title = 'Size' }) => {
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

export const AmountNativeCell: FC<{
  className?: string;
  style?: React.CSSProperties;
  align?: 'left' | 'right';
  amount: number;
  isBuy: boolean;
  symbol: string;
}> = ({ className, style, align = 'right', amount, isBuy, symbol }) => {
  return (
    <DisplayNumber
      amount={amount}
      className={cn(
        'inline-flex w-full',
        align === 'left' ? 'justify-start' : 'justify-end',
        {
          'text-green-400': isBuy,
          'text-red-400': !isBuy,
        },
        className,
      )}
      style={style}
      decimalsCount="all"
      suffix={` ${symbol}`}
    />
  );
};
