import BigNumber from 'bignumber.js';
import { createContext, FC, useContext, useMemo } from 'react';
import { HyperliquidContext } from '../hyperliquid';
import { useBalance } from './useBalance';
import { useCoinPrice } from './useCoinPrice';
import { useSolanaTokenAccounts } from './useSolanaTokenAccounts';

export const BalanceContext = createContext<{
  solToUsdc: string;
  hypeToUsdc: string;
  hypeWeiDecimals: number;
  solBalance: string;
  hypeBalance: string;
  solBalanceInUsdc: BigNumber;
  solanaUsdcBalance: string;
  hyperUsdcBalance: string;
  hyperSpotBalance: string;
  refetchSolBalance: () => void;
}>({
  solToUsdc: '0',
  hypeToUsdc: '0',
  hypeWeiDecimals: 8,
  solBalance: '0',
  hypeBalance: '0',
  solBalanceInUsdc: BigNumber('0'),
  solanaUsdcBalance: '0',
  hyperUsdcBalance: '0',
  hyperSpotBalance: '0',
  refetchSolBalance: () => {},
});

export const BalanceProvider: FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const { hyperliquidUserData, hyperCoreMarketData } =
    useContext(HyperliquidContext);
  const { solToUsdc, hypeToUsdc, hypeWeiDecimals } = useCoinPrice(
    hyperliquidUserData,
    hyperCoreMarketData,
  );
  const { solanaTokenAccounts } = useSolanaTokenAccounts();
  const {
    solBalance,
    solBalanceInUsdc,
    hyperUsdcBalance,
    hypeBalance,
    solanaUsdcBalance,
    hyperSpotBalance,
    refetchSolBalance,
  } = useBalance({
    clearinghouseState: hyperliquidUserData?.clearinghouseState ?? null,
    hyperliquidSpotBalance: hyperliquidUserData?.spotBalances ?? [],
    solToUsdc,
    solanaTokenAccounts,
  });

  const values = useMemo(() => {
    return {
      solToUsdc,
      hypeToUsdc,
      hypeWeiDecimals,
      solBalance,
      hypeBalance,
      solBalanceInUsdc,
      hyperUsdcBalance,
      solanaUsdcBalance,
      hyperSpotBalance,
      refetchSolBalance,
    };
  }, [
    solToUsdc,
    hypeToUsdc,
    hypeWeiDecimals,
    solBalance,
    hypeBalance,
    solBalanceInUsdc,
    hyperUsdcBalance,
    solanaUsdcBalance,
    hyperSpotBalance,
    refetchSolBalance,
  ]);

  return (
    <BalanceContext.Provider value={values}>{children}</BalanceContext.Provider>
  );
};
