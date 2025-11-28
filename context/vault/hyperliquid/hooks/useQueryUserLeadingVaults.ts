import { hyperliquidService } from '@/services/hyperliquid';
import { useQuery } from '@tanstack/react-query';

export const useQueryUserLeadingVaults = (
  walletAddress: string | undefined | null,
) => {
  const {
    data: userLeadingVaults = [],
    refetch: refetchUserLeadingVaults,
    status: userLeadingVaultsStatus,
  } = useQuery({
    queryKey: [
      'hyper-user-leading-vaults',
      { user: walletAddress as `0x${string}` },
    ],
    queryFn: ({ queryKey: [, params] }) =>
      hyperliquidService.infoClient.leadingVaults(params),
    enabled: !!walletAddress,
  });

  return {
    data: userLeadingVaults,
    refetch: refetchUserLeadingVaults,
    status: userLeadingVaultsStatus,
  };
};
