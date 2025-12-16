import { useEffect, useState } from 'react';
import { useHyperliquidAccountInfo } from '@/hooks/use-hyperliquid-account-info';
import { calculateLiquidationPrice } from '@/components/TradingPage/components/TradePanel/components/PriceInfo/PerpsPriceInfo/liquidationPrice/calcLiquidationPrice';
import {
  LeverageType,
  OrderType,
  TokenChain,
  TokenView,
} from '@/services/OrderService/types';
import { useSettings } from '@/hooks/use-settings';
import { usePerpsActiveAssetData } from '@/hooks/use-perps-active-asset-data';
import { useHyperliquidMarketData } from '@/hooks/use-hyperliquid-market-data';
import { useParsePerpsId } from '@/app/perps/hooks/useParsePerpsId';
import { hyperliquidService } from '@/services/hyperliquid';
import { useUpdateLeverage } from '@/hooks/use-update-leverage';

/**
 * Hook to calculate liquidation price for a given position.
 *
 * TODO: Add orderbook and assetCtxs subscriptions to HyperliquidProvider
 * The HyperliquidProvider already provides activeAssetDataMap, perpsMarketData, etc.
 * but is missing:
 * 1. Orderbook data (l2Book subscription) - needed for clearing price calculation
 * 2. AssetCtxs data (assetCtxs subscription) - needed for mark price, funding, etc.
 *
 * These should be added to HyperliquidProvider similar to how activeAssetDataMap works,
 * rather than each component/hook subscribing independently.
 *
 * Current implementation creates duplicate subscriptions if multiple components
 * use this hook simultaneously.
 */
export function useLiquidationPrice({
  tradingToken,
  size,
  orderType,
  isBuyOrder,
  isReduceOnly,
  isOpenPosition,
  receivePriceInUSD,
}: {
  tradingToken: TokenView;
  size: string;
  orderType: OrderType;
  isBuyOrder: boolean;
  isReduceOnly: boolean;
  isOpenPosition: boolean;
  receivePriceInUSD?: string;
}) {
  const { dex } = useParsePerpsId();
  const [liquidationPrice, setLiquidationPrice] = useState<number | null>(null);
  const [orderbook, setOrderbook] = useState<{
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    bids: any[];
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    asks: any[];
  }>({
    bids: [],
    asks: [],
  });
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [assetCtx, setAssetCtx] = useState<any | null>(null);

  const { hyperliquidUserData } = useHyperliquidAccountInfo();
  const { activeAssetDataMap } = usePerpsActiveAssetData();
  const { perpsMarketData } = useHyperliquidMarketData();
  const { spotSettings } = useSettings();
  const { isUpdatingLeverage, isCommittingLeverage } = useUpdateLeverage();

  const currentPreset =
    spotSettings?.[spotSettings.currentPreset]?.fields?.[
      isOpenPosition ? 'Buy' : 'Sell'
    ];
  const slippagePercent = Number(currentPreset.perpsSlippage);
  const leverageInfo = activeAssetDataMap?.[tradingToken.symbol]?.leverage;

  // Subscribe to orderbook
  useEffect(() => {
    let cancelled = false;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    let sub: any = null;
    if (tradingToken.chain !== TokenChain.HyperPerps || !tradingToken.symbol) {
      return;
    }
    hyperliquidService.subscriptionClient
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      .l2Book({ coin: tradingToken.symbol }, (orderBook: any) => {
        setOrderbook({
          bids: orderBook.levels[0],
          asks: orderBook.levels[1],
        });
      })
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      .then((_sub: any) => {
        if (cancelled) {
          _sub.unsubscribe();
        } else {
          sub = _sub;
        }
      });
    return () => {
      cancelled = true;
      sub?.unsubscribe();
    };
  }, [tradingToken.chain, tradingToken.symbol]);

  // Subscribe to asset context
  useEffect(() => {
    let cancelled = false;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    let sub: any = null;
    if (tradingToken.chain !== TokenChain.HyperPerps || !tradingToken.symbol) {
      return;
    }
    hyperliquidService.subscriptionClient
      .assetCtxs(
        { dex: dex === 'hyperliquid' ? undefined : dex },
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        (assetCtxs: any) => {
          setAssetCtx(assetCtxs.ctxs[tradingToken.hyperliquidMetaIndex]);
        },
      )
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      .then((_sub: any) => {
        if (cancelled) {
          _sub.unsubscribe();
        } else {
          sub = _sub;
        }
      });
    return () => {
      cancelled = true;
      sub?.unsubscribe();
    };
  }, [
    dex,
    tradingToken.chain,
    tradingToken.hyperliquidMetaIndex,
    tradingToken.symbol,
  ]);

  // Calculate liquidation price
  useEffect(() => {
    if (
      !hyperliquidUserData ||
      !leverageInfo ||
      isUpdatingLeverage ||
      isCommittingLeverage
    ) {
      setLiquidationPrice(null);
      return;
    }

    const result = calculateLiquidationPrice({
      token: tradingToken,
      clearinghouseState: hyperliquidUserData.clearinghouseState,
      assetCtx,
      marginTableId: tradingToken.hyperliquidMarginTableId,
      marginTables:
        perpsMarketData.find(
          (item) => item.coinIndex === tradingToken.hyperliquidCoinIndex,
        )?.marginTables ?? [],
      leverage:
        leverageInfo.type === 'cross'
          ? {
              type: LeverageType.CROSS,
              value: leverageInfo.value,
              rawUsd: undefined,
            }
          : {
              type: LeverageType.ISOLATED,
              value: leverageInfo.value,
              rawUsd: Number(leverageInfo.rawUsd),
            },
      size,
      userLimitPx:
        orderType === OrderType.LIMIT && receivePriceInUSD
          ? Number(receivePriceInUSD)
          : null,
      isBuyOrder,
      book: orderbook,
      isReduceOnly,
      slippagePercent,
    });

    setLiquidationPrice(result?.estimatedLiquidationPx ?? null);
  }, [
    assetCtx,
    hyperliquidUserData,
    isBuyOrder,
    isCommittingLeverage,
    isUpdatingLeverage,
    leverageInfo,
    orderType,
    orderbook,
    perpsMarketData,
    size,
    receivePriceInUSD,
    isReduceOnly,
    slippagePercent,
    tradingToken,
  ]);

  return liquidationPrice;
}

