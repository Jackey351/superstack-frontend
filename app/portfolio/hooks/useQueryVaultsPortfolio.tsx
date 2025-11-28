import { fetchVaultsPortfolioStats } from '@/api/portfolio';
import { useIsWalletReady } from '@/context/misc/useIsWalletReady';
import { useActiveWallet } from '@/context/wallet';
import { useQuery } from '@tanstack/react-query';
import { Hex } from 'viem';
import { TimeRange, VaultsTimeRangeOptions } from '../types';

export const useQueryVaultsPortfolio = (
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
      'vaults-portfolio-stats',
      wallet?.ethereumAddress as Hex,
      activeTimeframe,
    ],
    queryFn: ({ queryKey: [, address, range] }) =>
      fetchVaultsPortfolioStats({
        wallet_address: address as `0x${string}`,
        range: range as TimeRange,
      }),
    refetchInterval: ({ queryKey: [, , range] }) => {
      return VaultsTimeRangeOptions.find((item) => item.value === range)
        ?.internalValue;
    },
    enabled: enabled && !!wallet?.ethereumAddress && isWalletReady,
  });
};
