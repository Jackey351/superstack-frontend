import { hyperliquidService } from '@/services/hyperliquid';
import { useQuery } from '@tanstack/react-query';

export const useQueryNonFundingLedger = <
  T = Awaited<ReturnType<typeof hyperliquidService.getUserNonFundingLedger>>,
>(
  userAddress?: string,
  {
    select,
    enabled = true,
  }: {
    select?: (
      data: Awaited<
        ReturnType<typeof hyperliquidService.getUserNonFundingLedger>
      >,
    ) => T;
    enabled?: boolean;
  } = {},
) => {
  return useQuery({
    queryKey: [
      'user-non-funding-ledger',
      {
        user: userAddress as `0x${string}`,
        startTime: 0,
      },
    ],
    queryFn: ({ queryKey: [, params] }) =>
      hyperliquidService.getUserNonFundingLedger(params),
    enabled: !!userAddress && enabled,
    select,
  });
};
