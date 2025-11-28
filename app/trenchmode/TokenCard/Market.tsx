import { cn, formatMoneyAmount } from '@/lib/utils';
import React, { FC } from 'react';
import { formatNumber } from '@/components/DisplayNumber';

const Market: FC<{
  people: number;
  volume: number;
  marketCap: number;
}> = ({ people, volume, marketCap }) => {
  return (
    <div className="flex items-center gap-3 text-xs">
      <div className="flex items-end gap-1">
        <span className="mb-[1px] text-xs text-slate-500">H</span>
        <div className="font-mono text-sm">
          {people >= 1000
            ? // numbro(people).format({
              //     thousandSeparated: true,
              //     mantissa: 2,
              //     trimMantissa: true,
              //     average: true,
              //     optionalMantissa: true,
              //     lowPrecision: false,
              //     abbreviations: {
              //       thousand: 'K',
              //       million: 'M',
              //       billion: 'B',
              //     },
              //   })
              formatNumber({ amount: people, optionalMantissa: true })
            : //  numbro(people).format({
              //     thousandSeparated: true,
              //     mantissa: 2,
              //     trimMantissa: true,
              //   })
              formatNumber({
                amount: people,
                optionalMantissa: true,
                decimalsCount: 'all',
              })}
        </div>
      </div>
      <div className="flex items-end gap-1">
        <span className="mb-[1px] text-xs text-slate-500">V</span>
        <span className="font-mono text-sm">{formatMoneyAmount(volume)}</span>
      </div>
      <div className={cn('flex items-end gap-1')}>
        <span className="mb-[1px] text-xs text-slate-500">MC</span>
        <span
          className={cn(
            'font-mono text-sm',
            marketCap > 100000
              ? 'text-brand-yellow'
              : marketCap > 30000
                ? 'text-brand-primary'
                : 'text-slate-50',
          )}
        >
          {formatMoneyAmount(marketCap)}
        </span>
      </div>
    </div>
  );
};

export default Market;
