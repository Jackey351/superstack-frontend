import React, { useEffect, useState } from 'react';
import { Row } from '@/components/TradingPage/components/DetailsInfo/components/Row';
import { useTranslations } from 'next-intl';
import { useOrderService } from '@/services/OrderService/OrderServiceProvider';
import { cn } from '@/lib/utils';
import { useHyperliquidAccountInfo } from '@/hooks/use-hyperliquid-account-info';
import { calculateLiquidationPrice } from './liquidationPrice/calcLiquidationPrice';
import {
  LeverageType,
  OrderType,
  TokenChain,
} from '@/services/OrderService/types';
import { useSettings } from '@/hooks/use-settings';
import { usePerpsActiveAssetData } from '@/hooks/use-perps-active-asset-data';
import { formatPerpsPrice } from '@/lib/perpsPriceFormatter';
import BigNumber from 'bignumber.js';
import {
  TVHideLineEvent,
  TVLineKind,
  TVShowLineEvent,
} from '@/components/TradingView/TVChart/utils/events';
import { useUpdateLeverage } from '@/hooks/use-update-leverage';
import { Loader2 } from 'lucide-react';
import {
  L2BookWsEvent,
  WebSocketSubscription,
  SubscriptionClient,
  WebSocketTransport,
  AssetCtxsWsEvent,
} from '@nktkas/hyperliquid';
import numbro from 'numbro';
import { isHyperliquidTestnet } from '@/constants';
import { useParsePerpsId } from '@/app/perps/hooks/useParsePerpsId';
import { useHyperliquidMarketData } from '@/hooks/use-hyperliquid-market-data';
import { useReduceOnlyCap } from '../../ReduceOnly/useReduceOnlyCap';

const subscriptionClient = new SubscriptionClient({
  transport: new WebSocketTransport({
    url: isHyperliquidTestnet()
      ? 'wss://api.hyperliquid-testnet.xyz/ws'
      : 'wss://api.hyperliquid.xyz/ws',
  }),
});

const LiquidationPrice = () => {
  const { dex } = useParsePerpsId();
  const [liquidationPrice, setLiquidationPrice] = useState<number | null>(null);
  const [orderbook, setOrderbook] = useState<{
    bids: L2BookWsEvent['levels'][number];
    asks: L2BookWsEvent['levels'][number];
  }>({
    bids: [],
    asks: [],
  });
  const [assetCtx, setAssetCtx] = useState<
    AssetCtxsWsEvent['ctxs'][number] | null
  >(null);
  const { form, isOpenPosition, tradingToken, orderType, isLongOrder } =
    useOrderService();
  const { spotSettings } = useSettings();
  const currentPreset =
    spotSettings?.[spotSettings.currentPreset]?.fields?.[
      isOpenPosition ? 'Buy' : 'Sell'
    ];
  const slippagePercent = Number(currentPreset.perpsSlippage);
  const { hyperliquidUserData } = useHyperliquidAccountInfo();
  const { activeAssetDataMap } = usePerpsActiveAssetData();
  const { isUpdatingLeverage, isCommittingLeverage } = useUpdateLeverage();
  const { perpsMarketData } = useHyperliquidMarketData();
  const t = useTranslations();
  const receiveAmountInNative = form.watch('core.receive.amountInNative');
  const reduceOnly = form.watch('hyperliquid.reduceOnly');
  const receivePriceInUSD = form.watch('core.receive.priceInUSD');
  const { hasOppositePosition } = useReduceOnlyCap(reduceOnly);

  const leverageInfo = activeAssetDataMap?.[tradingToken.symbol]?.leverage;

  useEffect(() => {
    let cancelled = false;
    let sub: WebSocketSubscription | null = null;
    if (tradingToken.chain !== TokenChain.HyperPerps || !tradingToken.symbol) {
      return;
    }
    subscriptionClient
      .l2Book({ coin: tradingToken.symbol }, (orderBook) => {
        setOrderbook({
          bids: orderBook.levels[0],
          asks: orderBook.levels[1],
        });
      })
      .then((_sub) => {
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
  useEffect(() => {
    let cancelled = false;
    let sub: WebSocketSubscription | null = null;
    if (tradingToken.chain !== TokenChain.HyperPerps || !tradingToken.symbol) {
      return;
    }
    subscriptionClient
      .assetCtxs(
        { dex: dex === 'hyperliquid' ? undefined : dex },
        (assetCtxs) => {
          setAssetCtx(assetCtxs.ctxs[tradingToken.hyperliquidMetaIndex]);
        },
      )
      .then((_sub) => {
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
      size: receiveAmountInNative,
      userLimitPx:
        orderType === OrderType.LIMIT ? Number(receivePriceInUSD) : null,
      isBuyOrder: isLongOrder,
      book: orderbook,
      isReduceOnly: reduceOnly,
      slippagePercent,
    });

    setLiquidationPrice(result?.estimatedLiquidationPx ?? null);
  }, [
    assetCtx,
    hyperliquidUserData,
    isCommittingLeverage,
    isLongOrder,
    isUpdatingLeverage,
    leverageInfo,
    orderType,
    orderbook,
    perpsMarketData,
    receiveAmountInNative,
    receivePriceInUSD,
    reduceOnly,
    slippagePercent,
    tradingToken,
  ]);
  useEffect(() => {
    if (liquidationPrice && !isUpdatingLeverage && !isCommittingLeverage) {
      const event = new TVShowLineEvent({
        priceUSD: liquidationPrice,
        priceNative: undefined,
        mcapUSD: undefined,
        mcapNative: undefined,
        draggable: false,
        kind: TVLineKind.LiquidationPrice,
        text: tradingToken.hasPosition
          ? t('New Liquidation Price')
          : t('Liquidation Price'),
        orderId: undefined,
      });
      dispatchEvent(
        new CustomEvent(TVShowLineEvent.type, {
          detail: event,
        }),
      );
    } else {
      dispatchEvent(
        new CustomEvent(TVHideLineEvent.type, {
          detail: new TVHideLineEvent({
            kind: TVLineKind.LiquidationPrice,
            orderId: undefined,
          }),
        }),
      );
    }
  }, [
    liquidationPrice,
    t,
    isUpdatingLeverage,
    isCommittingLeverage,
    tradingToken,
  ]);

  return (
    <Row
      label={t('Liquidation Price')}
      labelClassName="text-xs"
      valueClassName={cn('text-[11px]', {
        'text-slate-500':
          liquidationPrice === null || Number.isNaN(liquidationPrice),
      })}
      value={
        isCommittingLeverage ? (
          <Loader2 className="text-brand-primary size-3 animate-spin" />
        ) : reduceOnly && !hasOppositePosition ? (
          '—'
        ) : liquidationPrice !== null && !Number.isNaN(liquidationPrice) ? (
          `$${numbro(
            formatPerpsPrice(
              BigNumber(liquidationPrice),
              tradingToken.sizeDecimals,
              true,
            ),
          ).format({
            thousandSeparated: true,
            mantissa: 2,
          })}`
        ) : (
          '—'
        )
      }
    />
  );
};

export default LiquidationPrice;
