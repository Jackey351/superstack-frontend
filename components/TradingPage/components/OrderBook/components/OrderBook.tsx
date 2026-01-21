import { cn } from '@/lib/utils';
import { useTranslations } from 'next-intl';
import { FC, useEffect, useMemo, useRef } from 'react';
import { useMeasure } from 'react-use';
import { UseMeasureRef } from 'react-use/lib/useMeasure';
import { Level } from './Container';
import OrderBookRow from './OrderBookRow';

const OrderBook: FC<{
  szDecimals?: number;
  className?: string;
  priceType: 'native' | 'usd';
  asks: Level[];
  bids: Level[];
  wholeSize: [number, number];
  symbol: string;
  displayName?: string;
  askOrderBookRef?: UseMeasureRef<HTMLDivElement>;
  formatPrice: (
    price: number | string | undefined,
    useGrouping?: boolean,
  ) => string | number | undefined;
}> = ({
  wholeSize,
  szDecimals,
  className,
  priceType,
  asks,
  bids,
  symbol,
  displayName,
  askOrderBookRef,
  formatPrice,
}) => {
  const t = useTranslations();
  const hasInitializedRef = useRef(false);
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const [scrollContainerMeasureRef] = useMeasure<HTMLDivElement>();

  const sortedAsks = useMemo(() => {
    return asks.toSorted((a, b) => Number(a.px) - Number(b.px));
  }, [asks]);

  const sortedBids = useMemo(() => {
    return bids.toSorted((a, b) => Number(b.px) - Number(a.px));
  }, [bids]);

  const totalSize = useMemo(() => {
    return [...sortedAsks, ...sortedBids].reduce(
      (sum, b) => sum + Number(b.sz),
      0,
    );
  }, [sortedAsks, sortedBids]);

  const spread = useMemo(() => {
    if (!sortedAsks[0]?.px || !sortedBids[0]?.px) return;
    const askDecimals =
      formatPrice(sortedAsks[0].px)?.toString().split('.')[1]?.length ?? 0;
    const bidDecimals =
      formatPrice(sortedBids[0].px)?.toString().split('.')[1]?.length ?? 0;
    return (Number(sortedAsks[0].px) - Number(sortedBids[0].px)).toFixed(
      Math.max(askDecimals, bidDecimals, 0),
    );
  }, [sortedAsks, sortedBids, formatPrice]);

  const maxRows = Math.max(sortedAsks.length, sortedBids.length);

  const showAsks = useMemo(() => {
    const result: (Level | null)[] = [...sortedAsks.toReversed()];
    while (result.length < maxRows) {
      result.unshift(null);
    }
    return result;
  }, [sortedAsks, maxRows]);

  const showBids = useMemo(() => {
    const result: (Level | null)[] = [...sortedBids];
    while (result.length < maxRows) {
      result.push(null);
    }
    return result;
  }, [sortedBids, maxRows]);

  useEffect(() => {
    if (
      scrollContainerRef.current &&
      (sortedAsks.length > 0 || sortedBids.length > 0) &&
      !hasInitializedRef.current
    ) {
      const container = scrollContainerRef.current;
      const scrollHeight = container.scrollHeight;
      const clientHeight = container.clientHeight;
      const scrollToY = (scrollHeight - clientHeight) / 2;

      requestAnimationFrame(() => {
        container.scrollTop = scrollToY;
        hasInitializedRef.current = true; // Mark as initialized
      });
    }
  }, [sortedAsks.length, sortedBids.length]);

  const [totalFullSize, fullBidsSizePercentage, fullAsksSizePercentage] =
    useMemo(() => {
      const total = (wholeSize[0] ?? 0) + (wholeSize[1] ?? 0);
      const fullBidsSizePercentage = (100 * (wholeSize[0] ?? 0)) / total;
      const fullAsksSizePercentage = (100 * (wholeSize[1] ?? 0)) / total;
      return [total, fullBidsSizePercentage, fullAsksSizePercentage];
    }, [wholeSize]);

  return (
    <div className={cn('flex flex-1 flex-col overflow-hidden', className)}>
      <div className="border-white-200 grid grid-cols-5 border-b px-2 pt-0 pb-1 text-xs text-slate-500">
        <span>{t('Price')}</span>
        <span className="col-span-2 text-right whitespace-nowrap">
          {t('Size')} ({priceType === 'usd' ? 'USD' : displayName || symbol})
        </span>
        <span className="col-span-2 text-right whitespace-nowrap">
          {t('orderbook_total')} (
          {priceType === 'usd' ? 'USD' : displayName || symbol})
        </span>
      </div>

      <div
        ref={(ele) => {
          scrollContainerRef.current = ele;
          if (ele) {
            scrollContainerMeasureRef(ele);
          }
        }}
        className="hide-scrollbar flex-1 justify-center overflow-auto px-2"
      >
        {/* Ask rows */}
        <div ref={askOrderBookRef} className="ask-orderbook-rows w-full">
          {showAsks.map((ask, i) =>
            ask ? (
              <OrderBookRow
                key={`ask-${i}`}
                book={ask}
                type="ask"
                szDecimals={szDecimals}
                priceType={priceType}
                totalSize={totalSize}
                sortedBooks={sortedAsks}
                formatPrice={formatPrice}
              />
            ) : (
              <div key={`ask-empty-${i}`} className="h-5 shrink-0" />
            ),
          )}
        </div>
        {/* Spread centered */}
        {sortedAsks.length || sortedBids.length ? (
          <div className="-mx-2 flex h-5 w-auto items-center justify-center gap-1 border-y border-white/2 bg-white/2 py-0.5 text-xs font-medium text-slate-400">
            <span className="col-span-2">{t('Spread')}</span>
            <span>{spread}</span>
            {sortedAsks[0] && sortedBids[0] && (
              <span className="col-span-2">
                (
                {(
                  ((Number(sortedAsks[0].px) - Number(sortedBids[0].px)) /
                    ((Number(sortedAsks[0].px) + Number(sortedBids[0].px)) /
                      2)) *
                  100
                ).toFixed(3)}
                %)
              </span>
            )}
          </div>
        ) : null}
        {/* Bid rows */}
        <div className="bid-orderbook-rows w-full">
          {showBids.map((bid, i) =>
            bid ? (
              <OrderBookRow
                key={`bid-${i}`}
                book={bid}
                type="bid"
                szDecimals={szDecimals}
                priceType={priceType}
                totalSize={totalSize}
                sortedBooks={sortedBids}
                formatPrice={formatPrice}
              />
            ) : (
              <div key={`bid-empty-${i}`} className="h-5 shrink-0" />
            ),
          )}
        </div>
      </div>
      <div className="flex w-full items-center justify-between gap-2 px-2 py-1">
        <div className="flex h-8 flex-1 gap-0.5 overflow-hidden">
          <div
            className="text-md flex items-center gap-1.5 rounded bg-[#00B2681A] px-2 font-medium text-green-500 transition-all duration-200"
            style={{
              width:
                totalFullSize === 0
                  ? '50%'
                  : `calc(max(20%, ${fullBidsSizePercentage}%) )`,
              minWidth: '20%',
            }}
          >
            <span className="font-medium text-slate-50">B </span>
            <span>
              {totalFullSize !== 0 ? Math.round(fullBidsSizePercentage) : 0}%
            </span>
          </div>
          <div
            className="text-md flex items-center justify-end gap-1.5 rounded bg-[#EB47671A] px-2 font-medium text-red-500 transition-all duration-200"
            style={{
              width:
                totalFullSize === 0
                  ? '50%'
                  : `calc(max(20%, ${fullAsksSizePercentage}%) )`,
              minWidth: '20%',
            }}
          >
            <span>
              {totalFullSize !== 0 ? Math.round(fullAsksSizePercentage) : 0}%
            </span>
            <span className="font-medium text-slate-50">S</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default OrderBook;
