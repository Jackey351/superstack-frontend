import { TimeRange } from '@/app/portfolio/types';
import { BaseLineChart } from '@/components/Charts/BaseLineChart';
import { cn, getStartTimestamp } from '@/lib/utils';
import { hyperliquidService } from '@/services/hyperliquid';
import { useQuery } from '@tanstack/react-query';
import { useMemo } from 'react';

const convertToChartData = (
  fundingHistoryRes: Awaited<
    ReturnType<typeof hyperliquidService.getFundingRates>
  >,
) => {
  return fundingHistoryRes.map(
    (funding) =>
      [funding.time, Number(funding.fundingRate) * 8760 * 100] as [
        number,
        number,
      ],
  );
};

export const FundingRateChartContainer = ({
  className,
  id,
  activeTimeframe,
}: {
  className?: string;
  id?: string;
  activeTimeframe?: TimeRange;
}) => {
  const hyperPerpId = useMemo(() => {
    return id?.replace('dn', '');
  }, [id]);

  const { data: chartData, isLoading } = useQuery({
    queryKey: ['perps-funding-rates', hyperPerpId!, activeTimeframe],
    queryFn: ({ queryKey: [, hyperPerpId] }) =>
      hyperliquidService.getFundingRates(
        hyperPerpId,
        getStartTimestamp(activeTimeframe ?? '30d'),
      ),
    enabled: !!hyperPerpId,
    select: convertToChartData,
  });

  return (
    <BaseLineChart
      className={cn(className)}
      data={chartData ?? []}
      loading={isLoading}
      dateFormat={'MM/DD/YYYY, HH:mm:ss A'}
      type="fundingRate"
      currentData={undefined}
    />
  );
};
