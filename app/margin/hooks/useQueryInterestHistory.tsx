import { useQuery } from '@tanstack/react-query';
import { useActiveWallet } from '@/context/wallet';
import { getInterestHistory } from '@/api/crossMargin';

export const useQueryInterestHistory = ({
  enabled = true,
  limit,
  offset,
}: {
  enabled?: boolean;
  limit?: number;
  offset?: number;
} = {}) => {
  const { wallet } = useActiveWallet();
  const address = wallet?.ethereumAddress;

  return useQuery({
    queryKey: [
      'cross-margin-interest-history',
      { address: address!, limit, offset },
    ],
    queryFn: () => getInterestHistory({ address: address!, limit, offset }),
    // queryFn: () =>
    //   getInterestHistory({
    //     address: '0xcd40de60c8f216d1fc8feb87453875fb8d8280e9',
    //     limit,
    //     offset,
    //   }),
    enabled: enabled && !!address,
  });
};
