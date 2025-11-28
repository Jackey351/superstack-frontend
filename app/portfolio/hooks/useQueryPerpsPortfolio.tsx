import { fetchPerpsPortfolioStats } from '@/api/portfolio';
import { useQuery } from '@tanstack/react-query';
import { useActiveWallet } from '@/context/wallet';
import { Hex } from 'viem';
import { PerpsTimeRangeOptions, TimeRange } from '../types';
import { useIsWalletReady } from '@/context/misc/useIsWalletReady';

export const useQueryPerpsPortfolio = (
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
      'perps-portfolio-stats',
      wallet?.ethereumAddress as Hex,
      activeTimeframe,
    ],
    queryFn: ({ queryKey: [, address, range] }) =>
      fetchPerpsPortfolioStats({
        wallet_address: address as `0x${string}`,
        range: range as TimeRange,
      }),
    enabled: enabled && !!wallet?.ethereumAddress && isWalletReady,
    refetchInterval: ({ queryKey: [, , range] }) => {
      return PerpsTimeRangeOptions.find((item) => item.value === range)
        ?.internalValue;
    },
  });
};
