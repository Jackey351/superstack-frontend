import { PositionsContext } from '@/context/positions';
import { TokenChain } from '@/services/OrderService/types';
import { getHyperliquidCoinInfo } from '@/services/OrderService/utils/getHyperliquidCoinInfo';
import { useCallback, useContext, useMemo } from 'react';
import { useHyperliquidMarketData } from './use-hyperliquid-market-data';
import { useHyperliquidAccountInfo } from './use-hyperliquid-account-info';

export function usePositions() {
  const {
    perpsPositionsData,
    lighterPerpsPositionsData,
    hypercorePositionsData,
    solanaPositionsData,
    hyperevmPositionsData,
    solanaPositionsLoading,
    hyperevmPositionsLoading,
    solanaPositionsError,
    hyperevmPositionsError,
  } = useContext(PositionsContext);
  const { hyperCoreMarketData } = useHyperliquidMarketData();
  const { hyperliquidUserData } = useHyperliquidAccountInfo();

  const getPerpsPosition = useCallback(
    ({ tokenId }: { tokenId: string }) => {
      return perpsPositionsData.find((i) => i.position.coin === tokenId);
    },
    [perpsPositionsData],
  );
  const getLighterPerpsPosition = useCallback(
    ({ tokenId }: { tokenId: string }) => {
      return lighterPerpsPositionsData.find((i) => i.symbol === tokenId);
    },
    [lighterPerpsPositionsData],
  );
  const getHyperCorePosition = useCallback(
    ({
      universeName,
      pairName,
    }: {
      universeName?: string;
      pairName?: string;
    }) => {
      return hypercorePositionsData.find((i) => {
        if (universeName) {
          return i.coin === universeName;
        }
        if (pairName) {
          const token = getHyperliquidCoinInfo({
            pairName,
            chain: TokenChain.HyperCore,
            hyperCoreMarketData: hyperCoreMarketData,
            spotBalances: hyperliquidUserData?.spotBalances ?? [],
          });
          return i.coin === token?.symbol;
        }
        return false;
      });
    },
    [hypercorePositionsData, hyperCoreMarketData, hyperliquidUserData],
  );
  const getSolanaPosition = useCallback(
    ({ tokenMint }: { tokenMint: string }) => {
      return solanaPositionsData.find(
        (i) => i.metadata.tokenMint === tokenMint,
      );
    },
    [solanaPositionsData],
  );
  const getHyperEVMPosition = useCallback(
    ({ tokenMint }: { tokenMint: string }) => {
      return hyperevmPositionsData.find(
        (i) => i.metadata.tokenMint === tokenMint,
      );
    },
    [hyperevmPositionsData],
  );

  const values = useMemo(() => {
    return {
      perpsPositionsData,
      lighterPerpsPositionsData,
      hypercorePositionsData,
      solanaPositionsData,
      hyperevmPositionsData,
      solanaPositionsLoading,
      hyperevmPositionsLoading,
      solanaPositionsError,
      hyperevmPositionsError,
      getPerpsPosition,
      getLighterPerpsPosition,
      getHyperCorePosition,
      getSolanaPosition,
      getHyperEVMPosition,
    };
  }, [
    perpsPositionsData,
    lighterPerpsPositionsData,
    hypercorePositionsData,
    solanaPositionsData,
    hyperevmPositionsData,
    solanaPositionsLoading,
    hyperevmPositionsLoading,
    solanaPositionsError,
    hyperevmPositionsError,
    getPerpsPosition,
    getLighterPerpsPosition,
    getHyperCorePosition,
    getSolanaPosition,
    getHyperEVMPosition,
  ]);

  return values;
}
