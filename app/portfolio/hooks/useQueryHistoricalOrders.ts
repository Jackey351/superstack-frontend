import { spotAssetAtom } from '@/context/hyperliquid/useWebDataCtxs';
import { hyperliquidService } from '@/services/hyperliquid';
import { useQuery } from '@tanstack/react-query';
import { useAtomValue } from 'jotai';
import { useMemo } from 'react';
import { Hex } from 'viem';

export const useQueryHistoricalOrders = ({
  ethereumAddress,
  enabled = true,
  isPerps,
}: {
  ethereumAddress: Hex;
  enabled?: boolean;
  isPerps: boolean;
}) => {
  const spotAsset = useAtomValue(spotAssetAtom);
  const { data: historicalOrders, isLoading } = useQuery({
    queryKey: ['perps-order-history', ethereumAddress],
    queryFn: ({ queryKey: [, address] }) =>
      hyperliquidService.getHistoricalOrders(address),
    enabled: enabled && !!ethereumAddress,
  });

  return useMemo(
    () => ({
      orders: historicalOrders?.filter((order) => {
        const isSpot = spotAsset?.[order.order.coin];
        if (isPerps) {
          return !isSpot;
        }
        return isSpot;
      }),
      isLoading,
    }),
    [isPerps, historicalOrders, isLoading, spotAsset],
  );
};
