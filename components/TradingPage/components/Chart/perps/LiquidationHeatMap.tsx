import { fetchCoinglassLiquidationHeatmap } from '@/api/perps';
import { useQuery } from '@tanstack/react-query';
import { useMeasure } from 'react-use';
import { useParsePerpsId } from '@/app/perps/hooks/useParsePerpsId';
import BaseLiquidationHeatMap from '../BaseLiquidationHeatMap';
import { useAtom } from 'jotai';
import { timeRangeAtom } from '../LiquidationHeatMapToolBar';
import LoadingIcon from '@/public/wallet/loading.svg';

const LiquidationChart = () => {
  const { tokenId } = useParsePerpsId();
  const [ref, { width, height }] = useMeasure<HTMLDivElement>();
  const [timeRange] = useAtom(timeRangeAtom);

  const { data: liquidationData } = useQuery({
    queryKey: ['coinglass-liquidation-heatmap', tokenId, timeRange],
    queryFn: () => fetchCoinglassLiquidationHeatmap(tokenId, timeRange),
    enabled: !!tokenId,
    staleTime: 1000 * 60 * 5,
    refetchOnWindowFocus: false,
    refetchInterval: 1000 * 60 * 6,
  });

  return (
    <div ref={ref} className="absolute inset-0 h-full w-full overflow-hidden">
      {liquidationData &&
      liquidationData.liquidation_leverage_data.length > 0 &&
      liquidationData.price_candlesticks.length > 0 ? (
        <BaseLiquidationHeatMap
          liquidationData={liquidationData}
          containerWidth={width}
          containerHeight={height}
        />
      ) : (
        <div className="flex size-full items-center justify-center">
          <LoadingIcon className="size-[90px] animate-spin text-[#0092FF]" />
        </div>
      )}
    </div>
  );
};

export default LiquidationChart;
