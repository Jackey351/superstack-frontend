import { useContext, useMemo } from 'react';
import { BalanceContext } from '@/context/balance';

export function useBalance() {
  const {
    solBalance,
    solBalanceInUsdc,
    hyperUsdcBalance,
    hypeBalance,
    solanaUsdcBalance,
    hyperSpotBalance,
    refetchSolBalance,
  } = useContext(BalanceContext);

  const values = useMemo(() => {
    return {
      solBalance,
      solBalanceInUsdc,
      hyperUsdcBalance,
      hypeBalance,
      solanaUsdcBalance,
      hyperSpotBalance,
      refetchSolBalance,
    };
  }, [
    solBalance,
    solBalanceInUsdc,
    hyperUsdcBalance,
    hypeBalance,
    solanaUsdcBalance,
    hyperSpotBalance,
    refetchSolBalance,
  ]);

  return values;
}
