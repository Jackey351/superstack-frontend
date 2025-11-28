import {
  fetchHyperbeatVaultHistoricalTvl,
  HyperbeatVaultFullApyhistory,
} from '@/api/hyperbeat';
import { TimeRange } from '@/app/portfolio/types';
import { BaseLineChart } from '@/components/Charts/BaseLineChart';
import { getChartData } from '@/context/vault/hyperbeat/getChartData';
import { cn } from '@/lib/utils';
import { useEffect, useState } from 'react';

export const HyperBeatTvlChartContainer = ({
  isLoading,
  className,
  // vaultAddress,
  activeTimeframe,
  historicalTvlData,
  apyHistory,
  strategyToken,
}: {
  isLoading?: boolean;
  vaultAddress?: string;
  activeTimeframe?: TimeRange;
  className?: string;
  strategyToken?: string;
  historicalTvlData: Awaited<
    ReturnType<typeof fetchHyperbeatVaultHistoricalTvl>
  >;
  apyHistory: Array<HyperbeatVaultFullApyhistory>;
}) => {
  const [combineDataIsLoading, setCombineDataIsLoading] = useState(false);
  const [chartData, setChartData] = useState<[number, number][]>([]);

  useEffect(() => {
    if (isLoading) return;
    setCombineDataIsLoading(true);
    getChartData(
      historicalTvlData,
      activeTimeframe?.toLowerCase(),
      apyHistory,
      strategyToken
        ? {
            strategyToken,
          }
        : {},
    )
      .then((data) => {
        setChartData(data.map((item) => [item.timestamp, item.tvlRaw]));
      })
      .finally(() => {
        setCombineDataIsLoading(false);
      });
  }, [
    apyHistory,
    strategyToken,
    historicalTvlData,
    activeTimeframe,
    isLoading,
  ]);

  return (
    <BaseLineChart
      className={cn(className)}
      data={chartData ?? []}
      loading={isLoading || combineDataIsLoading}
      dateFormat={
        activeTimeframe === TimeRange.H1
          ? 'MM/DD/YYYY, HH:mm:ss A'
          : 'MM/DD/YYYY'
      }
      type="tvl"
      currentData={undefined}
    />
  );
};
