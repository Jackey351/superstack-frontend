import { TradeAction, TokenView, TradeSide, TokenChain } from '../../types';
import BigNumber from 'bignumber.js';
import { hyperliquidService } from '@/services/hyperliquid';
import { OrderParameters } from '@nktkas/hyperliquid';
import { calcPerpsScaleTradeOrders } from '@/services/OrderService/utils/calcScaleTradeOrders';
import { IntlFunc } from '@/types';
import {
  HYPERLIQUID_NO_FEE_USER_ID_LIST,
  PERPS_MIN_ORDER_SIZE_IN_USD,
} from '@/constants';
import { orderSchema } from '../../formSchema';
import z from 'zod';
import { processHyperliquidError } from '@/lib/processHyperliquidError';
import { Hex } from 'viem';
import { PlaceOrderError } from './processOrder';

export async function makeHyperScaleOrder({
  payToken,
  receiveToken,
  values,
  tradeAction,
  mainAddressForSigner,
  isUnifiedMode,
  vaultAddress,
  t,
  fee,
  userId,
}: {
  payToken: TokenView;
  receiveToken: TokenView;
  values: z.infer<typeof orderSchema>;
  tradeAction: TradeAction;
  mainAddressForSigner: string;
  isUnifiedMode: boolean;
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
    const payAmountInUSD = BigNumber(values.core.pay.amountInNative);
    const isPerps = receiveToken.chain === TokenChain.HyperPerps;

    if (
      (isPerps &&
        Number(values.core.pay.marginInUSD) > Number(payToken.balanceInUSD)) ||
      (!isPerps &&
        Number(values.core.pay.amountInUSD) > Number(payToken.balanceInUSD))
    ) {
      throw new Error('Insufficient balance');
    }
    // Calculate weighted average price, considering size skew
    const totalOrders = BigNumber(values.hyperliquid.scale.totalOrders);
    const sizeSkew = BigNumber(values.hyperliquid.scale.sizeSkew);
    const startPrice = BigNumber(values.hyperliquid.scale.startInUSD);
    const endPrice = BigNumber(values.hyperliquid.scale.endInUSD);

    const { orders: orderParams, orderValue } = calcPerpsScaleTradeOrders({
      totalOrders,
      sizeSkew,
      startInUSD: startPrice,
      endInUSD: endPrice,
      leverage: BigNumber(receiveToken.leverage),
      payAmountInUSD,
      sizeDecimals: receiveToken.sizeDecimals,
      isPerps,
    });

    if (
      Number.isNaN(receiveToken.hyperliquidCoinIndex) ||
      receiveToken.hyperliquidCoinIndex < 0
    ) {
      throw new Error('Cannot find coin index');
    }
    if (totalOrders.isLessThanOrEqualTo(0)) {
      throw new Error('Total orders must be greater than 0');
    }
    if (sizeSkew.isLessThanOrEqualTo(0)) {
      throw new Error('Size skew must be greater than 0');
    }

    if (isDryRun || isDev) {
      console.log('values: ', { ...values });
    }

    // Directly generate orders and track total value
    const orders: OrderParameters['orders'] = [];

    for (let i = 0; i < orderParams.length; i++) {
      const { price, size } = orderParams[i];

      if (
        Number(receiveToken.currentPriceInUSD) * Number(size) <
        PERPS_MIN_ORDER_SIZE_IN_USD
      ) {
        throw new Error(
          t('Perps_order_size_error', {
            currentPrice: receiveToken.currentPriceInUSD,
            size,
            symbol: receiveToken.symbol,
            total: Number(receiveToken.currentPriceInUSD) * Number(size),
            minSize: receiveToken.minimumOrderSizeInNative,
          }),
        );
      }

      orders.push({
        a: receiveToken.hyperliquidCoinIndex,
        b: isLongOrder,
        p: price,
        r: values.hyperliquid.reduceOnly,
        s: size,
        t: {
          limit: {
            tif: values.hyperliquid.tif,
          },
        },
      });
    }

    if (isDryRun || isDev) {
      console.log('Total formatted value:', orderValue.toString());
      console.log('Original payAmountInUSD:', payAmountInUSD.toString());
      console.log('Difference:', payAmountInUSD.minus(orderValue).toString());
    }

    const placeOrderParams: OrderParameters = {
      orders,
      grouping: 'na',
    };
    if (
      process.env.NEXT_PUBLIC_HYPERLIQUID_BUILDER_ADDRESS &&
      !vaultAddress &&
      !HYPERLIQUID_NO_FEE_USER_ID_LIST.includes(userId)
    ) {
      placeOrderParams.builder = {
        b: process.env.NEXT_PUBLIC_HYPERLIQUID_BUILDER_ADDRESS as `0x${string}`,
        f: fee.taker,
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
    //       symbol: receiveToken.symbol,
    //       tokenImage: receiveToken.imageUrl,
    //       leverage: Number(receiveToken.leverage),
    //       leverageType: receiveToken.leverageType,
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
      errorMessage.includes('Order could not match against any resting orders')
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
