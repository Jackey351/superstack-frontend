import { usePositions } from '@/hooks/use-positions';
import { useEffect, useState } from 'react';
import { PositionItem } from './useColumns';
import { BaseToken, TokenChain } from '@/services/OrderService/types';
import { useHyperliquidMarketData } from '@/hooks/use-hyperliquid-market-data';
import { getHyperliquidCoinInfo } from '@/services/OrderService/utils/getHyperliquidCoinInfo';
import { useHyperliquidAccountInfo } from '@/hooks/use-hyperliquid-account-info';
import { useRouter } from 'next/navigation';
import { LighterMarginMode, useLighter } from '@/services/lighter';
import { getLighterCoinInfo } from '@/services/OrderService/utils/getLighterCoinInfo';
import {
  calculateLighterOrderMarginMarkPrices,
  calculateLighterTotalAccountValue,
  calculateLighterIsolatedCollateral,
  calculateLighterCrossUnrealizedPnl,
  calculateLighterCrossMaintenanceMarginReq,
} from '@/services/OrderService/utils/calculateLighterAvailableToTrade';
import { pickBy } from 'lodash-es';
import { calculateLighterLiquidationPrice } from '@/lib/calcLighterLiqPrice';
import BigNumber from 'bignumber.js';

export function useDataSource() {
  const lighterState = useLighter();
  const [positions, setPositions] = useState<PositionItem[]>([]);
  const { perpsMarketData, hyperCoreMarketData } = useHyperliquidMarketData();
  const {
    perpsPositionsData,
    lighterPerpsPositionsData,
    hypercorePositionsData,
    solanaPositionsData,
    hyperevmPositionsData,
  } = usePositions();
  const { hyperliquidUserData } = useHyperliquidAccountInfo();
  const router = useRouter();

  useEffect(() => {
    const positions: PositionItem[] = [];
    for (const position of perpsPositionsData) {
      const token = getHyperliquidCoinInfo({
        symbol: position.position.coin,
        chain: TokenChain.HyperPerps,
        perpsPositions: perpsPositionsData,
        perpsMarketDataList: perpsMarketData,
        hyperCoreMarketData,
        activeAssetData: undefined,
      });
      if (!token) {
        continue;
      }
      const marketPrice = perpsMarketData.find(
        (market) => market.name === position.position.coin,
      )?.markPx;
      let liqPricePercent: number | undefined = undefined;
      if (typeof marketPrice === 'string' && position.position.liquidationPx) {
        liqPricePercent =
          ((Number(position.position.liquidationPx) - Number(marketPrice)) /
            Number(marketPrice)) *
          100;
      }
      positions.push({
        id: `perps-${position.position.coin}`,
        symbol: token.displaySymbol,
        imageUrl: token.imageUrl,
        tokenMint: '',
        isLongPosition: Number(position.position.szi) > 0,
        leverage: position.position.leverage.value,
        orderMethod: TokenChain.HyperPerps,
        pnlInUsd: Number(position.position.unrealizedPnl ?? 0),
        liqPricePercent,
        entryPriceInUSD: position.position.entryPx,
        onClick: () => router.push(`/perps/${position.position.coin}`),
        payTokenForClose: {
          symbol: position.position.coin,
          chain: TokenChain.HyperPerps,
        },
        receiveTokenForClose: {
          baseToken: BaseToken.HyperPerpsUSDC,
        },
        closeParams: {
          symbol: position.position.coin,
          chain: TokenChain.HyperPerps,
          type: 'market',
          limitPriceInUSD: position.position.entryPx,
          percent: '100',
        },
      });
    }
    for (const position of hypercorePositionsData) {
      const universe = hyperCoreMarketData.universe.find(
        (u) => u.tokens[0] === position.token,
      );
      if (!universe) {
        continue;
      }
      const token = getHyperliquidCoinInfo({
        universeName: universe.name,
        chain: TokenChain.HyperCore,
        hyperCoreMarketData,
        spotBalances: hyperliquidUserData?.spotBalances ?? [],
      });
      if (!token) {
        continue;
      }
      const pnlInUsd =
        Number(position.entryNtl) === 0
          ? 0
          : Number(position.originalTotal) * Number(token.currentPriceInUSD) -
            Number(position.entryNtl);
      // const pnlPercentage = Number(position.entryNtl) === 0 ? 0: pnlInUsd / Number(position.entryNtl) *100
      positions.push({
        symbol: token.displaySymbol,
        imageUrl: token.imageUrl,
        tokenMint: undefined,
        pnlInUsd,
        entryPriceInUSD: String(
          Number(position.entryNtl) / Number(position.originalTotal),
        ),
        leverage: 0,
        isLongPosition: true,
        orderMethod: TokenChain.HyperCore,
        liqPricePercent: undefined,
        id: `hypercore-${position.coin}`,
        onClick: () => router.push(`/hypercore/${token.pairNameForHypercore}`),
        payTokenForClose: {
          pairName: token.pairNameForHypercore,
          chain: TokenChain.HyperCore,
        },
        receiveTokenForClose: {
          baseToken: BaseToken.HyperSpotUSDC,
        },
        closeParams: {
          pairName: token.pairNameForHypercore,
          chain: TokenChain.HyperCore,
          type: 'market',
          limitPriceInUSD: String(
            Number(position.entryNtl) / Number(position.originalTotal),
          ),
          percent: '100',
        },
      });
    }
    for (const position of solanaPositionsData) {
      positions.push({
        id: `solana-${position.metadata.tokenMint}`,
        symbol: position.metadata.symbol,
        imageUrl: position.metadata.imageUrl,
        tokenMint: position.metadata.tokenMint,
        isLongPosition: true,
        leverage: 0,
        orderMethod: TokenChain.Solana,
        pnlInUsd: Number(position.pnlInUsd),
        onClick: () => router.push(`/spot/${position.metadata.tokenMint}`),
        liqPricePercent: undefined,
        entryPriceInUSD: String(position.entryPriceInUSD),
        payTokenForClose: {
          chain: TokenChain.Solana,
          decimals: position.metadata.decimals,
          imageUrl: position.metadata.imageUrl,
          symbol: position.metadata.symbol,
          tokenMint: position.metadata.tokenMint,
          marketCapUsd: 0,
          priceUsd: 0,
          balanceInNative:
            Number(position.boughtInNative) - Number(position.soldInNative),
          sellInitialsInNative: String(position.sellInitialsInNative),
          dex: position.metadata.dex,
        },
        receiveTokenForClose: {
          baseToken: BaseToken.SOL,
        },
        closeParams: {
          tokenMint: position.metadata.tokenMint,
          chain: TokenChain.Solana,
          type: 'market',
          limitPriceInUSD: String(position.entryPriceInUSD),
          percent: '100',
        },
      });
    }
    for (const position of hyperevmPositionsData) {
      positions.push({
        id: `hyperevm-${position.metadata.tokenMint}`,
        symbol: position.metadata.symbol,
        imageUrl: position.metadata.imageUrl,
        tokenMint: position.metadata.tokenMint,
        isLongPosition: true,
        leverage: 0,
        orderMethod: TokenChain.HyperEVM,
        pnlInUsd: Number(position.pnlInUsd),
        onClick: () => router.push(`/hyperevm/${position.metadata.tokenMint}`),
        liqPricePercent: undefined,
        entryPriceInUSD: String(Number(position.entryPriceInUSD)),
        payTokenForClose: {
          chain: TokenChain.HyperEVM,
          decimals: position.metadata.decimals,
          imageUrl: position.metadata.imageUrl,
          symbol: position.metadata.symbol,
          address: position.metadata.tokenMint,
          marketCapUsd: 0,
          priceUsd: 0,
          balanceInNative:
            Number(position.boughtInNative) - Number(position.soldInNative),
          sellInitialsInNative: String(position.sellInitialsInNative),
        },
        receiveTokenForClose: {
          baseToken: BaseToken.HYPE,
        },
        closeParams: {
          tokenMint: position.metadata.tokenMint,
          chain: TokenChain.HyperEVM,
          type: 'market',
          limitPriceInUSD: String(position.entryPriceInUSD),
          percent: '100',
        },
      });
    }
    for (const position of lighterPerpsPositionsData) {
      const tokenInfo = getLighterCoinInfo({
        symbol: position.symbol,
        chain: TokenChain.LighterPerps,
        perpsMarketsStats: lighterState.perpsMarketsStats,
        perpsOrderBookMetas: lighterState.perpsOrderBookMetas,
        accountData: lighterState.accounts?.[lighterState.accountIndex],
      });
      if (!tokenInfo || Number(position.position) <= 0) {
        continue;
      }
      const marketPrice = Number(tokenInfo.currentPriceInUSD);
      const liqPrice =
        position.margin_mode === LighterMarginMode.CROSS
          ? calculateLighterLiquidationPrice(
              position,
              calculateLighterOrderMarginMarkPrices(
                lighterState.accounts[lighterState.accountIndex]
                  ?.activeOrders ?? {},
                lighterState.accounts[lighterState.accountIndex]?.positions ??
                  {},
                Number(tokenInfo.lighterMarketId),
                lighterState.perpsMarketsStats,
              ),
              lighterState.perpsOrderBookMetas,
              calculateLighterTotalAccountValue(
                lighterState.accounts[lighterState.accountIndex]?.portfolioStats
                  ?.collateral ?? null,
                calculateLighterIsolatedCollateral(
                  pickBy(
                    lighterState.accounts?.[lighterState.accountIndex]
                      ?.positions ?? {},
                    (position) =>
                      position.margin_mode !== LighterMarginMode.CROSS,
                  ),
                ),
                calculateLighterCrossUnrealizedPnl(
                  pickBy(
                    lighterState.accounts?.[lighterState.accountIndex]
                      ?.positions ?? {},
                    (position) =>
                      position.margin_mode === LighterMarginMode.CROSS,
                  ),
                  Object.fromEntries(
                    Object.entries(lighterState.perpsMarketsStats).map(
                      ([key, value]) => [key, value.mark_price],
                    ),
                  ),
                ),
              ),
              calculateLighterCrossMaintenanceMarginReq(
                lighterState.perpsOrderBookMetas,
                pickBy(
                  lighterState.accounts?.[lighterState.accountIndex]
                    ?.positions ?? {},
                  (position) =>
                    position.margin_mode === LighterMarginMode.CROSS,
                ),
                Object.fromEntries(
                  Object.entries(lighterState.perpsMarketsStats).map(
                    ([key, value]) => [key, value.mark_price],
                  ),
                ),
              ),
            )
          : calculateLighterLiquidationPrice(
              position,
              calculateLighterOrderMarginMarkPrices(
                lighterState.accounts[lighterState.accountIndex]
                  ?.activeOrders ?? {},
                lighterState.accounts[lighterState.accountIndex]?.positions ??
                  {},
                Number(tokenInfo.lighterMarketId),
                lighterState.perpsMarketsStats,
              ),
              lighterState.perpsOrderBookMetas,
            );
      positions.push({
        id: `lighterperps-${position.symbol}`,
        symbol: position.symbol,
        imageUrl: '',
        tokenMint: '',
        isLongPosition: position.sign === 1,
        leverage: BigNumber(100)
          .div(BigNumber(position.initial_margin_fraction))
          .dp(0)
          .toNumber(),
        orderMethod: TokenChain.LighterPerps,
        pnlInUsd:
          Number(position.position) *
          (Number(tokenInfo.currentPriceInUSD) -
            Number(position.avg_entry_price)) *
          Number(position.sign),
        liqPricePercent:
          liqPrice !== null
            ? ((Number(liqPrice) - Number(marketPrice)) / Number(marketPrice)) *
              100
            : undefined,
        entryPriceInUSD: position.avg_entry_price,
        onClick: () =>
          router.push(`/perps/${position.symbol}?provider=lighter`),
        payTokenForClose: {
          symbol: position.symbol,
          chain: TokenChain.LighterPerps,
        },
        receiveTokenForClose: {
          baseToken: BaseToken.LighterPerpsUSDC,
        },
        closeParams: {
          symbol: position.symbol,
          chain: TokenChain.LighterPerps,
          type: 'market',
          limitPriceInUSD: position.avg_entry_price,
          percent: '100',
        },
      });
    }
    setPositions(positions);
  }, [
    hyperCoreMarketData,
    hypercorePositionsData,
    hyperevmPositionsData,
    hyperliquidUserData,
    lighterPerpsPositionsData,
    lighterState.accountIndex,
    lighterState.accounts,
    lighterState.perpsMarketsStats,
    lighterState.perpsOrderBookMetas,
    perpsMarketData,
    perpsPositionsData,
    router,
    solanaPositionsData,
  ]);

  return {
    positions,
  };
}
