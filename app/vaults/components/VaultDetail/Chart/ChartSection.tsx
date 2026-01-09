import {
  fetchHyperbeatVaultHistoricalTvl,
  HyperbeatVaultFullApyhistory,
} from '@/api/hyperbeat';
import { getTimeRangeLabel } from '@/app/portfolio/components/Performance/utils';
import { TimeRange } from '@/app/portfolio/types';
import { BaseLineChart } from '@/components/Charts/BaseLineChart';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { cn } from '@/lib/utils';
import { motion } from 'framer-motion';
import { useTranslations } from 'next-intl';
import {
  Dispatch,
  FC,
  SetStateAction,
  useEffect,
  useMemo,
  useState,
} from 'react';
import { AccountValueChart } from './AccountValueChart';
import { FundingRateChartContainer } from './FundingRateChartContainer';
import { HyperBeatTvlChartContainer } from './HyperBeatTvlChartContainer';
import { PnLChart } from './PnLChart';

export interface ChartStats {
  accountValueHistory?: Array<{
    timestamp: number;
    account_value: number;
  }>;
  pnlHistory?: Array<{
    timestamp: number;
    account_value: number;
    pnl: number;
    cumulativePnl: number;
    pnlPercentage: number;
  }>;
  apyHistory?: {
    data: Array<HyperbeatVaultFullApyhistory>;
    currentData: [number, number];
    isLoading: boolean;
  };
  fundingRateHistory?: {
    id: string;
  };
  tvlHistory?: {
    vaultAddress: string;
    data: Awaited<ReturnType<typeof fetchHyperbeatVaultHistoricalTvl>>;
    isLoading: boolean;
    strategyToken?: string;
  };
}

export enum ChartTab {
  APY = 'APY',
  HYPERBEAT_TVL = 'TVL',
  FUNDING_RATE = 'Funding Rate',
  ACCOUNT = 'Account Value',
  PNL = 'PnL',
}

const chartConfig = {
  vault: {
    tabs: [ChartTab.ACCOUNT, ChartTab.PNL],
    defaultTab: ChartTab.ACCOUNT,
  },
  hyperbeatVault: {
    tabs: [ChartTab.APY, ChartTab.HYPERBEAT_TVL],
    defaultTab: ChartTab.APY,
  },
  hyperbeatDnToken: {
    tabs: [ChartTab.FUNDING_RATE, ChartTab.HYPERBEAT_TVL],
    defaultTab: ChartTab.FUNDING_RATE,
  },
};

export const TimeRangeOptions: {
  label: string;
  value: TimeRange;
}[] = [
  { label: getTimeRangeLabel(TimeRange.D1), value: TimeRange.D1 },
  { label: getTimeRangeLabel(TimeRange.D7), value: TimeRange.D7 },
  { label: getTimeRangeLabel(TimeRange.M1), value: TimeRange.M1 },
  { label: getTimeRangeLabel(TimeRange.ALL), value: TimeRange.ALL },
];

