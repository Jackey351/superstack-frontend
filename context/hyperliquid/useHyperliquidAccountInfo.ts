import { useActiveWallet } from '@/context/wallet';
import { useSetAtom } from 'jotai';
import { useEffect, useMemo } from 'react';
import { webData2Atom } from './useWebDataCtxs';
import { useHyperliquidUserData } from '@/hooks/use-hyperliquid-user-data';

export function useHyperliquidAccountInfo() {
  const { wallet } = useActiveWallet();
  const { hyperliquidUserData } = useHyperliquidUserData(
    wallet?.ethereumAddress,
  );
  const setWebData2 = useSetAtom(webData2Atom);

  useEffect(() => {
    setWebData2(hyperliquidUserData);
  }, [hyperliquidUserData, setWebData2]);

  return useMemo(() => {
    return {
      hyperliquidAccountInfo: hyperliquidUserData?.clearinghouseState,
      hyperliquidUserData,
    };
  }, [hyperliquidUserData]);
}
