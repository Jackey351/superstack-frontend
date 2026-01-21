import { TradeAction, TokenView, TokenChain, TradeSide } from '../../types';
import BigNumber from 'bignumber.js';
import { hyperliquidService } from '@/services/hyperliquid';
import { TwapOrderParameters } from '@nktkas/hyperliquid';
import { IntlFunc } from '@/types';
import { PERPS_MIN_ORDER_SIZE_IN_USD } from '@/constants';
import { orderSchema } from '../../formSchema';
import z from 'zod';
import { Hex } from 'viem';
import { PlaceOrderError } from './processOrder';

export async function makeHyperTwapOrder({
  payToken,
  receiveToken,
  values,
  tradeAction,
  mainAddressForSigner,
  isUnifiedMode,
  vaultAddress,
  t,
}: {
  payToken: TokenView;
  receiveToken: TokenView;
  values: z.infer<typeof orderSchema>;
  tradeAction: TradeAction;
  mainAddressForSigner: string;
  isUnifiedMode: boolean;
  vaultAddress: Hex | undefined;
  t: IntlFunc;
}) {
  try {
    const searchParams = new URLSearchParams(window.location.search);
    const isDryRun = !!searchParams.get('dryRun');
    const isDev = process.env.NODE_ENV === 'development';
    const isLongOrder = tradeAction.side === TradeSide.Long;
    const isPerps = receiveToken.chain === TokenChain.HyperPerps;

    if (
      (isPerps &&
        Number(values.core.pay.marginInUSD) > Number(payToken.balanceInUSD)) ||
      (!isPerps &&
        Number(values.core.pay.amountInUSD) > Number(payToken.balanceInUSD))
    ) {
      throw new Error('Insufficient balance');
    }

    const size = values.core.receive.amountInNative;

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

    let hours = BigNumber(values.hyperliquid.twap.hours);
    if (hours.isNaN()) {
      hours = BigNumber(0);
    }
    let minutes = BigNumber(values.hyperliquid.twap.minutes);
    if (minutes.isNaN()) {
      minutes = BigNumber(0);
    }
    const totalMinutes = minutes.plus(hours.times(60));

    if (
      Number.isNaN(receiveToken.hyperliquidCoinIndex) ||
      receiveToken.hyperliquidCoinIndex < 0
    ) {
      throw new Error('Cannot find coin index');
    }
    if (totalMinutes.isLessThan(5)) {
      throw new Error('Running time must be greater than 5 minutes');
    }
    if (totalMinutes.isGreaterThan(24 * 60)) {
      throw new Error('Running time must be less than 24 hours');
    }

    if (isDryRun || isDev) {
      console.log('values: ', { ...values });
    }

    const placeOrderParams: TwapOrderParameters['twap'] = {
      a: receiveToken.hyperliquidCoinIndex,
      b: isLongOrder,
      s: size,
      r: values.hyperliquid.reduceOnly,
      m: totalMinutes.toNumber(),
      t: values.hyperliquid.twap.randomize,
    };

    if (isDryRun || isDev) {
      console.log('[Place Order Params] ', placeOrderParams);
      if (isDryRun) {
        return '';
      }
    }

    const res = await hyperliquidService.orders.placeTWAPOrder(
      {
        twap: placeOrderParams,
      },
      {
        vaultAddress,
        mainAddressForSigner,
        isUnifiedMode,
      },
    );
    if (isDryRun || isDev) {
      console.log('[PlaceOrder Res] ', res);
    }
    let error: string | undefined;
    if (res?.status === 'err') {
      error = res?.response as string;
    } else {
      if (
        typeof res?.response?.data?.status === 'object' &&
        'error' in res?.response?.data?.status
      ) {
        error = String(res?.response?.data?.status?.error);
      }
    }

    if (error) {
      throw new Error(error);
    }
    // if (isPerps) {
    //   recordActivity({
    //     wallet_address: walletAddress,
    //     activities: {
    //       perpsOrder: {
    //         twapOrder: placeOrderParams,
    //         twapOrderResponse: res.response.data.status,
    //         symbol: receiveToken.symbol,
    //         tokenImage: receiveToken.imageUrl,
    //         leverage: Number(receiveToken.leverage),
    //         leverageType: receiveToken.leverageType,
    //       },
    //     },
    //   });
    // } else {
    //   recordActivity({
    //     wallet_address: walletAddress,
    //     activities: {
    //       hypercoreOrder: {
    //         twapOrder: placeOrderParams,
    //         twapOrderResponse: res.response.data.status,
    //         symbol: receiveToken.symbol,
    //         tokenImage: receiveToken.imageUrl,
    //         universeName: receiveToken.universeName,
    //       },
    //     },
    //   });
    // }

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
