import DisplayNumber from '@/components/DisplayNumber';
import { cn } from '@/lib/utils';
import { atom, useAtom } from 'jotai';
import { RefreshCcw } from 'lucide-react';
import { useTranslations } from 'next-intl';
import React, { FC } from 'react';

export const amountColTypeAtom = atom<'usd' | 'native'>('usd');

export const AmountOrUSDAmountHeader: FC<{
  className?: string;
  style?: React.CSSProperties;
  align?: 'left' | 'right';
}> = ({ className, style, align = 'right' }) => {
  const t = useTranslations();
  const [, setAmountColType] = useAtom(amountColTypeAtom);

  const toggleAmountType = () => {
    setAmountColType((prev) => (prev === 'usd' ? 'native' : 'usd'));
  };

  return (
    <div
      className={cn(
        'flex w-full min-w-[70px] items-center',
        align === 'left' ? 'justify-start' : 'justify-end',
        align === 'left' ? 'text-left' : 'text-right',
        className,
      )}
      style={style}
    >
      <div
        className="group flex cursor-pointer items-center gap-1"
        onClick={toggleAmountType}
      >
        <span className="group-hover:text-slate-50">{t('Size')}</span>
        <RefreshCcw className="size-3 text-slate-500 group-hover:text-slate-50" />
      </div>
    </div>
  );
};

export const AmountOrUSDAmountCell: FC<{
  className?: string;
  style?: React.CSSProperties;
  align?: 'left' | 'right';
  amountUsd: number;
  amountNative: number;
  isBuy?: boolean;
  symbol?: string;
  showProgress?: boolean;
}> = ({
  className,
  style,
  align = 'right',
  amountUsd,
  amountNative,
  symbol,
  isBuy,
  showProgress,
}) => {
  const [amountColType] = useAtom(amountColTypeAtom);

  return (
    <div
      className={cn(
        'relative flex h-full w-full min-w-[70px] items-center justify-end',
        align === 'left' ? 'justify-start' : 'justify-end',
      )}
    >
      {showProgress && (
        <div
          className={cn('absolute inset-0', {
            'bg-[#00CC81]/10': isBuy,
            'bg-[#F25A78]/10': !isBuy,
          })}
          style={{
            width: `${Math.max(0, Math.min(100, -5 + 15 * Math.log10(Number(amountUsd))))}%`,
          }}
        />
      )}
      <DisplayNumber
        amount={amountColType === 'usd' ? amountUsd : amountNative}
        prefix={amountColType === 'usd' ? '$' : ''}
        suffix={
          amountColType === 'usd' || symbol === undefined ? '' : ` ${symbol}`
        }
        className={cn(
          'inline-flex w-full',
          showProgress ? 'px-2' : 'px-0',
          align === 'left' ? 'justify-start' : 'justify-end',
          isBuy !== undefined
            ? isBuy
              ? 'text-green-400'
              : 'text-red-400'
            : 'text-slate-50',
          className,
        )}
        decimalsCount={amountColType === 'usd' ? undefined : 'all'}
        style={style}
      />
    </div>
  );
};
