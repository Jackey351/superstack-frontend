import { Position } from '@/api/tradeTable';
import { useHyperliquidAccountInfo } from '@/hooks/use-hyperliquid-account-info';
import { useHyperliquidMarketData } from '@/hooks/use-hyperliquid-market-data';
import { usePositions } from '@/hooks/use-positions';
import { BaseToken, TokenChain } from '@/services/OrderService/types';
import { getHyperliquidCoinInfo } from '@/services/OrderService/utils/getHyperliquidCoinInfo';
import { AppRouterInstance } from 'next/dist/shared/lib/app-router-context.shared-runtime';
import { useRouter } from 'next/navigation';
import { useEffect, useState } from 'react';
import { HyperSpotBalance } from '@/context/positions/usePositions';
import { useActiveWallet } from '@/context/wallet';
import { HyperCoreMarketData } from '@/context/hyperliquid/useHyperliquidSpotData';
import { HyperliquidUserData } from '@/hooks/use-hyperliquid-user-data';
import { formatPerpsSize } from '@/lib/perpsPriceFormatter';
import BigNumber from 'bignumber.js';
import { TradingTokenParams } from '@/services/OrderService/hooks/useToken/types';
import { BaseTokenParams } from '@/services/OrderService/hooks/useToken/types';

export interface PositionItem {
  address?: string;
  symbol: string;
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
  solanaPosition,
  hyperevmPosition,
  hyperCoreMarketData,
  hyperliquidUserData,
  router,
}: {
  hypercorePosition?: HyperSpotBalance;
  solanaPosition?: Position;
  hyperevmPosition?: Position;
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
        symbol: token.displaySymbol,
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
  if (solanaPosition) {
    positionData.solanaPositionItem = {
      address: solanaPosition.metadata.tokenMint,
      chain: 'solana',
      symbol: solanaPosition.metadata.symbol,
      imageUrl: solanaPosition.metadata.imageUrl,
      tokenMint: solanaPosition.metadata.tokenMint,
      onClick: () => router.push(`/spot/${solanaPosition.metadata.tokenMint}`),
      amountInNative: Number(solanaPosition.amountInNative),
      withdrawableAmountInNative: Number(solanaPosition.amountInNative),
      amountInUsd: Number(solanaPosition.amountInUsd),
      boughtInNative: Number(solanaPosition.boughtInNative),
      boughtInUsd: Number(solanaPosition.boughtInUsd),
      soldInNative: Number(solanaPosition.soldInNative),
      soldInUsd: Number(solanaPosition.soldInUsd),
      remainingInNative:
        Number(solanaPosition.boughtInNative) -
        Number(solanaPosition.soldInNative),
      remainingInUsd:
        Number(solanaPosition.boughtInUsd) - Number(solanaPosition.soldInUsd),
      pnlInUsd: Number(solanaPosition.pnlInUsd),
      entryPriceInUSD: Number(solanaPosition.entryPriceInUSD),
      currentPriceInUSD: Number(solanaPosition.currentPriceInUSD),
      payTokenForClose: {
        chain: TokenChain.Solana,
        decimals: solanaPosition.metadata.decimals,
        imageUrl: solanaPosition.metadata.imageUrl,
        symbol: solanaPosition.metadata.symbol,
        tokenMint: solanaPosition.metadata.tokenMint,
        marketCapUsd: solanaPosition.currentMarketCapInUsd,
        priceUsd: solanaPosition.currentPriceInUSD,
        balanceInNative:
          Number(solanaPosition.boughtInNative) -
          Number(solanaPosition.soldInNative),
        sellInitialsInNative: String(solanaPosition.sellInitialsInNative),
        dex: solanaPosition.metadata.dex,
      },
      receiveTokenForClose: {
        baseToken: BaseToken.SOL,
      },
    };
  }
  if (hyperevmPosition) {
    positionData.hyperevmPositionItem = {
      address: hyperevmPosition.metadata.tokenMint,
      chain: 'hyperevm',
      symbol: hyperevmPosition.metadata.symbol,
      imageUrl: hyperevmPosition.metadata.imageUrl,
      tokenMint: hyperevmPosition.metadata.tokenMint,
      onClick: () =>
        router.push(`/hyperevm/${hyperevmPosition.metadata.tokenMint}`),
      amountInNative: Number(hyperevmPosition.amountInNative),
      withdrawableAmountInNative: Number(hyperevmPosition.amountInNative),
      amountInUsd: Number(hyperevmPosition.amountInUsd),
      boughtInNative: Number(hyperevmPosition.boughtInNative),
      boughtInUsd: Number(hyperevmPosition.boughtInUsd),
      soldInNative: Number(hyperevmPosition.soldInNative),
      soldInUsd: Number(hyperevmPosition.soldInUsd),
      remainingInNative:
        Number(hyperevmPosition.boughtInNative) -
        Number(hyperevmPosition.soldInNative),
      remainingInUsd:
        Number(hyperevmPosition.boughtInUsd) -
        Number(hyperevmPosition.soldInUsd),
      pnlInUsd: Number(hyperevmPosition.pnlInUsd),
      entryPriceInUSD: Number(hyperevmPosition.entryPriceInUSD),
      currentPriceInUSD: Number(hyperevmPosition.currentPriceInUSD),
      payTokenForClose: {
        chain: TokenChain.HyperEVM,
        decimals: hyperevmPosition.metadata.decimals,
        imageUrl: hyperevmPosition.metadata.imageUrl,
        symbol: hyperevmPosition.metadata.symbol,
        address: hyperevmPosition.metadata.tokenMint,
        marketCapUsd: hyperevmPosition.currentMarketCapInUsd,
        priceUsd: hyperevmPosition.currentPriceInUSD,
        balanceInNative:
          Number(hyperevmPosition.boughtInNative) -
          Number(hyperevmPosition.soldInNative),
        sellInitialsInNative: String(hyperevmPosition.sellInitialsInNative),
      },
      receiveTokenForClose: {
        baseToken: BaseToken.HYPE,
      },
    };
  }
  return positionData;
}

export function usePositionDataSource() {
  const { wallet } = useActiveWallet();
  const [positionData, setPositionData] = useState<PositionItem[]>([]);
  const { hypercorePositionsData, solanaPositionsData, hyperevmPositionsData } =
    usePositions();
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
    for (const position of solanaPositionsData) {
      const { solanaPositionItem } = getSpotPositionItem({
        solanaPosition: position,
        hyperCoreMarketData,
        hyperliquidUserData,
        router,
      });
      if (solanaPositionItem) {
        positionData.push(solanaPositionItem);
      }
    }
    for (const position of hyperevmPositionsData) {
      const { hyperevmPositionItem } = getSpotPositionItem({
        hyperevmPosition: position,
        hyperCoreMarketData,
        hyperliquidUserData,
        router,
      });
      if (hyperevmPositionItem) {
        positionData.push(hyperevmPositionItem);
      }
    }
    setPositionData(positionData);
  }, [
    hyperCoreMarketData,
    hypercorePositionsData,
    hyperevmPositionsData,
    hyperliquidUserData,
    router,
    solanaPositionsData,
    wallet?.isHyperliquidVaultEthereumAddress,
  ]);

  return {
    positionData,
    positionLoading: false,
    positionError: null,
  };
}
