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
    router.push(`/spot/${params.tokenMint}`);
  }, [params, router]);

  return {
    navigateToSpot,
  };
}
