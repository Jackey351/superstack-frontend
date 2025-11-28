import { formatPerpsPrice } from '@/lib/perpsPriceFormatter';
import { OrderType, TradeAction, TokenView, TradeIntent } from '../../types';
import BigNumber from 'bignumber.js';
import { hyperliquidService } from '@/services/hyperliquid';
import { OrderParameters } from '@nktkas/hyperliquid';
import {
  HYPERLIQUID_NO_FEE_USER_ID_LIST,
  PERPS_MIN_ORDER_SIZE_IN_USD,
} from '@/constants';
import { IntlFunc } from '@/types';
import { orderSchema } from '../../formSchema';
import z from 'zod';
import { processHyperliquidError } from '@/lib/processHyperliquidError';

export async function makeHyperCoreOrder({
  orderType,
  payToken,
  receiveToken,
  values,
  tradeAction,
  slippagePercent,
  vaultAddress,
  // walletAddress,
  t,
  fee,
  userId,
}: {
  orderType: OrderType;
  payToken: TokenView;
  receiveToken: TokenView;
  values: z.infer<typeof orderSchema>;
  tradeAction: TradeAction;
  slippagePercent: number;
  walletAddress: string;
  vaultAddress: `0x${string}` | undefined;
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
    const isOpenPosition = tradeAction.intent === TradeIntent.Open;
    const token = isOpenPosition ? receiveToken : payToken;

    if (
      Number.isNaN(token.hyperliquidCoinIndex) ||
      token.hyperliquidCoinIndex < 0
    ) {
      throw new Error('Cannot find coin index');
    }

    if (
      BigNumber(values.core.pay.amountInPercentageOfBalance).isGreaterThan(100)
    ) {
      throw new Error('Insufficient balance');
    }

    if (isDryRun || isDev) {
      console.log('payToken: ', payToken);
      console.log('receiveToken: ', receiveToken);
      console.log('tradeAction: ', tradeAction);
      console.log('values: ', values);
    }

    let price: string;
    if (orderType === OrderType.MARKET) {
      price = formatPerpsPrice(
        isOpenPosition
          ? new BigNumber(token.currentPriceInUSD).times(
              1 + slippagePercent / 100,
            )
          : new BigNumber(token.currentPriceInUSD).times(
              1 - slippagePercent / 100,
            ),
        token.sizeDecimals,
        false,
      );
    } else {
      price = isOpenPosition
        ? values.core.receive.priceInUSD
        : values.core.pay.priceInUSD;
    }

    const size = isOpenPosition
      ? values.core.receive.amountInNative
      : values.core.pay.amountInNative;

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
          minSize: token.minOrderSizeInNativeForHyperliquid,
        }),
      );
    }

    const placeOrderParams: OrderParameters = {
      orders: [
        {
          a: token.hyperliquidCoinIndex,
          b: isOpenPosition,
          p: price,
          s: size,
          r: false,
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
      grouping: 'na',
    };
    if (
      process.env.NEXT_PUBLIC_HYPERLIQUID_BUILDDER_ADDRESS &&
      !HYPERLIQUID_NO_FEE_USER_ID_LIST.includes(userId)
    ) {
      placeOrderParams.builder = {
        b: process.env
          .NEXT_PUBLIC_HYPERLIQUID_BUILDDER_ADDRESS as `0x${string}`,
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
    });
    if (isDryRun || isDev) {
      console.log('[PlaceOrder Res] ', res);
    }
    processHyperliquidError(res);

    // recordActivity({
    //   wallet_address: walletAddress,
    //   activities: {
    //     hypercoreOrder: {
    //       order: placeOrderParams,
    //       orderResponse: res.response.data.statuses,
    //       symbol: token.symbol,
    //       tokenImage: token.imageUrl,
    //       universeName: token.universeName,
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
    throw new Error(errorMessage);
  }
}
