'use client';

import { fetchLiquidityData } from '@/api/perps';
import DisplayNumber, { formatNumber } from '@/components/DisplayNumber';
import { DefaultSkeleton } from '@/components/Skeleton/DefaultSkeleton';
import { Button } from '@/components/ui/button';
import { useQueryPerpDetail } from '@/context/hyperliquid/useQueryPerpsData';
import { calcHighestDensityRange } from '@/lib/calcHighestDensityRange';
import { cn } from '@/lib/utils';
import { useQuery } from '@tanstack/react-query';
import { atom, useAtom } from 'jotai';
import { useTranslations } from 'next-intl';
import { FC, useContext, useMemo } from 'react';
import { PerpsContext } from '../../store/perps';
import { useIsMobile } from '@/hooks/use-mobile';
import { motion } from 'framer-motion';

const LongShortRatioBar: FC<{
  longPercentage: number;
  shortPercentage: number;
  totalSegments?: number;
}> = ({ longPercentage, shortPercentage, totalSegments = 100 }) => {
  const longSegments =
    longPercentage > 0
      ? Math.max(1, Math.round((longPercentage / 100) * totalSegments))
      : 0;
  const shortSegments =
    shortPercentage > 0
      ? Math.max(1, Math.round((shortPercentage / 100) * totalSegments))
      : 0;

  return (
    <div className="flex flex-col gap-2">
      <div className="flex h-4 w-full gap-[1px]">
        {Array.from({ length: longSegments }).map((_, index) => (
          <div
            key={`long-${index}`}
            className="h-full flex-1 rounded-md bg-green-400"
          />
        ))}
        {Array.from({ length: shortSegments }).map((_, index) => (
          <div
            key={`short-${index}`}
            className="h-full flex-1 rounded-md bg-red-400"
          />
        ))}
      </div>

      <div className="flex justify-between">
        <span className="font-mono font-medium text-green-100">
          {longPercentage.toFixed(2)}%
        </span>
        <span className="font-mono font-medium text-red-100">
          {shortPercentage.toFixed(2)}%
        </span>
      </div>
    </div>
  );
};

const activeTabAtom = atom<'Leaderboard' | 'All'>('Leaderboard');

