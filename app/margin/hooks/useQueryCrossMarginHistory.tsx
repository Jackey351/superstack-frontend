import { useQuery } from '@tanstack/react-query';
import { useActiveWallet } from '@/context/wallet';
import { useEffect } from 'react';
import { IS_PROD_UAT_ENV } from '@/constants';

export const useQueryCrossMarginHistory = ({
  enabled = true,
}: {
  enabled?: boolean;
} = {}) => {
  const { wallet } = useActiveWallet();

  const { refetch, data, isLoading } = useQuery({
    queryKey: ['cross-margin-history'],
    queryFn: () => undefined,
    // queryFn: () => wallet?.getCrossMarginHistory(),
    enabled:
      false && Boolean(enabled && wallet?.ethereumAddress && !IS_PROD_UAT_ENV),
    refetchInterval: 10000,
  });

  useEffect(() => {
    const listener = () => {
      setTimeout(() => {
        refetch();
      }, 1000);
    };
    window.addEventListener('corss-margin-refresh', listener);
    return () => {
      window.removeEventListener('corss-margin-refresh', listener);
    };
  }, [refetch]);

  return { data, isLoading, refetch };
};
