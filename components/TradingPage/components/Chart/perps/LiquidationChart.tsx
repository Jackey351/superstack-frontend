import { fetchLiquidityData } from '@/api/perps';
import { PerpsContext } from '@/components/TradingPage/store/perps';
import { useQuery } from '@tanstack/react-query';
import dynamic from 'next/dynamic';
import { useContext } from 'react';
import { useMeasure } from 'react-use';
import { useParsePerpsId } from '@/app/perps/hooks/useParsePerpsId';

const BaseLiquidationChart = dynamic(() => import('../BaseLiquidationChart'), {
  ssr: false,
});

const LiquidationChart = () => {
  const { tokenId } = useParsePerpsId();
  const { assetCtxs } = useContext(PerpsContext);
  const [ref, { width, height }] = useMeasure<HTMLDivElement>();

  const { data: result } = useQuery({
    queryKey: ['perps-liquidation', tokenId],
    queryFn: () => fetchLiquidityData(tokenId),
    enabled: !!tokenId,
    staleTime: 1000 * 60 * 5,
    refetchOnWindowFocus: false,
    refetchInterval: 1000 * 60 * 6,
  });

  return (
    <div ref={ref} className="absolute inset-0 h-full w-full overflow-hidden">
      <BaseLiquidationChart
        liquidationData={result?.data ?? []}
        containerWidth={width}
        containerHeight={height}
        ticker={tokenId}
        currentPrice={Number(assetCtxs?.markPx ?? 0)}
      />
    </div>
  );
};

export default LiquidationChart;