export const Statistics: FC = () => {
  const t = useTranslations();
  const [activeTab, setActiveTab] = useAtom(activeTabAtom);
  const isMobile = useIsMobile();
  const { universe, assetCtxs } = useContext(PerpsContext);
  const { data: perpDetail } = useQueryPerpDetail({
    select: (data) => data[universe?.name ?? ''],
    enabled: !!universe?.name,
    refetchInterval: 1000 * 60 * 5,
  });

  const { data: liquidityData } = useQuery({
    queryKey: ['perps-liquidation', universe?.name || ''],
    queryFn: () => fetchLiquidityData(universe!.name),
    enabled: !!universe?.name,
    staleTime: 1000 * 60 * 5,
    refetchOnWindowFocus: false,
  });

  const detailData = useMemo(
    () =>
      perpDetail?.[
        activeTab === 'Leaderboard' ? 'extra_state' : 'extra_state_full'
      ],
    [perpDetail, activeTab],
  );

  const { longPercentage, shortPercentage } = useMemo(() => {
    if (!detailData?.long_sz || !detailData?.short_sz) {
      return { longPercentage: 50, shortPercentage: 50 };
    }

    const totalSz = Number(detailData.long_sz) + Number(detailData.short_sz);
    const longPercentage = (Number(detailData.long_sz) / totalSz) * 100;
    const shortPercentage = (Number(detailData.short_sz) / totalSz) * 100;

    return { longPercentage, shortPercentage };
  }, [detailData]);

  const highestDensityData = useMemo(() => {
    if (!liquidityData) return null;
    return calcHighestDensityRange(
      liquidityData.data,
      Number(assetCtxs?.markPx ?? 0),
      universe!.name,
    );
  }, [liquidityData, assetCtxs, universe]);

  const breakdownData = [
    {
      label: t('Traders'),
      longs: { value: detailData?.long_traders, type: 'number' },
      shorts: { value: detailData?.short_traders, type: 'number' },
    },
    {
      label: t('Notional'),
      longs: {
        value: detailData?.long_ntl,
        type: 'currency',
        prefix: '$',
      },
      shorts: {
        value: detailData?.short_ntl,
        type: 'currency',
        prefix: '$',
      },
    },
    {
      label: t('Total PnL'),
      longs: {
        value: detailData?.long_pnl,
        type: 'currency',
        colored: true,
      },
      shorts: {
        value: detailData?.short_pnl,
        type: 'currency',
        colored: true,
      },
    },
    {
      label: t('Avg Entry'),
      longs: {
        value: detailData?.long_entry,
        type: 'currency',
        prefix: '$',
      },
      shorts: { value: detailData?.short_entry, type: 'currency' },
    },
    {
      label: t('avg_liq_dist'),
      longs: {
        value: detailData?.long_liq_dist,
        type: 'percentage',
      },
      shorts: {
        value: detailData?.short_liq_dist,
        type: 'percentage',
      },
    },
    {
      label: t('Highest Density'),
      longs: {
        value:
          highestDensityData?.highestLongRange &&
          `$${highestDensityData?.highestLongRange}`,
        type: 'text',
      },
      shorts: {
        value:
          highestDensityData?.highestLongRange &&
          `$${highestDensityData?.highestShortRange}`,
        type: 'text',
      },
    },
  ];

  return (
    <div
      className={cn(
        'hide-scrollbar flex h-full flex-col overflow-x-hidden py-2 text-xs',
        isMobile &&
          'border-white-200 bg-card-gradient flex h-full w-full flex-col rounded-lg border',
      )}
    >
      <div className="flex flex-col gap-2 px-3 pb-3">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-medium text-slate-50">Overview</h3>
          <div className="flex">
            <Button
              variant="blue"
              size="sm"
              onClick={() => setActiveTab('All')}
              className={cn(
                'relative h-6 rounded-md border-transparent bg-transparent px-2 text-xs hover:border-transparent hover:bg-transparent',
                activeTab === 'All'
                  ? 'text-brand-primary'
                  : 'text-slate-500 hover:text-slate-500',
              )}
            >
              {activeTab === 'All' && (
                <motion.div
                  layoutId="statistics-tab"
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
              <span className="relative z-10">{t('all_users')}</span>
            </Button>
            <Button
              variant="blue"
              size="sm"
              onClick={() => setActiveTab('Leaderboard')}
              className={cn(
                'relative h-6 rounded-md border-transparent bg-transparent px-2 text-xs hover:border-transparent hover:bg-transparent',
                activeTab === 'Leaderboard'
                  ? 'text-brand-primary'
                  : 'text-slate-500 hover:text-slate-500',
              )}
            >
              {activeTab === 'Leaderboard' && (
                <motion.div
                  layoutId="statistics-tab"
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
              <span className="relative z-10">{t('Whales')}</span>
            </Button>
          </div>
        </div>

        <div className="mt-1 flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <span className="text-slate-400">{t('Total Notional')}</span>
            {detailData?.total_ntl ? (
              <DisplayNumber
                amount={detailData.total_ntl}
                prefix="$"
                className="font-mono font-medium text-slate-50"
              />
            ) : (
              <DefaultSkeleton className="w-20" />
            )}
          </div>
          {/* TODO: add total liquidation */}
          {/* <div className="flex items-center justify-between">
            <span className="text-slate-400">{t('Total Liquidation')}</span>
            {perpDetail?.state.liquidity ? (
              <DisplayNumber
                amount={perpDetail?.state.liquidity}
                prefix="$"
                className="font-mono font-medium text-slate-50"
              />
            ) : (
              <DefaultSkeleton className="w-20" />
            )}
          </div> */}
          <div className="flex items-center justify-between">
            <span className="text-slate-400">{t('Total Traders')}</span>
            <span className="font-mono font-medium text-slate-50">
              {detailData?.long_traders !== undefined &&
              detailData?.short_traders !== undefined ? (
                formatNumber({
                  amount:
                    Number(detailData.long_traders) +
                    Number(detailData.short_traders),
                  decimalsCount: 'all',
                })
              ) : (
                <DefaultSkeleton className="w-20" />
              )}
            </span>
          </div>
        </div>
      </div>

      <div className="flex flex-col gap-3 border-t border-white/4 p-3">
        <h3 className="text-sm font-medium text-slate-50">{t('Breakdown')}</h3>

        <div>
          <div className="mb-2 flex items-center justify-between">
            <div className="flex flex-col gap-1">
              <span className="text-xs text-green-400">{t('Longs')}</span>
              <div className="font-mono text-slate-50">
                {detailData?.long_sz !== undefined ? (
                  <DisplayNumber
                    amount={detailData.long_sz}
                    suffix={` ${universe?.displaySymbol}`}
                    className="font-mono"
                  />
                ) : (
                  <DefaultSkeleton className="w-12" />
                )}
              </div>
            </div>
            <div className="flex flex-col gap-1 text-right">
              <span className="text-xs text-red-400">{t('Shorts')}</span>
              <div className="font-mono text-slate-50">
                {detailData?.short_sz !== undefined ? (
                  <DisplayNumber
                    amount={detailData.short_sz}
                    suffix={` ${universe?.displaySymbol}`}
                    className="font-mono"
                  />
                ) : (
                  <DefaultSkeleton className="w-12" />
                )}
              </div>
            </div>
          </div>
          <LongShortRatioBar
            longPercentage={longPercentage}
            shortPercentage={shortPercentage}
          />
        </div>

        <div className="space-y-4">
          {breakdownData.map((item, index) => (
            <div key={index} className="flex items-center justify-between">
              {[
                { data: item.longs, type: 'long' },
                { data: item.shorts, type: 'short' },
              ].map(({ data, type }, colIndex) => (
                <div
                  key={colIndex}
                  className={cn(
                    'flex flex-col gap-1',
                    type === 'long' ? 'text-left' : 'text-right',
                  )}
                >
                  <div
                    className={cn(
                      'text-xs text-slate-400',
                      type === 'long' ? 'origin-left' : 'origin-right',
                    )}
                  >
                    {item.label}
                  </div>
                  {data.type === 'currency' ? (
                    data.value !== undefined ? (
                      <DisplayNumber
                        amount={data.value}
                        prefix="$"
                        showSign={data.colored}
                        colored={data.colored}
                        className="font-mono"
                      />
                    ) : (
                      <DefaultSkeleton className="w-12" />
                    )
                  ) : data.type === 'percentage' ? (
                    data.value !== undefined ? (
                      <div className={`font-mono`}>
                        <DisplayNumber
                          amount={Number(data.value) * 100}
                          suffix="%"
                          // showSign={data.colored}
                          // colored={data.colored}
                          className="font-mono"
                        />
                      </div>
                    ) : (
                      <DefaultSkeleton className="w-12" />
                    )
                  ) : data.type === 'number' ? (
                    <div className="font-mono text-slate-50">
                      {data.value !== undefined ? (
                        formatNumber({
                          amount: data.value,
                          decimalsCount: 'all',
                        })
                      ) : (
                        <DefaultSkeleton className="w-12" />
                      )}
                    </div>
                  ) : data.value !== undefined ? (
                    <div className="font-mono text-slate-50">{data.value}</div>
                  ) : (
                    <DefaultSkeleton className="w-12" />
                  )}
                </div>
              ))}
            </div>
          ))}
        </div>
      </div>

      {/* <div className="mt-1 flex flex-col gap-3 border-t border-white/4 px-3 py-3">
        <h3 className="text-sm font-medium text-slate-50">
          {t('Active TWAPs')}
        </h3>

        <div className="space-y-3">
          {[
            { type: 'buy', name: 'Buy' },
            { type: 'sell', name: 'Sell' },
          ].map(({ type, name }) => (
            <div key={type} className="flex justify-between">
              <div className="flex flex-col">
                <span
                  className={cn({
                    'text-green-100': type === 'buy',
                    'text-red-100': type === 'sell',
                  })}
                >
                  {t(name)}
                </span>
                <span className="scale-85 text-slate-400">- Orders</span>
              </div>

              <div className="flex flex-col items-end">
                <span className="text-slate-50">-</span>

                <DisplayNumber
                amount={mockData.activeTwaps.buy.price}
                prefix="$"
                className="origin-right scale-85 text-slate-400"
              />
                <span className="origin-right scale-85 text-slate-400">-</span>
              </div>
            </div>
          ))}

          <div className="flex justify-between">
            <span className="text-slate-50">{t('Net')}</span>
            <DisplayNumber
              amount={mockData.activeTwaps.netPosition}
              suffix=" BTC"
              colored
            />
            -
          </div>
        </div>
      </div> */}
    </div>
  );
};
