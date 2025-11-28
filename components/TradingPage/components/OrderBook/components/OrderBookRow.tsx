import {
  formatPerpsPriceFixed,
  formatPerpsSizeFixed,
} from '@/lib/perpsPriceFormatter';
import { cn } from '@/lib/utils';
import { WsL2BookEvent } from '@nktkas/hyperliquid';
import { useSetAtom } from 'jotai';
import numbro from 'numbro';
import { FC, memo } from 'react';
import { limitPriceAtom } from '../../TradePanel/hooks/useSetLimitPrice';

interface OrderBookRowProps {
  book: WsL2BookEvent['levels'][number][number];
  type: 'ask' | 'bid';
  priceType: 'native' | 'usd';
  totalSize: number;
  sortedBooks: WsL2BookEvent['levels'][number];
  szDecimals?: number;
}

const usdFormatter = Intl.NumberFormat('en-US', {
  maximumFractionDigits: 0,
  minimumFractionDigits: 0,
});

export const OrderBookRowHeight = 20;

const OrderBookRow: FC<OrderBookRowProps> = memo(
  ({ szDecimals, book, type, priceType, totalSize, sortedBooks }) => {
    const currentSize = sortedBooks
      .slice(0, sortedBooks.findIndex((b) => b.px === book.px) + 1)
      .reduce((sum, b) => sum + Number(b.sz), 0);
    const currentSizeUSD = sortedBooks
      .slice(0, sortedBooks.findIndex((b) => b.px === book.px) + 1)
      .reduce((sum, b) => sum + Number(b.sz) * Number(b.px), 0);
    const percentage = (currentSize / totalSize) * 100;

    const setLimitPrice = useSetAtom(limitPriceAtom);

    return (
      <div
        className={cn(
          'hover:bg-white-100 relative -mx-2 grid shrink-0 cursor-pointer grid-cols-5 bg-gradient-to-r px-2 font-mono text-xs',
        )}
        onClick={() => {
          const price = formatPerpsPriceFixed(book.px, szDecimals, {
            useGrouping: false,
          });
          setLimitPrice(Number(price).toString() ?? false);
        }}
        style={{ height: OrderBookRowHeight }}
      >
        <div className="absolute top-0 bottom-0 -left-2 flex h-full w-full items-center">
          <div
            className={cn(
              'h-5 transition-all duration-200',
              type === 'ask' ? 'bg-[#EB4767]/10' : 'bg-[#00B268]/10',
            )}
            style={{
              width: `${percentage}%`,
            }}
          />
        </div>
        <span
          className={cn(
            'col-span-1 flex items-center whitespace-nowrap',
            type === 'ask' ? 'text-red-500' : 'text-green-500',
          )}
        >
          {formatPerpsPriceFixed(book.px, szDecimals, {
            useGrouping: true,
          })}
        </span>
        <span className="col-span-2 flex items-center justify-end text-center whitespace-nowrap text-slate-50">
          {priceType === 'usd'
            ? usdFormatter.format(Number(book.sz) * Number(book.px))
            : formatPerpsSizeFixed(book.sz, szDecimals)}
        </span>
        <span className="col-span-2 flex items-center justify-end text-center whitespace-nowrap text-slate-50">
          {priceType === 'usd'
            ? usdFormatter.format(currentSizeUSD)
            : numbro(currentSize).format({
                thousandSeparated: true,
                mantissa: szDecimals ?? 4,
                trimMantissa: true,
              })}
        </span>
      </div>
    );
  },
);

OrderBookRow.displayName = 'OrderBookRow';

export default OrderBookRow;
