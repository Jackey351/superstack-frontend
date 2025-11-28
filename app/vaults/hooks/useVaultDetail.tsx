import { hyperliquidService } from '@/services/hyperliquid';
import { useQuery } from '@tanstack/react-query';
import { useActiveWallet } from 'superstack-wallet-sdk';

export const useVaultDetail = (
  vaultAddress: string,
  { enabled = true }: { enabled?: boolean } = {},
) => {
  const { wallet } = useActiveWallet();
  const userAddress = wallet?.ethereumAddress ?? null;

  return useQuery({
    queryKey: [
      'hyper-user-vaults-details',
      {
        vaultAddress: vaultAddress as `0x${string}`,
        user: userAddress as `0x${string}` | null,
      },
    ],
    queryFn: ({ queryKey: [, params] }) =>
      hyperliquidService.infoClient.vaultDetails({
        user: params.user,
        vaultAddress: params.vaultAddress,
      }),
    enabled: !!wallet?.ethereumAddress && enabled,
  });
};
