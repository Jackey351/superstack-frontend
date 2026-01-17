import { formatPerpsPrice } from '@/lib/perpsPriceFormatter';
import { TokenView, TradeSide } from '../../types';
import BigNumber from 'bignumber.js';
import { hyperliquidService } from '@/services/hyperliquid';
import { OrderParameters } from '@nktkas/hyperliquid';
import { IntlFunc } from '@/types';
import { orderSchema } from '../../formSchema';
import z from 'zod';
import { processHyperliquidError } from '@/lib/processHyperliquidError';
import { Hex } from 'viem';
import { HYPERLIQUID_NO_FEE_USER_ID_LIST } from '@/constants';
import { PlaceOrderError } from './processOrder';

export async function makeHyperPerpsPositionTPSLOrder({
  receiveToken,
  values,
  slippagePercent,
  alreadyHasTPOrder,
  alreadyHasSLOrder,
  mainAddressForSigner,
  isUnifiedMode,
  vaultAddress,
  t,
  fee,
  userId,
  isPositionTPSL,
}: {
  receiveToken: TokenView;
  values: z.infer<typeof orderSchema>;
  slippagePercent: number;
  alreadyHasTPOrder: boolean;
  alreadyHasSLOrder: boolean;
  mainAddressForSigner: string;
  isUnifiedMode: boolean;
  vaultAddress: Hex | undefined;
  t: IntlFunc;
  fee: {
    maker: number;
    taker: number;
  };
  userId: string;
  isPositionTPSL: boolean;
}) {
  try {
    const searchParams = new URLSearchParams(window.location.search);
    const isDryRun = !!searchParams.get('dryRun');
    const isDev = process.env.NODE_ENV === 'development';
    const isLongOrder = receiveToken.positionSide === TradeSide.Long;

    if (
      Number.isNaN(receiveToken.hyperliquidCoinIndex) ||
      receiveToken.hyperliquidCoinIndex < 0
    ) {
      throw new Error('Cannot find coin index');
    }

    if (isDryRun || isDev) {
      console.log('values: ', values);
    }

    let size: string = '0';
    if (values.positionTPSL.configureAmount) {
      size = values.core.receive.amountInNative;
    }

    const stopLossTriggerPriceInUSD = BigNumber(
      values.tpsl.sl.triggerPriceInUSD ?? '',
    );
    const takeProfitTriggerPriceInUSD = BigNumber(
      values.tpsl.tp.triggerPriceInUSD ?? '',
    );
    const hasTp =
      !takeProfitTriggerPriceInUSD.isNaN() && takeProfitTriggerPriceInUSD.gt(0);
    const hasSl =
      !stopLossTriggerPriceInUSD.isNaN() && stopLossTriggerPriceInUSD.gt(0);

    const placeOrderParams: OrderParameters = {
      orders: [],
      grouping: isPositionTPSL ? 'positionTpsl' : 'normalTpsl',
    };

    if (hasTp && !alreadyHasTPOrder) {
      placeOrderParams.orders.push({
        a: receiveToken.hyperliquidCoinIndex,
        b: !isLongOrder,
        p: values.positionTPSL.useLimitPrice
          ? values.tpsl.tp.priceInUSD
          : formatPerpsPrice(
              takeProfitTriggerPriceInUSD.times(
                isLongOrder
                  ? 1 - slippagePercent / 100
                  : 1 + slippagePercent / 100,
              ),
              receiveToken.sizeDecimals,
              true,
            ),
        s: size,
        r: true,
        t: {
          trigger: {
            isMarket: !values.positionTPSL.useLimitPrice,
            tpsl: 'tp',
            triggerPx: takeProfitTriggerPriceInUSD.toString(),
          },
        },
      });
    }
    if (hasSl && !alreadyHasSLOrder) {
      placeOrderParams.orders.push({
        a: receiveToken.hyperliquidCoinIndex,
        b: !isLongOrder,
        p: values.positionTPSL.useLimitPrice
          ? values.tpsl.sl.priceInUSD
          : formatPerpsPrice(
              stopLossTriggerPriceInUSD.times(
                isLongOrder
                  ? 1 - slippagePercent / 100
                  : 1 + slippagePercent / 100,
              ),
              receiveToken.sizeDecimals,
              true,
            ),
        s: size,
        r: true,
        t: {
          trigger: {
            isMarket: !values.positionTPSL.useLimitPrice,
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
