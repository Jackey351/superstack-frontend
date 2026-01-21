import { useQuery } from '@tanstack/react-query';
import { useActiveWallet } from '@/context/wallet';
import { getOperationHistory } from '@/api/crossMargin';

export const useQueryOperationHistory = ({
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
      'cross-margin-operation-history',
      { address: address!, limit, offset },
    ],
    queryFn: () => getOperationHistory({ address: address!, limit, offset }),
    enabled: enabled && !!address,
    refetchInterval: 10000,
  });
};
