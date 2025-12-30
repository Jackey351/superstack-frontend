import { PERPS_MIN_ORDER_SIZE_IN_USD } from '@/constants';
import { formatPerpsPrice } from '@/lib/perpsPriceFormatter';
import { lighterService } from '@/services/lighter';
import { TokenView } from '@/services/OrderService/types';
import { IntlFunc } from '@/types';
import BigNumber from 'bignumber.js';
import { LighterOrderParams, WalletClient } from 'superstack-wallet-sdk';
import { PlaceOrderError } from './processOrder';

export async function closeLighterPerpsPosition(params: {
  wallet: WalletClient;
  token: TokenView;
  size: string;
  limitPriceInUSD: string;
  type: 'limit' | 'market';
  slippagePercent: number;
  shouldPlaceLongOrder: boolean;
  t: IntlFunc;
  accountIndex: number;
}) {
  try {
    const searchParams = new URLSearchParams(window.location.search);
    const isDryRun = !!searchParams.get('dryRun');
    const isDev = process.env.NODE_ENV === 'development';

    if (
      Number.isNaN(params.token.lighterMarketId) ||
      params.token.lighterMarketId < 0
    ) {
      throw new Error('Cannot find coin index');
    }

    let price: string;
    if (params.type === 'market') {
      price = formatPerpsPrice(
        new BigNumber(params.token.currentPriceInUSD).times(
          1 +
            (params.shouldPlaceLongOrder
              ? params.slippagePercent / 100
              : -params.slippagePercent / 100),
        ),
        params.token.sizeDecimals,
        true,
      );
    } else {
      price = params.limitPriceInUSD;
    }
    const size = params.size;

    if (
      Number(params.token.currentPriceInUSD) * Number(size) <
      PERPS_MIN_ORDER_SIZE_IN_USD
    ) {
      throw new Error(
        params.t('Perps_order_size_error', {
          currentPrice: params.token.currentPriceInUSD,
          size,
          symbol: params.token.symbol,
          total: Number(params.token.currentPriceInUSD) * Number(size),
          minSize: params.token.minimumOrderSizeInNative,
        }),
      );
    }

    // if (Number(price) * Number(size) < 10) {
    //   throw new Error(
    //     `Order size must be greater than 10 USD, current is ${price} * ${size} = ${Number(price) * Number(size)}`,
    //   );
    // }

    const nonce = await lighterService.nextNonce({
      account_index: params.accountIndex,
      api_key_index: 0,
    });
    const placeOrderParams = {
      type: 'Order',
      data: {
        market_index: params.token.lighterMarketId,
        base_amount: Number(size),
        price: Number(price),
        side: params.shouldPlaceLongOrder ? 'buy' : 'sell',
        order_type: params.type === 'limit' ? 'limit' : 'market',
        from_account_index: params.accountIndex,
        api_key_index: 0,
        nonce: nonce,
        account_index: params.accountIndex,
        expired_at: Date.now() + 10 * 60 * 1000,
      },
    };

    if (isDryRun || isDev) {
      console.log('[Place Order Params] ', placeOrderParams);
      if (isDryRun) {
        return;
      }
    }

    const txResponse = await params.wallet.lighterBuildTransaction(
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
    //   wallet_address: params.walletAddress,
    //   activities: {
    //     perpsOrder: {
    //       order: placeOrderParams,
    //       orderResponse: res.response.data.statuses,
    //       symbol: params.token.symbol,
    //       tokenImage: params.token.imageUrl,
    //       leverage: params.leverage.value,
    //       leverageType: params.leverage.type,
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
      errorMessage.includes('Order could not match against any resting orders')
    ) {
      errorMessage = params.t(
        'hl_market_order_failed_to_match_any_resting_orders',
      );
    }
    errorMessage =
      errorMessage.length > 300
        ? errorMessage.slice(0, 300) + '...'
        : errorMessage;
    console.error(errorMessage);
    throw new PlaceOrderError(errorMessage);
  }
}
