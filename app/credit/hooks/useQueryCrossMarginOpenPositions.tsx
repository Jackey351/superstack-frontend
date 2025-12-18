import { useQuery } from '@tanstack/react-query';
import { useActiveWallet } from 'superstack-wallet-sdk';
import { useEffect } from 'react';
import { IS_PROD_UAT_ENV } from '@/constants';

export const useQueryCrossMarginOpenPositions = ({
  enabled = true,
}: {
  enabled?: boolean;
} = {}) => {
  const { wallet } = useActiveWallet();

  const { refetch, data, isLoading } = useQuery({
    queryKey: ['credit-margin-open-positions'],
    queryFn: () => undefined,
    // queryFn: () => wallet?.getCrossMarginOpenPositions(),
    enabled:
      false && Boolean(enabled && wallet?.ethereumAddress && !IS_PROD_UAT_ENV),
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
