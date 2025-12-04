import { useHyperliquidAccountInfo } from '@/hooks/use-hyperliquid-account-info';
import { hyperliquidService } from '@/services/hyperliquid';
import { useQuery } from '@tanstack/react-query';
import { useMemo } from 'react';
import { Hex } from 'viem';
import { getStartTimestamp } from '../components/Performance/utils';
import { PortfolioData, TimeRange, VolumeView } from '../types';
import { useQueryHistoricalOrders } from './useQueryHistoricalOrders';
import { useQueryUserFills } from './useQueryUserFills';

import { useAtomValue } from 'jotai';
import { spotAccountValueAtom } from '@/components/ActiveWallet/atoms';

export const useSpotPortfolioData = ({
  ethereumAddress,
  enabled = true,
}: {
  ethereumAddress: Hex;
  enabled?: boolean;
}) => {
  const { hyperliquidAccountInfo } = useHyperliquidAccountInfo();
  const accountValue = useAtomValue(spotAccountValueAtom);

  const { fills: spotUserFillsRes, isLoading: spotUserFillsResLoading } =
    useQueryUserFills({
      ethereumAddress,
      enabled,
      isPerps: false,
    });

  const { orders: spotOrderHistoryRes, isLoading: spotOrderHistoryResLoading } =
    useQueryHistoricalOrders({
      ethereumAddress,
      enabled,
      isPerps: false,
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
        hyperliquidAccountInfo.marginSummary?.accountValue ?? 0,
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
      !spotOrderHistoryRes ||
      !spotUserFillsRes ||
      totalValue === undefined ||
      totalPositionPnl === undefined
    )
      return null;

    const volumeViews: Partial<Record<TimeRange, VolumeView>> = {};

    for (const timerange of Object.values(TimeRange)) {
      const startTimestamp = getStartTimestamp(timerange);
      const fills = spotUserFillsRes.filter((i) => i.time >= startTimestamp);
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
      accountValue: accountValue ?? 0,
      lastTxnTimestamp: spotOrderHistoryRes[0]?.statusTimestamp,
      volumeViews: volumeViews as Record<TimeRange, VolumeView>,
    };
  }, [
    hlUserPortfolio,
    spotOrderHistoryRes,
    spotUserFillsRes,
    totalValue,
    totalPositionPnl,
    accountValue,
  ]);

  return {
    data,
    isLoading:
      hlUserPortfolioLoading ||
      spotOrderHistoryResLoading ||
      spotUserFillsResLoading,
  };
};
