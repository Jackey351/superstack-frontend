'use client';

import { BaseLineChart } from '@/components/Charts/BaseLineChart';
import { BasePnlChart } from '@/components/Charts/BasePnlChart';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { cn } from '@/lib/utils';
import { lighterService, useLighter } from '@/services/lighter';
import { selectPublicPoolInfo } from '@/services/lighter/selector';
import { useQuery } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import { FC, useMemo, useState } from 'react';

export enum ChartTab {
  TVL = 'TVL',
  RETURN = 'Return',
}

export type LighterTimeRange = '1w' | '1m' | 'all';

const timeRangeOptions: Array<{
  label: string;
  value: LighterTimeRange;
  isDefault?: boolean;
}> = [
  { label: '1w', value: '1w' },
  { label: '1m', value: '1m', isDefault: true },
  { label: 'All', value: 'all' },
];

const getStartTimestamp = (timeRange: LighterTimeRange): number => {
  const now = Math.floor(Date.now() / 1000);
  switch (timeRange) {
    case '1w':
      return now - 7 * 24 * 60 * 60; // 7 days ago
    case '1m':
      return now - 30 * 24 * 60 * 60; // 30 days ago
    case 'all':
      return 0; // All time
    default:
      return now - 30 * 24 * 60 * 60;
  }
};

