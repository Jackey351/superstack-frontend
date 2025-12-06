import { cn, formatTimeElapsed } from '@/lib/utils';
import React, { FC, useCallback } from 'react';
import { TradesWsEvent } from '@nktkas/hyperliquid';

import numeral from 'numeral';

const Trade: FC<{
  className?: string;
  priceType: 'native' | 'usd';
  symbol: string;
  trades: TradesWsEvent;
}> = ({ className, priceType, symbol, trades }) => {
  const renderOrderRow = useCallback(
    (_trades: TradesWsEvent, trade: TradesWsEvent[number]) => {
      return (
        <div
          className={cn(
            'relative grid h-6 grid-cols-3 bg-gradient-to-r font-mono text-[11px]',
          )}
        >
          <div className="absolute top-0 left-0 flex h-full w-full items-center">
            <div
              className={cn(
                'h-[22px] bg-gradient-to-r',
                trade.side === 'A'
                  ? 'from-brand-primary/0 to-brand-primary/30'
                  : 'from-green-500/0 to-green-500/30',
              )}
              // style={{
              //   width: `${(books
              //     .slice(0, books.indexOf(book) + 1)
              //     .reduce((sum, b) => sum + b.n, 0) /
              //     books.reduce((sum, b) => sum + b.n, 0)) * 100}%`,
              // }}
            />
          </div>
          <span
            className={trade.side === 'A' ? 'text-red-500' : 'text-green-500'}
          >
            {trade.px}
          </span>
          <span className="text-right">
            {priceType === 'native'
              ? trade.sz
              : numeral(trade.sz).multiply(trade.px).format('0,0.00')}
          </span>
          <span className="text-right">{formatTimeElapsed(trade.time)}</span>
        </div>
      );
    },
    [priceType],
  );

  return (
    <div className={cn('flex-1 overflow-y-auto', className)}>
      <div className="mb-2 grid grid-cols-3 px-2 font-mono text-[11px] text-gray-400">
        <span>Price</span>
        <span className="text-right">
          Amount({priceType === 'native' ? symbol : 'USD'})
        </span>
        <span className="text-right">Age</span>
      </div>

      <div className="px-2">
        {trades.map((trade, i) => (
          <div key={`trade-${i}`}>{renderOrderRow(trades, trade)}</div>
        ))}
      </div>
    </div>
  );
};

export default Trade;
