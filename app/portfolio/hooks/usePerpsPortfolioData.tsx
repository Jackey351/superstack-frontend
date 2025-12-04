import { useHyperliquidAccountInfo } from '@/hooks/use-hyperliquid-account-info';
import { hyperliquidService } from '@/services/hyperliquid';
import { useQuery } from '@tanstack/react-query';
import { useMemo } from 'react';
import { Hex } from 'viem';
import { getStartTimestamp } from '../components/Performance/utils';
import { PortfolioData, TimeRange, VolumeView } from '../types';
import { useQueryHistoricalOrders } from './useQueryHistoricalOrders';
import { useQueryUserFills } from './useQueryUserFills';

export const usePerpsPortfolioData = ({
  ethereumAddress,
  enabled = true,
}: {
  ethereumAddress: Hex;
  enabled?: boolean;
}) => {
  const { hyperliquidAccountInfo } = useHyperliquidAccountInfo();

  const { fills: perpsUserFillsRes, isLoading: perpsUserFillsResLoading } =
    useQueryUserFills({
      ethereumAddress,
      enabled,
      isPerps: true,
    });

  const {
    orders: perpsOrderHistoryRes,
    isLoading: perpsOrderHistoryResLoading,
  } = useQueryHistoricalOrders({
    ethereumAddress,
    enabled,
    isPerps: true,
  });

  const { data: hlUserPortfolio, isLoading: hlUserPortfolioLoading } = useQuery(
    {
      queryKey: ['hyper-user-portfolio', ethereumAddress],
      queryFn: ({ queryKey: [, address] }) =>
        hyperliquidService.getUserPortfolio(address),
      enabled: enabled && !!ethereumAddress,
    },
  );

  const { totalValue, totalPositionPnl } = useMemo(() => {
    if (!hyperliquidAccountInfo?.assetPositions) return {};
    const positions = hyperliquidAccountInfo.assetPositions;
    let totalPositionPnl = 0;
    for (const position of positions) {
      totalPositionPnl += parseFloat(position.position.unrealizedPnl);
    }
    return {
      totalValue: Number(
        hyperliquidAccountInfo?.marginSummary?.accountValue ?? 0,
      ),
      totalPositionPnl,
    };
  }, [
    hyperliquidAccountInfo?.assetPositions,
    hyperliquidAccountInfo?.marginSummary?.accountValue,
  ]);

  const data = useMemo<PortfolioData | null>(() => {
    if (
      !hlUserPortfolio ||
      !perpsOrderHistoryRes ||
      !perpsUserFillsRes ||
      totalValue === undefined ||
      totalPositionPnl === undefined
    )
      return null;

    const volumeViews: Partial<Record<TimeRange, VolumeView>> = {};

    const allTimeVolume = Number(
      hlUserPortfolio.find((item) => item[0] === 'perpAllTime')?.[1].vlm ?? 0,
    );

    for (const timerange of Object.values(TimeRange)) {
      const startTimestamp = getStartTimestamp(timerange);
      const fills = perpsUserFillsRes.filter((i) => i.time >= startTimestamp);
      let totalBought = 0;
      let totalSold = 0;
      fills.forEach((fill) => {
        if (fill.side === 'B') {
          totalBought += parseFloat(fill.sz) * parseFloat(fill.px);
        } else {
          totalSold += parseFloat(fill.sz) * parseFloat(fill.px);
        }
      });

      volumeViews[timerange] = {
        startTimestamp,
        totalBought,
        totalSold,
        volume: totalBought + totalSold,
        invested: totalBought,
      };
    }

    return {
      accountValue: totalValue,
      volume: allTimeVolume,
      lastTxnTimestamp: perpsOrderHistoryRes[0]?.statusTimestamp,
      volumeViews: volumeViews as Record<TimeRange, VolumeView>,
    };
  }, [
    hlUserPortfolio,
    perpsOrderHistoryRes,
    perpsUserFillsRes,
    totalValue,
    totalPositionPnl,
  ]);

  return {
    data,
    isLoading:
      hlUserPortfolioLoading ||
      perpsOrderHistoryResLoading ||
      perpsUserFillsResLoading,
  };
};
