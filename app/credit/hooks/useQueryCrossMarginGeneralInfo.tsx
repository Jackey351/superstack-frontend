import { IS_PROD_UAT_ENV } from '@/constants';
import { useQuery } from '@tanstack/react-query';
import { useActiveWallet } from 'superstack-wallet-sdk';

export const useQueryCrossMarginGeneralInfo = ({
  enabled = true,
  refetchInterval,
}: {
  enabled?: boolean;
  refetchInterval?: number;
} = {}) => {
  const { wallet } = useActiveWallet();

  return useQuery({
    queryKey: ['credit-margin-general-info'],
    queryFn: () => undefined,
    // queryFn: () => wallet?.getCrossMarginGeneralInfo(),
    enabled:
      false && Boolean(enabled && wallet?.ethereumAddress && !IS_PROD_UAT_ENV),
    refetchInterval,
  });
};
