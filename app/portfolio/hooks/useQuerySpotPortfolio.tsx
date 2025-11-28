import { fetchSpotPortfolioStats } from '@/api/portfolio';
import { useQuery } from '@tanstack/react-query';
import { useActiveWallet } from '@/context/wallet';
import { Hex } from 'viem';
import { SpotTimeRangeOptions, TimeRange } from '../types';
import { useIsWalletReady } from '@/context/misc/useIsWalletReady';

export const useQuerySpotPortfolio = (
  activeTimeframe: TimeRange,
  {
    enabled = true,
  }: {
    enabled?: boolean;
  } = {},
) => {
  const { wallet } = useActiveWallet();
  const isWalletReady = useIsWalletReady();

  return useQuery({
    queryKey: [
      'spot-portfolio-stats',
      wallet?.ethereumAddress as Hex,
      activeTimeframe,
    ],
    queryFn: ({ queryKey: [, address, range] }) =>
      fetchSpotPortfolioStats({
        wallet_address: address as `0x${string}`,
        range: range as TimeRange,
      }),
    refetchInterval: ({ queryKey: [, , range] }) => {
      return SpotTimeRangeOptions.find((item) => item.value === range)
        ?.internalValue;
    },
    enabled: enabled && !!wallet?.ethereumAddress && isWalletReady,
  });
};
