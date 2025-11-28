import { TRADING_VIEW_SPOT_METADATA_KEY } from '@/constants';
import { useRouter } from 'next/navigation';
import { useCallback } from 'react';

export function useNavigateToSpot(params: {
  tokenMint: string;
  name: string;
  symbol: string;
  currentPoolAddress: string;
  poolName: string;
}) {
  const router = useRouter();

  const navigateToSpot = useCallback(() => {
    window.localStorage.setItem(
      `${TRADING_VIEW_SPOT_METADATA_KEY}-${params.tokenMint}`,
      JSON.stringify(params),
    );
    router.push(`/spot/${params.tokenMint}`);
  }, [params, router]);

  return {
    navigateToSpot,
  };
}
