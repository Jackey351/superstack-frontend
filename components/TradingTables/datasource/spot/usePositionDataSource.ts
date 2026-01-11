import { HyperCoreMarketData } from '@/context/hyperliquid/useHyperliquidSpotData';
import { HyperSpotBalance } from '@/context/positions/usePositions';
import { useActiveWallet } from '@/context/wallet';
import { useHyperliquidAccountInfo } from '@/hooks/use-hyperliquid-account-info';
import { useHyperliquidMarketData } from '@/hooks/use-hyperliquid-market-data';
import { HyperliquidUserData } from '@/hooks/use-hyperliquid-user-data';
import { usePositions } from '@/hooks/use-positions';
import { formatPerpsSize } from '@/lib/perpsPriceFormatter';
import {
  BaseTokenParams,
  TradingTokenParams,
} from '@/services/OrderService/hooks/useToken/types';
import { BaseToken, TokenChain } from '@/services/OrderService/types';
import { getHyperliquidCoinInfo } from '@/services/OrderService/utils/getHyperliquidCoinInfo';
import BigNumber from 'bignumber.js';
import { AppRouterInstance } from 'next/dist/shared/lib/app-router-context.shared-runtime';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';

export interface PositionItem {
  address?: string;
  symbol: string;
  displaySymbol: string;
  chain: string;
  imageUrl: string;
  tokenMint: string | undefined;
  onClick: () => void;
  amountInNative: number;
  withdrawableAmountInNative: number;
  amountInUsd: number;
  boughtInNative: number;
  boughtInUsd: number;
  soldInNative: number;
  soldInUsd: number;
  remainingInNative: number;
  remainingInUsd: number;
  pnlInUsd: number;
  entryPriceInUSD: number;
  payTokenForClose: TradingTokenParams;
  receiveTokenForClose: BaseTokenParams;
  currentPriceInUSD: number;
  // for usdc spot
  isUsdcSpot?: boolean;
}

export function getSpotPositionItem({
  hypercorePosition,
  hyperCoreMarketData,
  hyperliquidUserData,
  router,
}: {
  hypercorePosition?: HyperSpotBalance;
  hyperCoreMarketData: HyperCoreMarketData;
  hyperliquidUserData: HyperliquidUserData | null;
  router: AppRouterInstance;
}) {
  const positionData: {
    hypercorePositionItem?: PositionItem;
    solanaPositionItem?: PositionItem;
    hyperevmPositionItem?: PositionItem;
  } = {};
  if (hypercorePosition) {
    const universe = hyperCoreMarketData.universe.find(
      (u) => u.tokens[0] === hypercorePosition.token,
    );
    const token = getHyperliquidCoinInfo({
      universeName: universe?.name ?? '',
      chain: TokenChain.HyperCore,
      hyperCoreMarketData,
      spotBalances: hyperliquidUserData?.spotBalances ?? [],
    });
    if (universe && token) {
      const pnlInUsd =
        Number(hypercorePosition.entryNtl) === 0
          ? 0
          : Number(
              formatPerpsSize(
                BigNumber(hypercorePosition.total),
                token?.sizeDecimals ?? 0,
              ),
            ) *
              Number(token.currentPriceInUSD) -
            Number(hypercorePosition.entryNtl);
      // const pnlPercentage = Number(position.entryNtl) === 0 ? 0: pnlInUsd / Number(position.entryNtl) *100
      positionData.hypercorePositionItem = {
        address: token.address,
        chain: 'hypercore',
        symbol: token.symbol,
        displaySymbol: token.displaySymbol,
        imageUrl: token.imageUrl,
        tokenMint: undefined,
        onClick: () => router.push(`/hypercore/${token.pairNameForHypercore}`),
        amountInNative: Number(hypercorePosition.originalTotal),
        withdrawableAmountInNative: Number(hypercorePosition.withdrawable),
        amountInUsd:
          Number(hypercorePosition.originalTotal) *
          Number(token.currentPriceInUSD),
        boughtInNative: Number(hypercorePosition.originalTotal),
        boughtInUsd:
          Number(hypercorePosition.originalTotal) *
          Number(token.currentPriceInUSD),
        soldInNative: 0,
        soldInUsd: 0,
        remainingInNative: Number(hypercorePosition.originalTotal),
        remainingInUsd:
          Number(hypercorePosition.originalTotal) *
          Number(token.currentPriceInUSD),
        pnlInUsd,
        currentPriceInUSD: Number(token.currentPriceInUSD),
        entryPriceInUSD:
          Number(hypercorePosition.entryNtl) / Number(hypercorePosition.total),
        payTokenForClose: {
          pairName: token.pairNameForHypercore,
          chain: TokenChain.HyperCore,
        },
        receiveTokenForClose: {
          baseToken: BaseToken.HyperSpotUSDC,
        },
      };
    }
  }
  return positionData;
}

export function usePositionDataSource() {
  const { wallet } = useActiveWallet();
  const [positionData, setPositionData] = useState<PositionItem[]>([]);
  const { hypercorePositionsData } = usePositions();
  const { hyperliquidUserData } = useHyperliquidAccountInfo();
  const { hyperCoreMarketData } = useHyperliquidMarketData();
  const router = useRouter();

  useEffect(() => {
    if (wallet?.isHyperliquidVaultEthereumAddress) {
      setPositionData([]);
      return;
    }
    const positionData: PositionItem[] = [];
    for (const position of hypercorePositionsData) {
      const { hypercorePositionItem } = getSpotPositionItem({
        hypercorePosition: position,
        hyperCoreMarketData,
        hyperliquidUserData,
        router,
      });
      if (hypercorePositionItem) {
        positionData.push(hypercorePositionItem);
      }
    }
    setPositionData(positionData);
  }, [
    hyperCoreMarketData,
    hypercorePositionsData,
    hyperliquidUserData,
    router,
    wallet?.isHyperliquidVaultEthereumAddress,
  ]);

  return {
    positionData,
    positionLoading: false,
    positionError: null,
  };
}
