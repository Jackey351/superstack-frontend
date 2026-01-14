import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Button } from '@/components/ui/button';
import { useIsMobile } from '@/hooks/use-mobile';
import { cn } from '@/lib/utils';
import { useAtom } from 'jotai';
import { atomWithStorage } from 'jotai/utils';
import { FC, ReactNode } from 'react';
import OrderBook from '../components/OrderBook';
import { motion } from 'framer-motion';

export const priceTypeAtom = atomWithStorage<'native' | 'usd'>(
  'orderbook-price-type',
  'native',
  undefined,
  {
    getOnInit: true,
  },
);

export type Level = {
  px: string;
  sz: string;
};

const Container: FC<{
  szDecimals?: number;
  asks: Level[];
  bids: Level[];
  wholeSize: [number, number];
  symbol: string;
  displayName?: string;
  hidden?: boolean;
  id?: string;
  options?: {
    key: string;
    text: ReactNode;
  }[];
  optionValue: string;
  handleOptionChange: (value: string) => void;
  formatPrice: (
    price: number | string | undefined,
    useGrouping?: boolean,
  ) => string | number | undefined;
}> = ({
  szDecimals,
  asks,
  bids,
  wholeSize,
  symbol,
  displayName,
  hidden,
  options,
  optionValue,
  handleOptionChange,
  formatPrice,
}) => {
  const isMobile = useIsMobile();
  const [priceType, setPriceType] = useAtom(priceTypeAtom);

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
            <Select value={optionValue} onValueChange={handleOptionChange}>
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
                      {option.text}
                    </SelectItem>
                  ))}
                </SelectGroup>
              </SelectContent>
            </Select>
          ) : (
            <div />
          )}
          <div className="flex items-center">
            <Button
              variant="blue"
              size="sm"
              onClick={() => setPriceType('native')}
              className={cn(
                'relative h-6 rounded-md border-transparent bg-transparent px-2 text-xs hover:border-transparent hover:bg-transparent',
                priceType === 'native'
                  ? 'text-brand-primary'
                  : 'text-slate-500 hover:text-slate-500',
              )}
            >
              {priceType === 'native' && (
                <motion.div
                  layoutId="orderbook-price-type-tab"
                  className="bg-brand-primary/15 border-brand-primary/5 absolute inset-0 rounded-md border"
                  initial={false}
                  style={{ originY: '0px' }}
                  transition={{
                    type: 'spring',
                    stiffness: 400,
                    damping: 30,
                    mass: 0.5,
                  }}
                />
              )}
              <span className="relative z-10">{displayName || symbol}</span>
            </Button>
            <Button
              variant="blue"
              size="sm"
              onClick={() => setPriceType('usd')}
              className={cn(
                'relative h-6 rounded-md border-transparent bg-transparent px-2 text-xs hover:border-transparent hover:bg-transparent',
                priceType === 'usd'
                  ? 'text-brand-primary'
                  : 'text-slate-500 hover:text-slate-500',
              )}
            >
              {priceType === 'usd' && (
                <motion.div
                  layoutId="orderbook-price-type-tab"
                  className="bg-brand-primary/15 border-brand-primary/5 absolute inset-0 rounded-md border"
                  initial={false}
                  style={{ originY: '0px' }}
                  transition={{
                    type: 'spring',
                    stiffness: 400,
                    damping: 30,
                    mass: 0.5,
                  }}
                />
              )}
              <span className="relative z-10">USD</span>
            </Button>
          </div>
        </div>
      </div>
      <OrderBook
        szDecimals={szDecimals}
        formatPrice={formatPrice}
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
