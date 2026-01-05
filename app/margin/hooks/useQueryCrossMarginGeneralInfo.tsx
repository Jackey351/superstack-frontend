import { IS_PROD_UAT_ENV } from '@/constants';
import { useQuery } from '@tanstack/react-query';
import { useActiveWallet } from '@/context/wallet';

export const useQueryCrossMarginGeneralInfo = ({
  enabled = true,
  refetchInterval,
}: {
  enabled?: boolean;
  refetchInterval?: number;
} = {}) => {
  const { wallet } = useActiveWallet();

  return useQuery({
    queryKey: ['cross-margin-general-info', undefined],
    queryFn: () => undefined,
    // queryFn: () => wallet?.getCrossMarginGeneralInfo(),
    enabled:
      false && Boolean(enabled && wallet?.ethereumAddress && !IS_PROD_UAT_ENV),
    refetchInterval,
  });
};
