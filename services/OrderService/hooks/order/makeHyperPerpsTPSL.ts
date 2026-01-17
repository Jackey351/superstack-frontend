import { formatPerpsPrice } from '@/lib/perpsPriceFormatter';
import { OrderType, TokenView, TradeAction, TradeSide } from '../../types';
import BigNumber from 'bignumber.js';
import { hyperliquidService } from '@/services/hyperliquid';
import { OrderParameters } from '@nktkas/hyperliquid';
import { orderSchema } from '../../formSchema';
import z from 'zod';
import { processHyperliquidError } from '@/lib/processHyperliquidError';
import { Hex } from 'viem';
import { HYPERLIQUID_NO_FEE_USER_ID_LIST } from '@/constants';
import { PlaceOrderError } from './processOrder';

export async function makeHyperPerpsTPSLOrder({
  orderType,
  token,
  values,
  tradeAction,
  slippagePercent,
  mainAddressForSigner,
  isUnifiedMode,
  vaultAddress,
  fee,
  userId,
}: {
  orderType: OrderType;
  token: TokenView;
  values: z.infer<typeof orderSchema>;
  tradeAction: TradeAction;
  slippagePercent: number;
  mainAddressForSigner: string;
  isUnifiedMode: boolean;
  vaultAddress: Hex | undefined;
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

    if (
      Number.isNaN(token.hyperliquidCoinIndex) ||
      token.hyperliquidCoinIndex < 0
    ) {
      throw new Error('Cannot find coin index');
    }

    if (isDryRun || isDev) {
      console.log('values: ', values);
    }

    const triggerPrice =
      orderType === OrderType.TAKE_PROFIT_MARKET ||
      orderType === OrderType.TAKE_PROFIT_LIMIT
        ? values.tpsl.tp.triggerPriceInUSD
        : values.tpsl.sl.triggerPriceInUSD;

    let price: string;
    switch (orderType) {
      case OrderType.STOP_MARKET:
      case OrderType.TAKE_PROFIT_MARKET: {
        price = formatPerpsPrice(
          new BigNumber(triggerPrice).times(
            1 + (isLongOrder ? +slippagePercent / 100 : -slippagePercent / 100),
          ),
          token.sizeDecimals,
          true,
        );
        break;
      }
      case OrderType.STOP_LIMIT: {
        price = values.tpsl.sl.priceInUSD;
        break;
      }
      case OrderType.TAKE_PROFIT_LIMIT: {
        price = values.tpsl.tp.priceInUSD;
        break;
      }
      default: {
        throw new Error('Invalid order type');
      }
    }

    if (
      orderType === OrderType.STOP_LIMIT ||
      orderType === OrderType.STOP_MARKET
    ) {
      if (
        isLongOrder &&
        BigNumber(triggerPrice).isLessThanOrEqualTo(token.currentPriceInUSD)
      ) {
        throw new Error('Trigger price must be higher than mid');
      }
      if (
        !isLongOrder &&
        BigNumber(triggerPrice).isGreaterThanOrEqualTo(token.currentPriceInUSD)
      ) {
        throw new Error('Trigger price must be lower than mid');
      }
    } else if (
      orderType === OrderType.TAKE_PROFIT_LIMIT ||
      orderType === OrderType.TAKE_PROFIT_MARKET
    ) {
      if (
        isLongOrder &&
        BigNumber(triggerPrice).isGreaterThanOrEqualTo(token.currentPriceInUSD)
      ) {
        throw new Error('Trigger price must be lower than mid');
      }
      if (
        !isLongOrder &&
        BigNumber(triggerPrice).isLessThanOrEqualTo(token.currentPriceInUSD)
      ) {
        throw new Error('Trigger price must be higher than mid');
      }
    }

    const size = values.core.receive.amountInNative;

    // if (Number(price) * Number(size) < 10) {
    //   throw new Error(
    //     `Order size must be greater than 10 USD, current is ${price} * ${size} = ${Number(price) * Number(size)}`,
    //   );
    // }

    const placeOrderParams: OrderParameters = {
      orders: [
        {
          a: token.hyperliquidCoinIndex,
          b: isLongOrder,
          p: price,
          s: size,
          r: values.hyperliquid.reduceOnly,
          t: {
            trigger: {
              isMarket:
                orderType === OrderType.STOP_MARKET ||
                orderType === OrderType.TAKE_PROFIT_MARKET,
              tpsl: [OrderType.STOP_MARKET, OrderType.STOP_LIMIT].includes(
                orderType,
              )
                ? 'sl'
                : 'tp',
              triggerPx: triggerPrice,
            },
          },
        },
      ],
      grouping: 'na',
    };
    if (
      process.env.NEXT_PUBLIC_HYPERLIQUID_BUILDER_ADDRESS &&
      !vaultAddress &&
      !HYPERLIQUID_NO_FEE_USER_ID_LIST.includes(userId)
    ) {
      placeOrderParams.builder = {
        b: process.env.NEXT_PUBLIC_HYPERLIQUID_BUILDER_ADDRESS as `0x${string}`,
        f: fee.maker,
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
    errorMessage =
      errorMessage.length > 300
        ? errorMessage.slice(0, 300) + '...'
        : errorMessage;
    console.error(errorMessage);
    throw new PlaceOrderError(errorMessage);
  }
}