export const ChartSection: FC<{
  className?: string;
  accountIndex: string;
}> = ({ className, accountIndex }) => {
  const [tabType, setTabType] = useState<ChartTab>(ChartTab.TVL);
  const [activeTimeframe, setActiveTimeframe] = useState<LighterTimeRange>(
    timeRangeOptions.find((opt) => opt.isDefault)?.value ?? '1m',
  );

  const poolInfo = useLighter((state) =>
    selectPublicPoolInfo(state, {
      accountIndex: accountIndex ? Number(accountIndex) : undefined,
    }),
  );

  const startTimestamp = useMemo(
    () => getStartTimestamp(activeTimeframe),
    [activeTimeframe],
  );
  const endTimestamp = useMemo(() => Math.floor(Date.now() / 1000), []);

  const resolution = useMemo(() => {
    if (activeTimeframe === '1m' || activeTimeframe === 'all') {
      return '1d';
    }
    return '1h';
  }, [activeTimeframe]);

  const pnlParams = useMemo(
    () => ({
      by: 'index' as const,
      value: accountIndex,
      resolution: resolution as '1h' | '1d',
      start_timestamp: startTimestamp,
      end_timestamp: endTimestamp,
      count_back: 0,
      ignore_transfers: true,
    }),
    [accountIndex, startTimestamp, endTimestamp, resolution],
  );

  const { data: pnlData, isLoading } = useQuery({
    queryKey: ['lighter-pnl', pnlParams],
    queryFn: async () => {
      return lighterService.getPnlChartData(pnlParams);
    },
    enabled: !!accountIndex && tabType === ChartTab.TVL,
  });

  // Helper function to calculate pnl value based on type
  const il = (
    e: { trade_pnl?: number; pool_pnl?: number } | null | undefined,
    t: 'total_pnl' | 'trade_pnl' | 'pool_pnl',
  ): number => {
    if (!e) return 0;
    if (t === 'total_pnl') {
      return (e.trade_pnl ?? 0) + (e.pool_pnl ?? 0);
    }
    if (t === 'trade_pnl') {
      return e.trade_pnl ?? 0;
    }
    if (t === 'pool_pnl') {
      return e.pool_pnl ?? 0;
    }
    return 0;
  };

  // Transform pnl data for TVL chart (using trade_pnl)
  const tvlChartData = useMemo(() => {
    if (!pnlData || !pnlData.pnl) {
      return [];
    }

    const chartData = (pnlData.pnl ?? []).map((item) => [
      item.timestamp * 1000, // Convert to milliseconds
      il(item, 'trade_pnl'),
    ]) as [number, number][];

    return chartData;
  }, [pnlData]);

  // Return chart data from poolInfo.daily_returns
  const returnChartData = useMemo(() => {
    if (!poolInfo?.daily_returns) {
      return [] as [number, number][];
    }

    const filtered = (poolInfo.daily_returns ?? []).filter(
      ({ timestamp }) =>
        startTimestamp <= timestamp && timestamp <= endTimestamp,
    );

    return filtered.map((item) => [item.timestamp, item.daily_return]) as [
      number,
      number,
    ][];
  }, [poolInfo, startTimestamp, endTimestamp]);

  return (
    <div className={cn('flex h-full w-full flex-col', className)}>
      <div className="flex items-center justify-between px-4 pt-4">
        <div className="flex flex-col gap-2">
          <div className="flex gap-2">
            {Object.values(ChartTab).map((tab) => (
              <button
                key={tab}
                className={cn(
                  'relative flex h-7 cursor-pointer items-center justify-center rounded-md px-2.5 text-sm font-medium transition-colors duration-200',
                  tabType === tab
                    ? 'text-slate-50'
                    : 'text-slate-500 hover:text-slate-50',
                )}
                onClick={() => setTabType(tab as ChartTab)}
              >
                {tabType === tab && (
                  <motion.div
                    layoutId="lighter-chart-tab-button-background"
                    className="bg-white-200 border-white-100 absolute inset-[-1px] rounded-md border"
                    initial={false}
                    style={{
                      originY: '0px',
                    }}
                    transition={{
                      type: 'spring',
                      stiffness: 400,
                      damping: 30,
                      mass: 0.5,
                    }}
                  />
                )}
                <span className="relative z-10">{tab}</span>
              </button>
            ))}
          </div>
        </div>
        <div className="ml-auto hidden items-center gap-1 md:flex">
          {timeRangeOptions.map((option) => (
            <button
              key={option.value}
              className={cn(
                'border-md relative h-7 cursor-pointer rounded-md px-2.5 py-0 text-sm font-medium',
                activeTimeframe === option.value
                  ? 'border-transparent bg-transparent text-slate-50'
                  : 'hover:bg-dark-900 border-transparent bg-transparent text-slate-500 transition-colors duration-200 ease-out',
              )}
              onClick={() => setActiveTimeframe(option.value)}
            >
              {activeTimeframe === option.value && (
                <motion.div
                  layoutId="timeframe-button-background"
                  className="bg-white-400 border-white-100 absolute inset-[-1px] rounded-md border"
                  initial={false}
                  style={{
                    originY: '0px',
                  }}
                  transition={{
                    type: 'spring',
                    stiffness: 400,
                    damping: 30,
                    mass: 0.5,
                  }}
                />
              )}
              <span className="relative z-10">{option.label}</span>
            </button>
          ))}
        </div>
        <div className="ml-auto block md:hidden">
          <Select
            onValueChange={(value) =>
              setActiveTimeframe(value as LighterTimeRange)
            }
            value={activeTimeframe}
          >
            <SelectTrigger className="bg-white-300! border-white-200 h-8! rounded-sm py-0 focus-visible:ring-0">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {timeRangeOptions.map((option) => (
                <SelectItem key={option.value} value={option.value}>
                  {option.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="flex h-full w-full flex-1 items-center justify-center pb-2">
        {tabType === ChartTab.TVL && (
          <BaseLineChart
            className="h-full w-full border-0 bg-transparent"
            data={tvlChartData}
            loading={isLoading}
            type="tvl"
          />
        )}
        {tabType === ChartTab.RETURN && (
          <BasePnlChart
            className="h-full w-full border-0 bg-transparent"
            data={
              returnChartData.map((item) => [item[0], item[1], 0, 0]) as [
                number,
                number,
                number,
                number,
              ][]
            }
            loading={!poolInfo}
          />
        )}
      </div>
    </div>
  );
};
