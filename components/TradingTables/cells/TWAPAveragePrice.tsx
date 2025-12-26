import { cn } from '@/lib/utils';
import React, { FC } from 'react';
import { BasicTextCell } from './BasicText';
import { BasicNumberCell } from './BasicNumber';
import { getHyperliquidCoinInfo } from '@/services/OrderService/utils/getHyperliquidCoinInfo';
import { TokenChain } from '@/services/OrderService/types';
import { useHyperliquidAccountInfo } from '@/hooks/use-hyperliquid-account-info';
import { useHyperliquidMarketData } from '@/hooks/use-hyperliquid-market-data';
import { useTranslations } from 'next-intl';

export const TWAPAveragePriceHeader: FC<{
  className?: string;
  style?: React.CSSProperties;
  align?: 'left' | 'right';
}> = ({ className, style, align = 'right' }) => {
  const t = useTranslations();
  return (
    <span
      className={cn(
        'inline-flex w-full min-w-[100px]',
        align === 'left' ? 'justify-start' : 'justify-end',
        align === 'left' ? 'text-left' : 'text-right',
        className,
      )}
      style={style}
    >
      {t('Average Price')}
    </span>
  );
};

export const TWAPAveragePriceCell: FC<{
  className?: string;
  style?: React.CSSProperties;
  align?: 'left' | 'right';
  coin: string;
  executedNtl: string;
  executedSz: string;
}> = ({ className, style, align = 'right', coin, executedNtl, executedSz }) => {
  const { hyperliquidUserData } = useHyperliquidAccountInfo();
  const { perpsMarketData, hyperCoreMarketData } = useHyperliquidMarketData();

  const data = getHyperliquidCoinInfo({
    symbol: coin,
    chain: TokenChain.HyperPerps,
    perpsPositions: hyperliquidUserData?.perpsPositions ?? [],
    perpsMarketDataList: perpsMarketData,
    hyperCoreMarketData,
    activeAssetData: undefined,
  });
  const _executedSz = Number(executedSz);
  const _executedNtl = Number(executedNtl);
  return !Number.isNaN(_executedSz) &&
    !Number.isNaN(_executedNtl) &&
    _executedNtl > 0 ? (
    <BasicNumberCell
      amount={_executedNtl / _executedSz}
      decimalsCount={data?.sizeDecimals ?? 2}
      prefix="$"
      align={align}
    />
  ) : (
    <BasicTextCell text="-" className={className} style={style} align={align} />
  );
};
