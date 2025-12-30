import { formatPerpsPrice } from '@/lib/perpsPriceFormatter';
import {
  OrderType,
  TradeIntent,
  TradeSide,
  TokenView,
  TradeAction,
} from '../../types';
import BigNumber from 'bignumber.js';
import { IntlFunc } from '@/types';
import z from 'zod';
import { orderSchema } from '../../formSchema';
import { lighterService } from '@/services/lighter';
import { PERPS_MIN_ORDER_SIZE_IN_USD } from '@/constants';
import { LighterOrderParams, WalletClient } from 'superstack-wallet-sdk';
import { PlaceOrderError } from './processOrder';

export async function makeLighterPerpsOrder({
  wallet,
  orderType,
  payToken,
  receiveToken,
  values,
  tradeAction,
  slippagePercent,
  t,
  accountIndex,
  apiKeyIndex,
}: {
  wallet: WalletClient;
  orderType: OrderType;
  payToken: TokenView;
  receiveToken: TokenView;
  values: z.infer<typeof orderSchema>;
  tradeAction: TradeAction;
  slippagePercent: number;
  t: IntlFunc;
  accountIndex: number;
  apiKeyIndex: number;
}) {
  try {
    const searchParams = new URLSearchParams(window.location.search);
    const isDryRun = !!searchParams.get('dryRun');
    const isDev = process.env.NODE_ENV === 'development';
    const isLongOrder = tradeAction.side === TradeSide.Long;
    const isOpenPosition = tradeAction.intent === TradeIntent.Open;
    const token = isOpenPosition ? receiveToken : payToken;

    if (Number.isNaN(token.lighterMarketId) || token.lighterMarketId < 0) {
      throw new Error('Cannot find coin index');
    }
    if (
      Number(values.core.pay.marginInNative) > Number(payToken.balanceInNative)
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
          minSize: token.minimumOrderSizeInNative,
        }),
      );
    }

    // const stopLossTriggerPriceInUSD = BigNumber(
    //   values.tpsl.sl.triggerPriceInUSD ?? '',
    // );
    // const takeProfitTriggerPriceInUSD = BigNumber(
    //   values.tpsl.tp.triggerPriceInUSD ?? '',
    // );
    // const hasTp =
    //   !takeProfitTriggerPriceInUSD.isNaN() &&
    //   takeProfitTriggerPriceInUSD.gt(0) &&
    //   values.enableTPSL;
    // const hasSl =
    //   !stopLossTriggerPriceInUSD.isNaN() &&
    //   stopLossTriggerPriceInUSD.gt(0) &&
    //   values.enableTPSL;

    const nonce = await lighterService.nextNonce({
      account_index: accountIndex,
      api_key_index: 0,
    });

    const placeOrderParams = {
      type: 'Order',
      data: {
        market_index: token.lighterMarketId,
        base_amount: Number(size),
        price: Number(price),
        side: isLongOrder ? 'buy' : 'sell',
        order_type: orderType === OrderType.LIMIT ? 'limit' : 'market',
        from_account_index: accountIndex,
        api_key_index: apiKeyIndex,
        nonce,
        account_index: accountIndex,
        expired_at: Date.now() + 10 * 60 * 1000,
      },
    };

    // if (hasTp) {
    //   placeOrderParams.orders.push({
    //     a: token.hyperliquidCoinIndex,
    //     b: !isLongOrder,
    //     p: formatPerpsPrice(
    //       takeProfitTriggerPriceInUSD.times(
    //         isLongOrder ? 1 - slippagePercent / 100 : 1 + slippagePercent / 100,
    //       ),
    //       token.sizeDecimals,
    //       true,
    //     ),
    //     s: size,
    //     r: true,
    //     t: {
    //       trigger: {
    //         isMarket: true,
    //         tpsl: 'tp',
    //         triggerPx: takeProfitTriggerPriceInUSD.toString(),
    //       },
    //     },
    //   });
    // }
    // if (hasSl) {
    //   placeOrderParams.orders.push({
    //     a: token.hyperliquidCoinIndex,
    //     b: !isLongOrder,
    //     p: formatPerpsPrice(
    //       stopLossTriggerPriceInUSD.times(
    //         isLongOrder ? 1 - slippagePercent / 100 : 1 + slippagePercent / 100,
    //       ),
    //       token.sizeDecimals,
    //       true,
    //     ),
    //     s: size,
    //     r: true,
    //     t: {
    //       trigger: {
    //         isMarket: true,
    //         tpsl: 'sl',
    //         triggerPx: stopLossTriggerPriceInUSD.toString(),
    //       },
    //     },
    //   });
    // }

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
    return txHash;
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
