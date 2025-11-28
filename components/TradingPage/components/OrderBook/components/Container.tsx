import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Separator } from '@/components/ui/separator';
import { cn } from '@/lib/utils';
import { useAtom, useSetAtom } from 'jotai';
import { FC, useMemo } from 'react';
import OrderBook from '../components/OrderBook';
import { AggConfig, aggDecimalsAtom, priceTypeAtom } from '../PerpsOrderBook';
import { getAggregatedSizeOptions } from '../utils/getAggregatedSizeOptions';
import { useIsMobile } from '@/hooks/use-mobile';
import { WsL2BookEvent } from '@nktkas/hyperliquid';

const Container: FC<{
  currentAgg: AggConfig;
  szDecimals?: number;
  asks: WsL2BookEvent['levels'][number];
  bids: WsL2BookEvent['levels'][number];
  wholeSize: [number, number];
  symbol: string;
  displayName?: string;
  hidden?: boolean;
  id?: string;
}> = ({
  id,
  currentAgg,
  szDecimals,
  asks,
  bids,
  wholeSize,
  symbol,
  displayName,
  hidden,
}) => {
  const [priceType, setPriceType] = useAtom(priceTypeAtom);
  const setAggDecimals = useSetAtom(aggDecimalsAtom);
  const isMobile = useIsMobile();
  const currentPrice = useMemo(() => {
    if (!asks.length || !bids.length) return null;
    const bestAsk = parseFloat(asks[0].px);
    const bestBid = parseFloat(bids[0].px);
    return ((bestAsk + bestBid) / 2).toString();
  }, [asks, bids]);

  const options = useMemo(() => {
    if (!currentPrice) return null;
    return getAggregatedSizeOptions(currentPrice);
  }, [currentPrice]);

  const defaultValue = useMemo(() => {
    if (currentAgg) {
      if (!options) {
        return `${currentAgg.nSigFigs}-${currentAgg.mantissa}`;
      }
      const matchedOption = options.find(
        (option) =>
          option.value.nSigFigs === currentAgg.nSigFigs &&
          option.value.mantissa === currentAgg.mantissa,
      );
      if (matchedOption) {
        return matchedOption.key;
      } else {
        if (currentAgg.nSigFigs !== null) {
          setAggDecimals((prev) => ({
            ...prev,
            [id || symbol]: {
              nSigFigs: options[0].value.nSigFigs,
              mantissa: options[0].value.mantissa,
            },
          }));
        }

        return options[0].key;
      }
    }

    return 'null-1';
  }, [currentAgg, options, setAggDecimals, id, symbol]);

  const handlePrecisionChange = (value: string) => {
    const selectedOption = options?.find((option) => option.key === value);
    if (selectedOption) {
      setAggDecimals((prev) => ({
        ...prev,
        [id || symbol]: {
          nSigFigs: selectedOption.value.nSigFigs,
          mantissa: selectedOption.value.mantissa || 1,
        },
      }));
    }
  };

  return (
    <>
      <div
        className={cn(
          'px-2 py-0 pb-2',
          isMobile &&
            'bg-card-gradient border-white-200 rounded-t-lg border-x border-t',
        )}
      >
        <div className="mt-2 flex items-center justify-between">
          {options ? (
            <Select value={defaultValue} onValueChange={handlePrecisionChange}>
              <SelectTrigger className="h-auto! w-auto text-sm" variant="ghost">
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="bg-white-100-gradient min-w-26! [&_[data-radix-select-viewport]]:p-0.5">
                <SelectGroup>
                  {options?.map((option) => (
                    <SelectItem
                      className="flex items-center px-2 py-2"
                      key={option.key}
                      value={option.key}
                    >
                      {option.size}
                    </SelectItem>
                  ))}
                </SelectGroup>
              </SelectContent>
            </Select>
          ) : (
            <div />
          )}
          <div className="flex items-center gap-2 text-sm">
            <button
              className={cn(
                'cursor-pointer',
                priceType === 'native'
                  ? 'text-slate-50'
                  : 'text-slate-500 transition-colors duration-200 hover:text-slate-50',
              )}
              onClick={() => setPriceType('native')}
            >
              {displayName || symbol}
            </button>
            <Separator
              orientation="vertical"
              className="!h-3 bg-slate-500/25"
            />
            <button
              className={cn(
                'cursor-pointer',
                priceType === 'usd'
                  ? 'text-slate-50'
                  : 'text-slate-500 transition-colors duration-200 hover:text-slate-50',
              )}
              onClick={() => setPriceType('usd')}
            >
              USD
            </button>
          </div>
        </div>
      </div>
      <OrderBook
        szDecimals={szDecimals}
        priceType={priceType}
        wholeSize={wholeSize}
        asks={asks}
        bids={bids}
        symbol={symbol}
        displayName={displayName}
        className={cn(
          'flex flex-col',
          hidden && 'hidden',
          isMobile &&
            'bg-card-gradient border-white-200 rounded-b-lg border-x border-b',
        )}
      />
    </>
  );
};

export default Container;
