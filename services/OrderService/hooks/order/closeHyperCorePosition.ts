import { formatPerpsPrice } from '@/lib/perpsPriceFormatter';
import { TokenView } from '../../types';
import BigNumber from 'bignumber.js';
import { hyperliquidService } from '@/services/hyperliquid';
import { OrderParameters } from '@nktkas/hyperliquid';
import { IntlFunc } from '@/types';
import { HYPERLIQUID_NO_FEE_USER_ID_LIST } from '@/constants';
import { processHyperliquidError } from '@/lib/processHyperliquidError';
import { PlaceOrderError } from './processOrder';

export async function closeHyperCorePosition(params: {
  token: TokenView;
  mainAddressForSigner: string;
  isUnifiedMode: boolean;
  vaultAddress: `0x${string}` | undefined;
  slippagePercent: number;
  size: string;
  limitPriceInUSD: string;
  type: 'limit' | 'market';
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

    if (
      Number.isNaN(params.token.hyperliquidCoinIndex) ||
      params.token.hyperliquidCoinIndex < 0
    ) {
      throw new Error('Cannot find coin index');
    }

    let price: string;
    if (params.type === 'market') {
      price = formatPerpsPrice(
        new BigNumber(params.token.currentPriceInUSD).times(
          1 - params.slippagePercent / 100,
        ),
        params.token.sizeDecimals,
        true,
      );
    } else {
      price = params.limitPriceInUSD;
    }
    const size = params.size;

    // if (
    //   Number(params.token.currentPriceInUSD) * Number(size) <
    //   PERPS_MIN_ORDER_SIZE_IN_USD
    // ) {
    //   throw new Error(
    //     params.t('Perps_order_size_error', {
    //       currentPrice: params.token.currentPriceInUSD,
    //       size,
    //       symbol: params.token.symbol,
    //       total: Number(params.token.currentPriceInUSD) * Number(size),
    //       minSize: params.token.minOrderSizeInNativeForHyperliquid,
    //     }),
    //   );
    // }

    const placeOrderParams: OrderParameters = {
      orders: [
        {
          a: params.token.hyperliquidCoinIndex,
          b: false,
          p: price,
          s: size,
          r: false,
          t: {
            limit: {
              tif: params.type === 'limit' ? 'Gtc' : 'FrontendMarket',
            },
          },
        },
      ],
      grouping: 'na',
    };
    if (
      process.env.NEXT_PUBLIC_HYPERLIQUID_BUILDER_ADDRESS &&
      !HYPERLIQUID_NO_FEE_USER_ID_LIST.includes(params.userId)
    ) {
      placeOrderParams.builder = {
        b: process.env.NEXT_PUBLIC_HYPERLIQUID_BUILDER_ADDRESS as `0x${string}`,
        f: params.type === 'limit' ? params.fee.maker : params.fee.taker,
      };
    }

    if (isDryRun || isDev) {
      console.log('[Place Order Params] ', placeOrderParams);
      if (isDryRun) {
        return;
      }
    }

    const res = await hyperliquidService.orders.placeOrder(placeOrderParams, {
      vaultAddress: params.vaultAddress,
      mainAddressForSigner: params.mainAddressForSigner,
      isUnifiedMode: params.isUnifiedMode,
    });
    if (isDryRun || isDev) {
      console.log('[PlaceOrder Res] ', res);
    }
    processHyperliquidError(res);
    // recordActivity({
    //   wallet_address: params.walletAddress,
    //   activities: {
    //     hypercoreOrder: {
    //       order: placeOrderParams,
    //       orderResponse: res.response.data.statuses,
    //       symbol: params.token.symbol,
    //       tokenImage: params.token.imageUrl,
    //       universeName: params.token.universeName,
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
