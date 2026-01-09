import { formatPerpsPrice } from '@/lib/perpsPriceFormatter';
import { OrderType, TokenView, TradeAction, TradeSide } from '../../types';
import BigNumber from 'bignumber.js';
import { orderSchema } from '../../formSchema';
import z from 'zod';
import { lighterService } from '@/services/lighter';
import { LighterOrderParams, WalletClient } from 'superstack-wallet-sdk';
import { PlaceOrderError } from './processOrder';

export async function makeLighterPerpsStopLossOrder({
  wallet,
  orderType,
  token,
  values,
  tradeAction,
  slippagePercent,
  accountIndex,
}: {
  wallet: WalletClient;
  orderType: OrderType;
  token: TokenView;
  values: z.infer<typeof orderSchema>;
  tradeAction: TradeAction;
  slippagePercent: number;
  accountIndex: number;
}) {
  try {
    const searchParams = new URLSearchParams(window.location.search);
    const isDryRun = !!searchParams.get('dryRun');
    const isDev = process.env.NODE_ENV === 'development';
    const isLongOrder = tradeAction.side === TradeSide.Long;

    if (Number.isNaN(token.lighterMarketId) || token.lighterMarketId < 0) {
      throw new Error('Cannot find coin index');
    }

    if (isDryRun || isDev) {
      console.log('values: ', values);
    }

    const triggerPrice = values.tpsl.sl.triggerPriceInUSD;

    let price: string;
    if (orderType === OrderType.STOP_MARKET) {
      price = formatPerpsPrice(
        new BigNumber(triggerPrice).times(
          1 + (isLongOrder ? -slippagePercent / 100 : +slippagePercent / 100),
        ),
        token.sizeDecimals,
        true,
      );
    } else {
      price = values.tpsl.sl.priceInUSD;
    }

    if (orderType === OrderType.STOP_LIMIT) {
      if (
        isLongOrder &&
        BigNumber(triggerPrice).isLessThanOrEqualTo(token.currentPriceInUSD)
      ) {
        throw new Error('Stop order price must be higher than mid');
      }
      if (
        !isLongOrder &&
        BigNumber(triggerPrice).isGreaterThanOrEqualTo(token.currentPriceInUSD)
      ) {
        throw new Error('Stop order price must be lower than mid');
      }
    }

    const size = values.core.receive.amountInNative;

    // if (Number(price) * Number(size) < 10) {
    //   throw new Error(
    //     `Order size must be greater than 10 USD, current is ${price} * ${size} = ${Number(price) * Number(size)}`,
    //   );
    // }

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
        order_type: 'stopLoss',
        from_account_index: accountIndex,
        api_key_index: 0,
        nonce: nonce,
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
    if (isDryRun || isDev) {
      console.log('[PlaceOrder TX Hash] ', txHash);
    }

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
    errorMessage =
      errorMessage.length > 300
        ? errorMessage.slice(0, 300) + '...'
        : errorMessage;
    console.error(errorMessage);
    throw new PlaceOrderError(errorMessage);
  }
}
