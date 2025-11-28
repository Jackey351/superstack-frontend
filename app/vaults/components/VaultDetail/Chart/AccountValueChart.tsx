import { BaseLineChart } from '@/components/Charts/BaseLineChart';
import { FC, useEffect, useMemo, useState } from 'react';
import { ChartStats } from './ChartSection';

export const AccountValueChart: FC<{
  className?: string;
  loading: boolean;
  data?: ChartStats;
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
      data.accountValueHistory.length > 0
    ) {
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
  }, [data?.accountValueHistory, currentAccountValue, withCurrentAccountValue]);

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
      className={className}
      data={lineChartData}
      isUpdating={isUpdating}
      loading={
        (withCurrentAccountValue && currentAccountValue === undefined) ||
        loading
      }
      notMerge={false}
      lazyUpdate={false}
      type="vaultAccountValue"
    />
  );
};
