import { fetchAllPortfolioStats } from '@/api/portfolio';
import { TimeRange } from '@/app/portfolio/types';
import { useQuery } from '@tanstack/react-query';

export const useQueryVaultPortfolio = (
  vaultAddress: `0x${string}`,
  activeTimeframe: TimeRange,
  {
    enabled = true,
  }: {
    enabled?: boolean;
  } = {},
) => {
  return useQuery({
    queryKey: ['vaults-portfolio-stats', vaultAddress, activeTimeframe],
    queryFn: ({ queryKey: [, address, range] }) =>
      fetchAllPortfolioStats({
        vault_address: address as `0x${string}`,
        range: range as TimeRange,
      }),
    enabled: Boolean(enabled && vaultAddress),
  });
};
