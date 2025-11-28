import DisplayNumber from '@/components/DisplayNumber';
import { cn } from '@/lib/utils';
import { atom, useAtom } from 'jotai';
import { RefreshCcw } from 'lucide-react';
import { useTranslations } from 'next-intl';
import React, { FC } from 'react';

export const priceColTypeAtom = atom<'price' | 'mcap'>('price');

export const PriceOrMarketCapHeader: FC<{
  className?: string;
  style?: React.CSSProperties;
  align?: 'left' | 'right';
  marketCapAvailable?: boolean;
}> = ({ className, style, align = 'right', marketCapAvailable = true }) => {
  const t = useTranslations();
  const [priceColType, setPriceColType] = useAtom(priceColTypeAtom);

  return (
    <div
      className={cn(
        'flex w-full min-w-[100px] items-center gap-1',
        align === 'left' ? 'justify-start' : 'justify-end',
        className,
      )}
      style={style}
    >
      <span>{priceColType === 'price' ? t('Price') : t('Market Cap')}</span>
      {marketCapAvailable && (
        <RefreshCcw
          className="size-3 cursor-pointer text-slate-500 hover:text-slate-50"
          onClick={() =>
            setPriceColType((prev) => (prev === 'price' ? 'mcap' : 'price'))
          }
        />
      )}
    </div>
  );
};

export const PriceOrMarketCapCell: FC<{
  className?: string;
  style?: React.CSSProperties;
  align?: 'left' | 'right';
  priceUsd: number;
  marketCapUsd?: number;
  isBuy: boolean;
}> = ({ className, style, align = 'right', priceUsd, marketCapUsd, isBuy }) => {
  const [priceColType] = useAtom(priceColTypeAtom);

  if (priceColType === 'mcap' && typeof marketCapUsd !== 'number') {
    return (
      <span
        className={cn(
          'flex w-full min-w-[100px] items-center gap-1 text-xs',
          align === 'left' ? 'justify-start' : 'justify-end',
          align === 'left' ? 'text-left' : 'text-right',
          className,
        )}
        style={style}
      >
        -
      </span>
    );
  }
  return (
    <DisplayNumber
      amount={priceColType === 'price' ? priceUsd : (marketCapUsd ?? 0)}
      prefix="$"
      className={cn(
        'inline-flex w-full min-w-[100px]',
        align === 'left' ? 'justify-start' : 'justify-end',
        align === 'left' ? 'text-left' : 'text-right',
        {
          'text-green-400': isBuy,
          'text-red-400': !isBuy,
        },
        className,
      )}
      style={style}
    />
  );
};
