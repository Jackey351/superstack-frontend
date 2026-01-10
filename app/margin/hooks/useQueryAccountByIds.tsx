import { useQuery } from '@tanstack/react-query';
import { getAccountByIds } from '@/api/crossMargin';

export const useQueryAccountByIds = ({
  accountIds,
  enabled = true,
}: {
  accountIds: string[];
  enabled?: boolean;
}) => {
  return useQuery({
    queryKey: ['cross-margin-accounts-by-ids', { account_ids: accountIds }],
    queryFn: () => getAccountByIds({ account_ids: accountIds }),
    // queryFn: () =>
    //   getAccountByIds({
    //     account_ids: ['0xcd40de60c8f216d1fc8feb87453875fb8d8280e9'],
    //   }),
    enabled: enabled && accountIds.length > 0,
  });
};
