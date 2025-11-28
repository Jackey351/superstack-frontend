import DisplayNumber from '@/components/DisplayNumber';
import { cn } from '@/lib/utils';
import numbro from 'numbro';
import React, { FC } from 'react';

export const AmountUSDWithNativeHeader: FC<{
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

export const AmountUSDWithNativeCell: FC<{
  className?: string;
  style?: React.CSSProperties;
  align?: 'left' | 'right';
  amountUSD: number;
  amountNative: number;
  txCount?: number;
  color: 'red' | 'green' | 'default';
}> = ({
  className,
  style,
  align = 'right',
  amountUSD,
  amountNative,
  txCount,
  color,
}) => {
  return (
    <div
      className={cn(
        'flex w-full min-w-[100px] flex-col gap-0.5 whitespace-nowrap',
        align === 'left' ? 'items-start' : 'items-end',
        className,
      )}
      style={style}
    >
      <DisplayNumber
        amount={amountUSD}
        prefix="$"
        className={cn({
          'text-red-400': color === 'red',
          'text-green-400': color === 'green',
          'text-slate-50': color === 'default',
        })}
      />
      <span className="text-[10px] text-slate-400">
        {numbro(amountNative).format({
          average: true,
          mantissa: 6,
          trimMantissa: true,
        })}
        {typeof txCount === 'number' && `/ ${txCount}`}
      </span>
    </div>
  );
};
