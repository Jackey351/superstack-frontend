import { useQuery } from '@tanstack/react-query';
import { getAssetsByIds } from '@/api/crossMargin';

export const useQueryAssetsByIds = ({
  accountId,
  enabled = true,
}: {
  accountId: string | undefined;
  enabled?: boolean;
}) => {
  return useQuery({
    queryKey: [
      'cross-margin-assets-by-ids',
      { account_ids: [accountId ?? ''] },
    ],
    queryFn: () => getAssetsByIds({ account_ids: [accountId!] }),
    // queryFn: () =>
    //   getAssetsByIds({
    //     account_ids: ['0xcd40de60c8f216d1fc8feb87453875fb8d8280e9'],
    //   }),
    enabled: enabled && !!accountId,
  });
};
