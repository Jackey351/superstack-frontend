import { formatPerpsSizeFixed } from '@/lib/perpsPriceFormatter';
import { cn } from '@/lib/utils';
import { useSetAtom } from 'jotai';
import numbro from 'numbro';
import { FC, memo } from 'react';
import { limitPriceAtom } from '../../TradePanel/hooks/useSetLimitPrice';
import { Level } from './Container';
import { useActiveWallet } from '@/context/wallet';
import { AccountMode } from 'superstack-wallet-sdk';

interface OrderBookRowProps {
  book: Level;
  type: 'ask' | 'bid';
  priceType: 'native' | 'usd';
  totalSize: number;
  sortedBooks: Level[];
  szDecimals?: number;
  formatPrice: (
    price: number | string | undefined,
    useGrouping?: boolean,
  ) => string | number | undefined;
}

const usdFormatter = Intl.NumberFormat('en-US', {
  maximumFractionDigits: 0,
  minimumFractionDigits: 0,
});

export const OrderBookRowHeight = 20;

const OrderBookRow: FC<OrderBookRowProps> = memo(
  ({
    szDecimals,
    book,
    type,
    priceType,
    totalSize,
    sortedBooks,
    formatPrice,
  }) => {
    const { wallet } = useActiveWallet();
    const isUnifiedMode = wallet?.accountMode === AccountMode.Unified;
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
          'hover:bg-white-100 relative -mx-2 grid shrink-0 grid-cols-5 bg-gradient-to-r px-2 font-mono text-xs',
          !isUnifiedMode && 'cursor-pointer',
        )}
        onClick={() => {
          if (isUnifiedMode) {
            return;
          }
          const price = formatPrice(book.px, false);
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
          {formatPrice(book.px)}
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
