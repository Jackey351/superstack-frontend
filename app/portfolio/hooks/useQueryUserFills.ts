import { spotAssetAtom } from '@/context/hyperliquid/useWebDataCtxs';
import { hyperliquidService } from '@/services/hyperliquid';
import { useQuery } from '@tanstack/react-query';
import { useAtomValue } from 'jotai';
import { useMemo } from 'react';
import { Hex } from 'viem';

export const useQueryUserFills = ({
  ethereumAddress,
  enabled = true,
  isPerps,
}: {
  ethereumAddress: Hex;
  enabled?: boolean;
  isPerps: boolean;
}) => {
  const spotAsset = useAtomValue(spotAssetAtom);
  const { data: userFills, isLoading } = useQuery({
    queryKey: ['perps-fills', ethereumAddress],
    queryFn: ({ queryKey: [, address] }) =>
      hyperliquidService.getUserFillsByTime(address, 0),
    enabled: enabled && !!ethereumAddress && !!spotAsset,
  });

  return useMemo(
    () => ({
      fills: userFills?.filter((fill) => {
        const isSpot = spotAsset?.[fill.coin];
        if (isPerps) {
          return !isSpot;
        }
        return isSpot;
      }),
      isLoading,
    }),
    [isPerps, userFills, isLoading, spotAsset],
  );
};
