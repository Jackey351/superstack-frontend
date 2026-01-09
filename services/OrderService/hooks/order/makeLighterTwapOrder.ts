import { TradeAction, TokenView, TokenChain, TradeSide } from '../../types';
import BigNumber from 'bignumber.js';
import { IntlFunc } from '@/types';
import { PERPS_MIN_ORDER_SIZE_IN_USD } from '@/constants';
import { orderSchema } from '../../formSchema';
import z from 'zod';
import { lighterService } from '@/services/lighter';
import { LighterOrderParams, WalletClient } from 'superstack-wallet-sdk';
import { PlaceOrderError } from './processOrder';

export async function makeLighterTwapOrder({
  wallet,
  payToken,
  receiveToken,
  values,
  tradeAction,
  t,
  accountIndex,
  apiKeyIndex,
}: {
  wallet: WalletClient;
  payToken: TokenView;
  receiveToken: TokenView;
  values: z.infer<typeof orderSchema>;
  tradeAction: TradeAction;
  t: IntlFunc;
  accountIndex: number;
  apiKeyIndex: number;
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
      Number.isNaN(receiveToken.lighterMarketId) ||
      receiveToken.lighterMarketId < 0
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

    const nonce = await lighterService.nextNonce({
      account_index: accountIndex,
      api_key_index: 0,
    });
    const placeOrderParams = {
      type: 'Order',
      data: {
        market_index: receiveToken.lighterMarketId,
        base_amount: Number(size),
        price: 0,
        side: isLongOrder ? 'buy' : 'sell',
        order_type: 'twap',
        from_account_index: accountIndex,
        api_key_index: apiKeyIndex,
        nonce,
        account_index: accountIndex,
        expired_at: Date.now() + 10 * 60 * 1000,
      },
    };

    if (isDryRun || isDev) {
      console.log('[Place Order Params] ', placeOrderParams);
    }

    const txResponse = await wallet.lighterBuildTransaction(
      placeOrderParams as {
        type: 'Order';
        data: LighterOrderParams;
      },
    );

    if (isDryRun || isDev) {
      console.log('[PlaceOrder TX Response] ', txResponse);
      if (isDryRun) {
        return '';
      }
    }

    const txHash = await lighterService.sendTx({
      tx_type: txResponse.tx_type,
      tx_info: txResponse.tx_info,
    });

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

    return txHash;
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
