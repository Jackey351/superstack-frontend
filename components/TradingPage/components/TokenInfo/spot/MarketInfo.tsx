import DisplayNumber from '@/components/DisplayNumber';
import React, { useEffect } from 'react';
import { useSpotMetaData } from '@/components/TradingPage/store/spot';
import numbro from 'numbro';
import { DefaultSkeleton } from '@/components/Skeleton/DefaultSkeleton';
import { TVLatestPriceEvent } from '@/components/TradingView/TVChart/utils/events';
import { useTranslations } from 'next-intl';
import { cn } from '@/lib/utils';

const MarketInfo = () => {
  const { spotMetaData, selectedPoolData, updatePriceUSD } = useSpotMetaData();
  const t = useTranslations();
  // const [price, setPrice] = useState(selectedPoolData?.priceUsd);

  // useEffect(() => {
  //   setPrice((prev) => {
  //     if (prev === undefined) {
  //       return selectedPoolData?.priceUsd;
  //     }
  //     return prev;
  //   });
  // }, [selectedPoolData?.priceUsd]);
  useEffect(() => {
    const handler = (event: CustomEvent<TVLatestPriceEvent>) => {
      if (event.detail.symbol === spotMetaData?.symbol) {
        updatePriceUSD(event.detail.priceInUSD);
      }
    };
    window.addEventListener(TVLatestPriceEvent.type, handler as EventListener);
    return () =>
      window.removeEventListener(
        TVLatestPriceEvent.type,
        handler as EventListener,
      );
  }, [spotMetaData?.symbol, updatePriceUSD]);
  useEffect(() => {
    if (selectedPoolData?.priceUsd !== undefined && spotMetaData) {
      const title = `${spotMetaData?.symbol} $${numbro(
        selectedPoolData.priceUsd,
      ).format({
        mantissa: spotMetaData.decimals,
        thousandSeparated: true,
        trimMantissa: true,
        average: true,
        lowPrecision: false,
        abbreviations: {
          thousand: 'K',
          million: 'M',
          billion: 'B',
          trillion: 'T',
        },
      })} | SUPERSTACK`;
      document.title = title;
      document
        .querySelector('meta[name="og:title"]')
        ?.setAttribute('content', title);
      document
        .querySelector('meta[name="twitter:title"]')
        ?.setAttribute('content', title);
    }
  }, [selectedPoolData?.priceUsd, spotMetaData]);

  return (
    <div className="hide-scrollbar flex max-w-full flex-1 items-center justify-start gap-7 overflow-x-auto">
      <div
        className={cn(
          'flex flex-col items-start',
          (!selectedPoolData || selectedPoolData.priceUsd === undefined) &&
            'gap-1',
        )}
      >
        <span className="text-xs whitespace-nowrap text-slate-400">
          {t('Price')}
        </span>
        {selectedPoolData?.priceUsd !== undefined ? (
          <DisplayNumber
            decimalsCount={4}
            prefix="$"
            amount={selectedPoolData.priceUsd}
            className="font-mono text-sm"
          />
        ) : (
          <DefaultSkeleton innerClassName="w-15" />
        )}
      </div>
      <div
        className={cn(
          'flex flex-col items-start',
          (!selectedPoolData || selectedPoolData.marketCapUsd === undefined) &&
            'gap-1',
        )}
      >
        <span className="text-xs whitespace-nowrap text-slate-400">
          {t('Mkt Cap')}
        </span>
        {selectedPoolData && selectedPoolData.marketCapUsd !== undefined ? (
          <DisplayNumber
            prefix="$"
            amount={selectedPoolData.marketCapUsd ?? 0}
            className="font-mono text-sm"
          />
        ) : (
          <DefaultSkeleton innerClassName="w-15" />
        )}
      </div>
      <div
        className={cn(
          'flex flex-col items-start',
          (!spotMetaData ||
            spotMetaData.currentPoolStatistic.data24h.volumeUsd ===
              undefined) &&
            'gap-1',
        )}
      >
        <span className="text-xs whitespace-nowrap text-slate-400">
          {t('24H Vol')}
        </span>
        {spotMetaData ? (
          <DisplayNumber
            prefix="$"
            amount={spotMetaData?.currentPoolStatistic.data24h.volumeUsd ?? 0}
            className="font-mono text-sm"
          />
        ) : (
          <DefaultSkeleton innerClassName="w-15" />
        )}
      </div>
      <div
        className={cn(
          'flex flex-col items-start',
          (!selectedPoolData || selectedPoolData.liquidityUsd === undefined) &&
            'gap-1',
        )}
      >
        <span className="text-xs whitespace-nowrap text-slate-400">
          {t('Liquidity')}
        </span>
        {selectedPoolData && selectedPoolData.liquidityUsd !== undefined ? (
          <DisplayNumber
            prefix="$"
            amount={selectedPoolData.liquidityUsd ?? 0}
            className="font-mono text-sm"
          />
        ) : (
          <DefaultSkeleton innerClassName="w-15" />
        )}
      </div>
    </div>
  );
};

export default MarketInfo;
