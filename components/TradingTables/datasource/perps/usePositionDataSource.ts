import { useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { isEqual, pickBy } from 'lodash-es';
import { TokenChain } from '@/services/OrderService/types';
import { useHyperliquidMarketData } from '@/hooks/use-hyperliquid-market-data';
import { getHyperliquidCoinInfo } from '@/services/OrderService/utils/getHyperliquidCoinInfo';
import {
  HyperliquidUserData,
  useHyperliquidUserData,
} from '@/hooks/use-hyperliquid-user-data';
import { FrontendOpenOrdersResponse } from '@nktkas/hyperliquid';
import { LighterMarginMode, useLighter } from '@/services/lighter';
import { PositionItem } from '../../tables/perps/usePositionTable';
import { getLighterCoinInfo } from '@/services/OrderService/utils/getLighterCoinInfo';
import { BigNumber } from 'bignumber.js';
import {
  calculateLighterCrossMaintenanceMarginReq,
  calculateLighterCrossUnrealizedPnl,
  calculateLighterInitialMarginReq,
  calculateLighterIsolatedCollateral,
  calculateLighterOrderMarginMarkPrices,
  calculateLighterTotalAccountValue,
} from '@/services/OrderService/utils/calculateLighterAvailableToTrade';
import { USD_DECIMALS } from '@/constants';
import { calculateLighterLiquidationPrice } from '@/lib/calcLighterLiqPrice';
import { useActiveWallet } from '@/context/wallet';

export function usePerpsPositionDataSource({
  walletAddress,
}: {
  walletAddress: string | undefined;
}) {
  const { wallet } = useActiveWallet();
  const router = useRouter();
  const lighterState = useLighter();
  const [perpsPositionsData, setPerpsPositionsData] = useState<
    HyperliquidUserData['perpsPositions']
  >([]);
  const [perpsOpenOrdersData, setPerpsOpenOrdersData] =
    useState<FrontendOpenOrdersResponse>([]);
  const { hyperliquidUserData } = useHyperliquidUserData(walletAddress);
  const { perpsMarketData, hyperCoreMarketData } = useHyperliquidMarketData();

  // The Hyperliquidity Provider (HLP) vault currently requires the use of webdata2 data.
  const assetPositions = useMemo(() => {
    if (
      !hyperliquidUserData?.clearinghouseState?.assetPositions ||
      hyperliquidUserData?.clearinghouseState?.assetPositions.length === 0
    ) {
      if (
        hyperliquidUserData?.webdata2?.clearinghouseState?.assetPositions
          .length > 0
      ) {
        return hyperliquidUserData?.webdata2?.clearinghouseState.assetPositions;
      }
    }
    return hyperliquidUserData?.clearinghouseState?.assetPositions;
  }, [hyperliquidUserData]);

  const openOrders = useMemo(() => {
    if (
      !hyperliquidUserData?.openOrders ||
      hyperliquidUserData.openOrders.length === 0
    ) {
      if (
        hyperliquidUserData?.webdata2?.openOrders &&
        hyperliquidUserData?.webdata2?.openOrders.length > 0
      ) {
        return hyperliquidUserData?.webdata2.openOrders;
      }
    }
    return hyperliquidUserData?.openOrders;
  }, [
    hyperliquidUserData?.openOrders,
    hyperliquidUserData?.webdata2?.openOrders,
  ]);

  useEffect(() => {
    setPerpsPositionsData((prev) => {
      if (isEqual(prev, assetPositions)) {
        return prev;
      }
      return assetPositions ?? [];
    });
    setPerpsOpenOrdersData((prev) => {
      const perpsOpenOrders = openOrders?.filter(
        (i: FrontendOpenOrdersResponse[number]) => {
          const tokenInfo = getHyperliquidCoinInfo({
            symbol: i.coin,
            chain: TokenChain.HyperPerps,
            perpsPositions: assetPositions,
            perpsMarketDataList: perpsMarketData,
            hyperCoreMarketData,
            activeAssetData: undefined,
          });
          return !!tokenInfo;
        },
      );
      if (isEqual(prev, perpsOpenOrders)) {
        return prev;
      }
      return perpsOpenOrders ?? [];
    });
  }, [assetPositions, perpsMarketData, hyperCoreMarketData, openOrders]);

  return useMemo(() => {
    const positionData: PositionItem[] = [];
    for (const position of perpsPositionsData) {
      const tokenInfo = getHyperliquidCoinInfo({
        symbol: position.position.coin,
        chain: TokenChain.HyperPerps,
        perpsPositions: hyperliquidUserData?.perpsPositions ?? [],
        perpsMarketDataList: perpsMarketData,
        hyperCoreMarketData,
        activeAssetData: undefined,
      });
      if (!tokenInfo) {
        continue;
      }
      positionData.push({
        id: position.position.coin,
        symbol: position.position.coin,
        displayName: position.position.coin,
        leverage: position.position.leverage.value,
        isLong: Number(position.position.szi) > 0,
        chain: TokenChain.HyperPerps,
        onClick: () => {
          router.push(`/perps/${position.position.coin}`);
        },
        amountInNative: Math.abs(Number(position.position.szi)),
        amountInUsd: Number(position.position.positionValue),
        entryPriceInUSD: Number(position.position.entryPx),
        markPriceInUSD: Number(
          perpsMarketData.find(
            (market) => market.name === position.position.coin,
          )?.markPx ?? 0,
        ),
        sizeDecimals: tokenInfo.sizeDecimals,
        pnlInUSD: Number(position.position.unrealizedPnl),
        pnlPercentage:
          (Number(position.position.unrealizedPnl) /
            Number(position.position.marginUsed)) *
          100,
        liquidationPriceInUSD: position.position.liquidationPx,
        marginUsedInUSD: position.position.marginUsed,
        marginType:
          position.position.leverage.type.charAt(0).toUpperCase() +
          position.position.leverage.type.slice(1),
        funding: {
          allTime: Number(position.position.cumFunding.allTime),
          sinceChange: Number(position.position.cumFunding.sinceChange),
          sinceOpen: Number(position.position.cumFunding.sinceOpen),
        },
        tpTriggerPriceInUSD: perpsOpenOrdersData.find(
          (i) =>
            i.coin === position.position.coin &&
            i.orderType.includes('Take Profit'),
        )?.triggerPx,
        slTriggerPriceInUSD: perpsOpenOrdersData.find(
          (i) =>
            i.coin === position.position.coin &&
            i.orderType.includes('Stop Loss'),
        )?.triggerPx,
      });
    }
    if (walletAddress === wallet?.ethereumAddress) {
      for (const position of Object.values(
        lighterState.accounts[lighterState.accountIndex]?.positions ?? {},
      )) {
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
        const marginUsedInUSD =
          position.margin_mode === LighterMarginMode.ISOLATED
            ? position.allocated_margin
            : calculateLighterInitialMarginReq(
                Number(position.position),
                Number(position.avg_entry_price),
                Number(position.initial_margin_fraction) * 100,
              );
        const pnlInUSD =
          Number(position.position) *
          (Number(tokenInfo.currentPriceInUSD) -
            Number(position.avg_entry_price)) *
          Number(position.sign);
        positionData.push({
          id: tokenInfo.symbol,
          symbol: tokenInfo.symbol,
          displayName: tokenInfo.symbol,
          leverage: BigNumber(100)
            .div(BigNumber(position.initial_margin_fraction))
            .dp(0)
            .toNumber(),
          isLong: position.sign === 1,
          chain: TokenChain.LighterPerps,
          onClick: () => {
            router.push(`/perps/${tokenInfo.symbol}?provider=lighter`);
          },
          amountInNative: Math.abs(Number(position.position)),
          amountInUsd: Number(position.position_value),
          entryPriceInUSD: Number(position.avg_entry_price),
          markPriceInUSD: Number(tokenInfo.currentPriceInUSD),
          sizeDecimals: tokenInfo.sizeDecimals,
          pnlInUSD,
          pnlPercentage: (pnlInUSD / Number(marginUsedInUSD)) * 100,
          liquidationPriceInUSD:
            position.margin_mode === LighterMarginMode.CROSS
              ? calculateLighterLiquidationPrice(
                  position,
                  calculateLighterOrderMarginMarkPrices(
                    lighterState.accounts[lighterState.accountIndex]
                      ?.activeOrders ?? {},
                    lighterState.accounts[lighterState.accountIndex]
                      ?.positions ?? {},
                    Number(tokenInfo.lighterMarketId),
                    lighterState.perpsMarketsStats,
                  ),
                  lighterState.perpsOrderBookMetas,
                  calculateLighterTotalAccountValue(
                    lighterState.accounts[lighterState.accountIndex]
                      ?.portfolioStats?.collateral ?? null,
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
                    lighterState.accounts[lighterState.accountIndex]
                      ?.positions ?? {},
                    Number(tokenInfo.lighterMarketId),
                    lighterState.perpsMarketsStats,
                  ),
                  lighterState.perpsOrderBookMetas,
                ),
          marginUsedInUSD: BigNumber(marginUsedInUSD)
            .dp(USD_DECIMALS)
            .toString(),
          marginType:
            position.margin_mode === LighterMarginMode.ISOLATED
              ? 'Isolated'
              : 'Cross',
          funding: {
            allTime: undefined,
            sinceChange: position.total_funding_paid_out ?? 0,
            sinceOpen: undefined,
          },
          tpTriggerPriceInUSD: perpsOpenOrdersData.find(
            (i) =>
              i.coin === tokenInfo.symbol &&
              i.orderType.includes('Take Profit'),
          )?.triggerPx,
          slTriggerPriceInUSD: perpsOpenOrdersData.find(
            (i) =>
              i.coin === tokenInfo.symbol && i.orderType.includes('Stop Loss'),
          )?.triggerPx,
        });
      }
    }
    return positionData;
  }, [
    hyperliquidUserData?.perpsPositions,
    lighterState.accountIndex,
    lighterState.accounts,
    lighterState.perpsMarketsStats,
    lighterState.perpsOrderBookMetas,
    perpsMarketData,
    perpsOpenOrdersData,
    perpsPositionsData,
    router,
    wallet?.ethereumAddress,
    walletAddress,
    hyperCoreMarketData,
  ]);
}
