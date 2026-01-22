import DisplayNumber, { formatNumber } from '@/components/DisplayNumber';
import { calculatePnlPercentage, cn } from '@/lib/utils';
import { FC, useMemo } from 'react';

const Statistics: FC<{
  totalAccountValue: number;
  totalDayUpnl: number;
}> = ({ totalDayUpnl, totalAccountValue }) => {
  const totalPnlPercentage = useMemo(() => {
    return totalAccountValue === 0
      ? 0
      : calculatePnlPercentage(totalDayUpnl, totalAccountValue) * 100;
  }, [totalAccountValue, totalDayUpnl]);

  return (
    <div className="my-6 flex flex-col gap-2">
      <div className="flex items-center justify-center gap-1 text-4xl">
        <span className="text-3xl text-slate-500">$</span>
        {formatNumber({
          amount: totalAccountValue,
          decimalsCount: 2,
          zerosLengthForFootnote: 6,
          customFormat: {
            thousandSeparated: true,
            mantissa: 2,
            optionalMantissa: true,
            trimMantissa: false,
          },
        })}
      </div>

      <div className="flex items-center justify-center gap-2">
        <DisplayNumber
          amount={totalDayUpnl}
          prefix="$"
          showSign
          colored
          className={cn('', {
            'text-green-400': totalDayUpnl >= 0,
            'text-red-400': totalDayUpnl < 0,
          })}
        />
        {isFinite(totalPnlPercentage) && (
          <DisplayNumber
            amount={totalPnlPercentage}
            suffix="%"
            showSign
            colored
            className={cn('rounded-md px-1 py-0.5', {
              'bg-green-400/10 text-green-400': totalPnlPercentage >= 0,
              'bg-red-400/10 text-red-400': totalPnlPercentage < 0,
            })}
          />
        )}
      </div>
    </div>
  );
};

export default Statistics;
