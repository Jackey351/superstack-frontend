import { formatPerpsPrice, formatPerpsSize } from '@/lib/perpsPriceFormatter';
import {
  OrderType,
  TradeIntent,
  TradeSide,
  TokenView,
  TradeAction,
} from '../../types';
import BigNumber from 'bignumber.js';
import { hyperliquidService } from '@/services/hyperliquid';
import { OrderParameters } from '@nktkas/hyperliquid';
import { IntlFunc } from '@/types';
import {
  HYPERLIQUID_NO_FEE_USER_ID_LIST,
  PERPS_MIN_ORDER_SIZE_IN_USD,
} from '@/constants';
import z from 'zod';
import { orderSchema } from '../../formSchema';
import { processHyperliquidError } from '@/lib/processHyperliquidError';
import { Hex } from 'viem';
import { PlaceOrderError } from './processOrder';

export async function makeHyperPerpsOrder({
  orderType,
  payToken,
  receiveToken,
  values,
  tradeAction,
  slippagePercent,
  mainAddressForSigner,
  isUnifiedMode,
  vaultAddress,
  t,
  fee,
  userId,
}: {
  orderType: OrderType;
  payToken: TokenView;
  receiveToken: TokenView;
  values: z.infer<typeof orderSchema>;
  tradeAction: TradeAction;
  mainAddressForSigner: string;
  isUnifiedMode: boolean;
  slippagePercent: number;
  vaultAddress: Hex | undefined;
  t: IntlFunc;
  fee: {
    maker: number;
    taker: number;
  };
  userId: string;
}) {
  try {
    const searchParams = new URLSearchParams(window.location.search);
    const isDryRun = !!searchParams.get('dryRun');
    const isDev = process.env.NODE_ENV === 'development';
    const isLongOrder = tradeAction.side === TradeSide.Long;
    const isOpenPosition = tradeAction.intent === TradeIntent.Open;
    const token = isOpenPosition ? receiveToken : payToken;

    if (
      Number.isNaN(token.hyperliquidCoinIndex) ||
      token.hyperliquidCoinIndex < 0
    ) {
      throw new Error('Cannot find coin index');
    }
    // if (
    //   Number(values.core.pay.marginInNative) > Number(payToken.balanceInNative)
    // ) {
    //   throw new Error('Insufficient balance');
    // }

    if (isDryRun || isDev) {
      console.log('payToken: ', payToken);
      console.log('receiveToken: ', receiveToken);
      console.log('tradeAction: ', tradeAction);
      console.log('values: ', values);
    }

    let price: string;
    if (orderType === OrderType.MARKET) {
      price = formatPerpsPrice(
        new BigNumber(token.currentPriceInUSD).times(
          1 + (isLongOrder ? +slippagePercent / 100 : -slippagePercent / 100),
        ),
        token.sizeDecimals,
        true,
      );
    } else {
      price = isOpenPosition
        ? values.core.receive.priceInUSD
        : values.core.pay.priceInUSD;
    }

    let size = isOpenPosition
      ? values.core.receive.amountInNative
      : values.core.pay.amountInNative;

    if (
      isOpenPosition &&
      (orderType === OrderType.MARKET || orderType === OrderType.LIMIT) &&
      BigNumber(size).times(price).isGreaterThan(payToken.balanceInUSD)
    ) {
      size = formatPerpsSize(
        BigNumber(payToken.balanceInUSD)
          .times(receiveToken.leverage)
          .div(price),
        token.sizeDecimals,
      );
    }

    if (Number(size) < Number(token.minimumOrderSizeInNative)) {
      throw new Error(
        t('minimum_order_size_error', {
          size: token.minimumOrderSizeInNative,
          symbol: token.symbol,
        }),
      );
    }
    if (
      Number(token.currentPriceInUSD) * Number(size) <
      PERPS_MIN_ORDER_SIZE_IN_USD
    ) {
      throw new Error(
        t('Perps_order_size_error', {
          currentPrice: token.currentPriceInUSD,
          size,
          symbol: token.symbol,
          total: Number(token.currentPriceInUSD) * Number(size),
          minSize: token.minimumOrderSizeInNative,
        }),
      );
    }

    const stopLossTriggerPriceInUSD = BigNumber(
      values.tpsl.sl.triggerPriceInUSD ?? '',
    );
    const takeProfitTriggerPriceInUSD = BigNumber(
      values.tpsl.tp.triggerPriceInUSD ?? '',
    );
    const hasTp =
      !takeProfitTriggerPriceInUSD.isNaN() &&
      takeProfitTriggerPriceInUSD.gt(0) &&
      values.enableTPSL;
    const hasSl =
      !stopLossTriggerPriceInUSD.isNaN() &&
      stopLossTriggerPriceInUSD.gt(0) &&
      values.enableTPSL;

    const placeOrderParams: OrderParameters = {
      orders: [
        {
          a: token.hyperliquidCoinIndex,
          b: isLongOrder,
          p: price,
          s: size,
          r: values.hyperliquid.reduceOnly,
          t: {
            limit: {
              tif:
                orderType === OrderType.LIMIT
                  ? values.hyperliquid.tif
                  : 'FrontendMarket',
            },
          },
        },
      ],
      grouping: hasTp || hasSl ? 'normalTpsl' : 'na',
    };

    if (hasTp) {
      placeOrderParams.orders.push({
        a: token.hyperliquidCoinIndex,
        b: !isLongOrder,
        p: formatPerpsPrice(
          takeProfitTriggerPriceInUSD.times(
            isLongOrder ? 1 - slippagePercent / 100 : 1 + slippagePercent / 100,
          ),
          token.sizeDecimals,
          true,
        ),
        s: size,
        r: true,
        t: {
          trigger: {
            isMarket: true,
            tpsl: 'tp',
            triggerPx: takeProfitTriggerPriceInUSD.toString(),
          },
        },
      });
    }
    if (hasSl) {
      placeOrderParams.orders.push({
        a: token.hyperliquidCoinIndex,
        b: !isLongOrder,
        p: formatPerpsPrice(
          stopLossTriggerPriceInUSD.times(
            isLongOrder ? 1 - slippagePercent / 100 : 1 + slippagePercent / 100,
          ),
          token.sizeDecimals,
          true,
        ),
        s: size,
        r: true,
        t: {
          trigger: {
            isMarket: true,
            tpsl: 'sl',
            triggerPx: stopLossTriggerPriceInUSD.toString(),
          },
        },
      });
    }
    if (
      process.env.NEXT_PUBLIC_HYPERLIQUID_BUILDER_ADDRESS &&
      !vaultAddress &&
      !HYPERLIQUID_NO_FEE_USER_ID_LIST.includes(userId)
    ) {
      placeOrderParams.builder = {
        b: process.env.NEXT_PUBLIC_HYPERLIQUID_BUILDER_ADDRESS as `0x${string}`,
        f: orderType === OrderType.LIMIT ? fee.maker : fee.taker,
      };
    }

    if (isDryRun || isDev) {
      console.log('[Place Order Params] ', placeOrderParams);
      if (isDryRun) {
        return '';
      }
    }

    const res = await hyperliquidService.orders.placeOrder(placeOrderParams, {
      vaultAddress,
      mainAddressForSigner,
      isUnifiedMode,
    });
    if (isDryRun || isDev) {
      console.log('[PlaceOrder Res] ', res);
    }
    processHyperliquidError(res);

    // recordActivity({
    //   wallet_address: walletAddress,
    //   activities: {
    //     perpsOrder: {
    //       order: placeOrderParams,
    //       orderResponse: res.response.data.statuses,
    //       symbol: token.symbol,
    //       tokenImage: token.imageUrl,
    //       leverage: Number(token.leverage),
    //       leverageType: token.leverageType,
    //     },
    //   },
    // });
    return '';
  } catch (error) {
    let errorMessage = '';
    if (error instanceof Error) {
      errorMessage = error.message;
    } else {
      errorMessage = String(error);
    }
    if (
      errorMessage.includes(
        'Order could not immediately match against any resting orders',
      )
    ) {
      errorMessage = t('hl_market_order_failed_to_match_any_resting_orders');
    }
    errorMessage =
      errorMessage.length > 300
        ? errorMessage.slice(0, 300) + '...'
        : errorMessage;
    console.error(errorMessage);
    throw new PlaceOrderError(errorMessage);
  }
}
