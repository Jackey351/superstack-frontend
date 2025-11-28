import React, { FC, useMemo } from 'react';
import { TradeType } from '../TradingPage/store/tradeType';
import { useTranslations } from 'next-intl';
import numeral from 'numeral';
import { formatNumber } from '@/components/DisplayNumber';
import { useSpotMetaData } from '../TradingPage/store/spot';
import { usePerpsTokenInfo } from '../TradingPage/store/perps/usePerpsTokenInfo';

const MarketInfo: FC<{ tradeType: TradeType }> = ({ tradeType }) => {
  const t = useTranslations();
  const { spotMetaData, selectedPoolData } = useSpotMetaData();
  const { assetCtxs } = usePerpsTokenInfo();

  const data = useMemo(() => {
    return tradeType === TradeType.SPOT || tradeType === TradeType.HYPERCORE
      ? [
          {
            label: t('Price'),
            value:
              '$' +
              formatNumber({
                amount: selectedPoolData?.priceUsd ?? 0,
                decimalsCount: 4,
              }),
            // numeral(selectedPoolData?.priceUsd)
            //   .format('0.0000a')
            //   .toUpperCase(),
          },
          {
            label: t('24H Vol'),
            value:
              '$' +
              formatNumber({
                amount:
                  spotMetaData?.currentPoolStatistic.data24h.volumeUsd ?? 0,
              }),
          },
          {
            label: t('Liquidity'),
            value:
              '$' +
              formatNumber({
                amount: selectedPoolData?.liquidityUsd ?? 0,
              }),
          },
          {
            label: t('Mkt Cap'),
            value:
              '$' +
              formatNumber({
                amount: selectedPoolData?.marketCapUsd ?? 0,
              }),
          },
          // {
          //   label: t('FDV'),
          //   value:
          //     '$' +
          //     numeral(selectedPoolData?.fdvUsd).format('0.00a').toUpperCase(),
          // },
        ]
      : [
          {
            label: t('Mark Price'),
            value: formatNumber({ amount: assetCtxs?.markPx ?? 0 }),
          },
          {
            label: t('Oracle Price'),
            value: formatNumber({ amount: assetCtxs?.oraclePx ?? 0 }),
          },
          {
            label: t('24h Volume'),
            value:
              '$' + numeral(assetCtxs?.dayNtlVlm).format('0.00a').toUpperCase(),
          },
          {
            label: t('Open Interest'),
            value:
              '$' +
              numeral(assetCtxs?.openInterest)
                .multiply(assetCtxs?.oraclePx)
                .format('0.00a')
                .toUpperCase(),
          },
        ];
  }, [
    tradeType,
    t,
    selectedPoolData?.priceUsd,
    selectedPoolData?.marketCapUsd,
    selectedPoolData?.liquidityUsd,
    spotMetaData?.currentPoolStatistic.data24h.volumeUsd,
    assetCtxs?.markPx,
    assetCtxs?.oraclePx,
    assetCtxs?.dayNtlVlm,
    assetCtxs?.openInterest,
  ]);

  return (
    <div className="mt-2 grid w-full grid-cols-2 gap-2">
      {data.map((item) => (
        <div
          className="bg-white-100-gradient border-white-200 flex flex-col items-center justify-center gap-1 rounded-lg border p-2"
          key={item.label}
        >
          <span className="inline-block min-w-[150px] text-center text-sm text-slate-400">
            {item.label}
          </span>
          <span className="inline-block text-center text-base leading-tight text-slate-50">
            {item.value}
          </span>
        </div>
      ))}
    </div>
  );
};

export default MarketInfo;
