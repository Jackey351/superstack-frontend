import { useQuery } from '@tanstack/react-query';
import { hyperliquidService } from '@/services/hyperliquid';

export const useQueryUserVaultEquities = (
  address?: string,
  { enabled = true }: { enabled?: boolean } = {},
) => {
  return useQuery({
    queryKey: [
      'user-vault-equities',
      { user: (address ?? '') as `0x${string}` },
    ],
    queryFn: ({ queryKey: [, params] }) =>
      hyperliquidService.infoClient.userVaultEquities(params),
    enabled: !!address && enabled,
  });
};
