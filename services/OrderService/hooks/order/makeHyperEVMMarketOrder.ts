import { WalletClient } from 'superstack-wallet-sdk';
import { TokenView, OrderType, TradeIntent, TradeAction } from '../../types';
import {
  createHyperEVMTrade,
  fetchHyperEVMTradeStatus,
} from '@/api/submitTrade';
import { ResponseError } from '@jup-ag/api';
import { AxiosError } from 'axios';
import { hypeSwapV3Service } from '@/services/hyperevm';
import BigNumber from 'bignumber.js';
import { orderSchema } from '../../formSchema';
import z from 'zod';

export async function makeHyperEVMMarketOrder({
  payToken,
  receiveToken,
  values,
  tradeAction,
  wallet,
  slippagePercent,
}: {
  orderType: OrderType;
  payToken: TokenView;
  receiveToken: TokenView;
  values: z.infer<typeof orderSchema>;
  tradeAction: TradeAction;
  wallet: WalletClient;
  slippagePercent: number;
}) {
  try {
    const searchParams = new URLSearchParams(window.location.search);
    const isDryRun = !!searchParams.get('dryRun');
    const isDev = process.env.NODE_ENV === 'development';
    const isOpenPosition = tradeAction.intent === TradeIntent.Open;
    const payAmount = BigNumber(values.core.pay.amountInNative);
    const receiveAmount = BigNumber(values.core.receive.amountInNative);
    const payBalance = BigNumber(payToken.balanceInNative);

    if (!wallet.solanaAddress) {
      throw new Error('Wallet not connected');
    }
    if (
      payAmount.isNaN() ||
      payBalance.isNaN() ||
      payAmount.isLessThanOrEqualTo(0) ||
      payBalance.isLessThan(0) ||
      !payAmount.isFinite() ||
      !payBalance.isFinite() ||
      receiveAmount.isNaN() ||
      receiveAmount.isLessThanOrEqualTo(0) ||
      !receiveAmount.isFinite()
    ) {
      throw new Error('Please enter a valid amount');
    }
    if (payBalance.isLessThan(payAmount)) {
      throw new Error('Insufficient balance');
    }

    const params: Parameters<typeof hypeSwapV3Service.swapExactInputSingle>[0] =
      {
        tokenIn: payToken.address as `0x${string}`,
        tokenOut: receiveToken.address as `0x${string}`,
        amountIn: payAmount.toString(),
        amountOutMinimum: hypeSwapV3Service.calculateMinimumAmountOut(
          receiveAmount.toString(),
          slippagePercent,
        ),
      };
    if (isDryRun || isDev) {
      console.log('[swapExactInputSingle] params: ', params);
    }

    const res = await hypeSwapV3Service.swapExactInputSingle(params);
    if (isDryRun || isDev) {
      console.log('[swapExactInputSingle] signature: ', res.signature);
      if (isDryRun) {
        return '';
      }
    }

    const createSpotTradeRes = await createHyperEVMTrade({
      walletAddress: wallet.ethereumAddress!,
      serializedTransaction: res.signature,
      trade_details: {
        token_address: isOpenPosition ? receiveToken.address : payToken.address,
        token_amount: isOpenPosition
          ? values.core.receive.amountInNative
          : values.core.pay.amountInNative,
        token_decimals: isOpenPosition
          ? receiveToken.sizeDecimals
          : payToken.sizeDecimals,
        base_amount: isOpenPosition
          ? values.core.pay.amountInNative
          : values.core.receive.amountInNative,
        is_buy: isOpenPosition,
        token_symbol: isOpenPosition ? receiveToken.symbol : payToken.symbol,
        token_name: isOpenPosition ? receiveToken.symbol : payToken.symbol,
      },
    });
    console.log('createSpotTradeRes: ', createSpotTradeRes);

    const status = await fetchHyperEVMTradeStatus({
      signature: createSpotTradeRes.tx_hash,
    });
    console.log('status: ', status);

    if (status.status === 'Failed') {
      throw new Error('Transaction failed');
    } else if (status.status === 'Expired') {
      throw new Error('Transaction expired');
    }

    return createSpotTradeRes.tx_hash;
  } catch (error) {
    if (error instanceof ResponseError) {
      let errorMessage = '';
      try {
        const body = await error.response.json();
        if (body?.error) {
          errorMessage = body.error;
        }
      } catch {}
      if (!errorMessage) {
        errorMessage = error.name;
      }
      throw new Error(errorMessage);
    } else if (error instanceof AxiosError) {
      let errorMessage = String(error.response?.data?.error || error.message);
      if (errorMessage.toLowerCase().includes('insufficient balance')) {
        errorMessage = 'Insufficient balance';
      }
      console.error(errorMessage);
      errorMessage =
        errorMessage.length > 300
          ? errorMessage.slice(0, 300) + '...'
          : errorMessage;
      throw new Error(errorMessage);
    } else {
      let errorMessage = '';
      if (String(error).toLowerCase().includes('insufficient balance')) {
        errorMessage = 'Insufficient balance';
      } else {
        errorMessage = String(error);
      }
      console.error(error);
      errorMessage =
        errorMessage.length > 300
          ? errorMessage.slice(0, 300) + '...'
          : errorMessage;
      throw new Error(errorMessage);
    }
  }
}
