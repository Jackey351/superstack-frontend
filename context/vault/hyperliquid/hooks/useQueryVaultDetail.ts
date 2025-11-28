import { useQuery } from '@tanstack/react-query';
import { hyperliquidService } from '@/services/hyperliquid';

export const useQueryVaultDetail = (
  {
    userAddress,
    vaultAddress,
  }: {
    userAddress?: string;
    vaultAddress?: string;
  },
  {
    enabled = true,
  }: {
    enabled?: boolean;
  } = {},
) => {
  return useQuery({
    queryKey: [
      'hyper-user-vaults-details',
      {
        user: userAddress as `0x${string}`,
        vaultAddress: vaultAddress as `0x${string}`,
      },
    ],
    queryFn: ({ queryKey: [, params] }) =>
      hyperliquidService.infoClient.vaultDetails(params),
    enabled: enabled && Boolean(vaultAddress),
  });
};