export const ChartSection: FC<{
  className?: string;
  activeTimeframe?: TimeRange;
  data?: ChartStats;
  isLoading: boolean;
  setActiveTimeframe: Dispatch<SetStateAction<TimeRange | undefined>>;
  type: 'vault' | 'hyperbeatVault' | 'hyperbeatDnToken';
}> = ({
  type,
  activeTimeframe,
  setActiveTimeframe,
  className,
  data,
  isLoading,
}) => {
  const t = useTranslations();

  const config = useMemo(() => {
    return chartConfig[type];
  }, [type]);

  const [tabType, setTabType] = useState<ChartTab>(config.defaultTab);

  const timeRangeOptions = useMemo(() => {
    switch (tabType) {
      case ChartTab.APY:
        return [];
      case ChartTab.HYPERBEAT_TVL:
        return [
          { label: getTimeRangeLabel(TimeRange.D7), value: TimeRange.D7 },
          {
            label: getTimeRangeLabel(TimeRange.M1),
            value: TimeRange.M1,
            isDefault: true,
          },
          { label: getTimeRangeLabel(TimeRange.ALL), value: TimeRange.ALL },
        ];
      case ChartTab.FUNDING_RATE:
        return [
          { label: getTimeRangeLabel(TimeRange.D1), value: TimeRange.D1 },
          { label: getTimeRangeLabel(TimeRange.D7), value: TimeRange.D7 },
          {
            label: getTimeRangeLabel(TimeRange.M1),
            value: TimeRange.M1,
            isDefault: true,
          },
        ];
      case ChartTab.ACCOUNT:
      case ChartTab.PNL:
        return TimeRangeOptions;
    }
  }, [tabType]);

  useEffect(() => {
    if (timeRangeOptions.length > 0) {
      setActiveTimeframe((activeTimeframe?: TimeRange) => {
        if (
          timeRangeOptions.find((option) => option.value === activeTimeframe)
        ) {
          return activeTimeframe;
        }
        return (
          timeRangeOptions.find((option) => option.isDefault)?.value ??
          timeRangeOptions[0].value
        );
      });
    } else {
      setActiveTimeframe(undefined);
    }
  }, [timeRangeOptions, tabType, setActiveTimeframe]);

  const apyData = useMemo(() => {
    return (
      (data?.apyHistory?.data
        ?.map((item) => [item.timestamp * 1000, item.apy_30d])
        .filter((item) => item[1] !== undefined) as [number, number][]) ?? []
    );
  }, [data?.apyHistory]);

  return (
    <div className={cn('flex h-full w-full flex-col', className)}>
      <div className="flex items-center justify-between px-4 pt-4">
        <div className="flex flex-col gap-2">
          <div className="flex gap-1">
            {config.tabs.map((tab) => (
              <button
                key={tab}
                className={cn(
                  'relative flex h-7 cursor-pointer items-center justify-center rounded-lg px-2.5 text-sm font-medium transition-colors duration-200',
                  tabType === tab
                    ? 'text-slate-50'
                    : 'text-slate-500 hover:text-slate-50',
                )}
                onClick={() => setTabType(tab as ChartTab)}
              >
                {tabType === tab && (
                  <motion.div
                    layoutId="vault-chart-tab-button-background"
                    className="bg-white-200 border-white-100 absolute inset-[-1px] rounded-lg border"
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
                <span className="relative z-10">{t(tab)}</span>
              </button>
            ))}
          </div>
        </div>
        <div className="ml-auto hidden items-center gap-1 md:flex">
          {timeRangeOptions.map((option) => (
            <button
              key={option.value}
              className={cn(
                'border-md relative h-7 cursor-pointer rounded-lg px-2.5 py-0 text-sm font-medium',
                activeTimeframe === option.value
                  ? 'border-transparent bg-transparent text-slate-50'
                  : 'hover:bg-dark-900 border-transparent bg-transparent text-slate-500 transition-colors duration-200 ease-out',
              )}
              onClick={() => setActiveTimeframe(option.value)}
            >
              {activeTimeframe === option.value && (
                <motion.div
                  layoutId="timeframe-button-background"
                  className="bg-white-200 border-white-100 absolute inset-[-1px] rounded-lg border"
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
            onValueChange={(value) => setActiveTimeframe(value as TimeRange)}
            value={activeTimeframe}
          >
            <SelectTrigger className="bg-white-300! border-white-200 h-8! rounded-lg py-0 focus-visible:ring-0">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {TimeRangeOptions.map((i) => (
                <SelectItem key={i.label} value={i.label}>
                  {i.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="flex h-full w-full flex-1 items-center justify-center pb-2">
        {tabType === ChartTab.ACCOUNT && (
          <AccountValueChart
            withCurrentAccountValue={false}
            loading={isLoading}
            data={data}
            className="h-full w-full border-0 bg-transparent"
          />
        )}
        {tabType === ChartTab.APY && (
          <BaseLineChart
            className="h-full w-full border-0 bg-transparent"
            data={apyData}
            loading={false}
            dateFormat="MM/DD/YYYY"
            type="apy"
            currentData={data?.apyHistory?.currentData}
          />
        )}
        {tabType === ChartTab.HYPERBEAT_TVL && (
          <HyperBeatTvlChartContainer
            isLoading={data?.tvlHistory?.isLoading}
            strategyToken={data?.tvlHistory?.strategyToken}
            vaultAddress={data?.tvlHistory?.vaultAddress}
            historicalTvlData={data?.tvlHistory?.data ?? []}
            apyHistory={data?.apyHistory?.data ?? []}
            activeTimeframe={activeTimeframe}
            className="h-full w-full border-0 bg-transparent"
          />
        )}
        {tabType === ChartTab.FUNDING_RATE && (
          <FundingRateChartContainer
            activeTimeframe={activeTimeframe}
            id={data?.fundingRateHistory?.id}
            className="h-full w-full border-0 bg-transparent"
          />
        )}
        {tabType === ChartTab.PNL && (
          <PnLChart
            loading={isLoading}
            data={data}
            className="h-full w-full border-0 bg-transparent"
          />
        )}
      </div>
    </div>
  );
};
