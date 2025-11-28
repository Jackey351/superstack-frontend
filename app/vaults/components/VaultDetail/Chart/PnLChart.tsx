import { BasePnlChart } from '@/components/Charts/BasePnlChart';
import { useActiveWallet } from '@/context/wallet';
import { FC, useEffect, useState } from 'react';
import { ChartStats } from './ChartSection';

export const PnLChart: FC<{
  className?: string;
  loading: boolean;
  data?: ChartStats;
}> = ({ className, loading, data }) => {
  const { wallet } = useActiveWallet();
  const [barChartData, setBarChartData] = useState<
    [number, number, number, number][]
  >([]);

  useEffect(() => {
    const barData = (data?.pnlHistory || []).map((item, index) => {
      if (index === 0) {
        return [item.timestamp, item.pnl, item.cumulativePnl, 0] as [
          number,
          number,
          number,
          number,
        ];
      } else {
        return [
          item.timestamp,
          item.pnl,
          item.cumulativePnl,
          item.pnlPercentage,
        ] as [number, number, number, number];
      }
    });

    setBarChartData(barData);
  }, [data?.pnlHistory]);

  return (
    <BasePnlChart
      isVault
      className={className}
      data={barChartData}
      loading={loading}
      wallet={wallet}
      notMerge={true}
      lazyUpdate={true}
    />
  );
};
