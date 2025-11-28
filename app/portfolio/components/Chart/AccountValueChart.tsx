import { PerpsPortfolioStats, SpotPortfolioStats } from '@/api/portfolio';
import { BaseLineChart } from '@/components/Charts/BaseLineChart';
import { getStartTimestamp } from '@/lib/utils';
import { FC, useEffect, useMemo, useState } from 'react';

export const AccountValueChart: FC<{
  className?: string;
  loading: boolean;
  data?: PerpsPortfolioStats | SpotPortfolioStats;
  currentAccountValue?: number;
  withCurrentAccountValue?: boolean;
}> = ({
  className,
  loading,
  data,
  currentAccountValue,
  withCurrentAccountValue = true,
}) => {
  const [lineChartData, setLineChartData] = useState<
    [number, number, number][]
  >([]);
  const [isUpdating, setIsUpdating] = useState(false);

  const combinedData = useMemo(() => {
    if (
      withCurrentAccountValue &&
      currentAccountValue !== undefined &&
      data?.accountValueHistory &&
      !loading
    ) {
      if (data.accountValueHistory.length === 0) {
        return [
          {
            timestamp: getStartTimestamp(data.range),
            account_value: currentAccountValue,
          },
          {
            timestamp: +new Date(),
            account_value: currentAccountValue,
          },
        ];
      }
      return data.accountValueHistory.concat([
        {
          timestamp: +new Date(),
          account_value: currentAccountValue,
        },
      ]);
    }

    if (
      !withCurrentAccountValue &&
      data?.accountValueHistory &&
      data.accountValueHistory.length > 0
    ) {
      return data.accountValueHistory;
    }

    return [];
  }, [
    currentAccountValue,
    data?.accountValueHistory,
    data?.range,
    loading,
    withCurrentAccountValue,
  ]);

  useEffect(() => {
    setIsUpdating(true);

    const filteredData = combinedData?.filter((i) => i.timestamp) || [];

    const fullData = filteredData.map((item, index) => {
      if (index === 0) {
        return [item.timestamp, item.account_value, 0] as [
          number,
          number,
          number,
        ];
      } else {
        const currentValue = item.account_value;
        const previousValue = filteredData[0].account_value;
        const percentage =
          previousValue !== 0
            ? (currentValue - previousValue) / previousValue
            : 0;

        return [item.timestamp, item.account_value, percentage] as [
          number,
          number,
          number,
        ];
      }
    });

    setLineChartData(fullData ?? []);

    setTimeout(() => {
      setIsUpdating(false);
    }, 100);
  }, [combinedData]);

  return (
    <BaseLineChart
      type="walletAccountValue"
      className={className}
      data={lineChartData}
      isUpdating={isUpdating}
      loading={currentAccountValue === undefined || loading}
      notMerge={false}
      lazyUpdate={false}
    />
  );
};
