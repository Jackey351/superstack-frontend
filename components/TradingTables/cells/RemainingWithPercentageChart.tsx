import DisplayNumber from '@/components/DisplayNumber';
import { Separator } from '@/components/ui/separator';
import { cn } from '@/lib/utils';
import numbro from 'numbro';
import React, { FC } from 'react';

export const RemainingWithPercentageChartHeader: FC<{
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
      Remaining
    </span>
  );
};

export const RemainingWithPercentageChartCell: FC<{
  className?: string;
  style?: React.CSSProperties;
  align?: 'left' | 'right';
  remainingUSD: number;
  remainingPercentage: number;
}> = ({
  className,
  style,
  align = 'right',
  remainingUSD,
  remainingPercentage,
}) => {
  return (
    <div
      className={cn(
        'flex w-full flex-col items-end gap-1.5 whitespace-nowrap text-slate-400',
        align === 'left' ? 'items-start' : 'items-end',
        className,
      )}
      style={style}
    >
      <div className="flex items-center gap-2">
        <span>
          {numbro(remainingPercentage).format({
            mantissa: 2,
            trimMantissa: true,
            output: 'percent',
          })}
        </span>
        <Separator orientation="vertical" className="bg-dark-800 h-3!" />
        <DisplayNumber amount={remainingUSD} prefix="$" />
      </div>
      <div className="flex h-1 w-[110px] justify-end overflow-hidden rounded-full bg-white/10">
        <div
          style={{
            flexGrow: 0,
            flexShrink: 0,
            flexBasis: `${remainingPercentage * 100}%`,
          }}
          className="h-full rounded-full bg-slate-100"
        />
      </div>
    </div>
  );
};
