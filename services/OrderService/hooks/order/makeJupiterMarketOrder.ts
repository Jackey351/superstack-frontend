import { WalletClient } from 'superstack-wallet-sdk';
import { jupiterService } from '@/services/jupiter';
import { LAMPORTS_PER_SOL, VersionedTransaction } from '@solana/web3.js';
import {
  createSpotTrade,
  fetchRelayQuote,
  fetchRelaySwap,
  fetchSpotTradeStatus,
  RelayQuoteResponse,
} from '@/api/submitTrade';
import { QuoteResponse, ResponseError } from '@jup-ag/api';
import { AxiosError } from 'axios';
import BigNumber from 'bignumber.js';
import { getFeeAccount, FEE_BPS } from './getFeeAccount';
import { IS_PROD_ENV } from '@/constants';
import { TokenView, TradeAction, TradeIntent } from '../../types';
import { PlaceOrderError } from './processOrder';

export async function makeJupiterMarketOrder({
  payToken,
  receiveToken,
  values,
  tradeAction,
  wallet,
  userId,
  solanaAddress,
  dynamicSlippage,
  slippagePercent,
  priority,
}: {
  payToken: TokenView;
  receiveToken: TokenView;
  values: {
    payAmountInNative: string;
  };
  tradeAction: TradeAction;
  wallet: WalletClient;
  userId: string;
  solanaAddress: string;
  dynamicSlippage: boolean;
  slippagePercent: number;
  priority: number | string;
}) {
  try {
    const searchParams = new URLSearchParams(window.location.search);
    const isDryRun = !!searchParams.get('dryRun');
    const isDev = process.env.NODE_ENV === 'development';
    const isOpenPosition = tradeAction.intent === TradeIntent.Open;
    const payAmountInNative = BigNumber(values.payAmountInNative);
    const payBalanceInNative = BigNumber(payToken.balanceInNative);

    if (isDryRun || isDev) {
      console.log('payToken: ', payToken);
      console.log('receiveToken: ', receiveToken);
      console.log('tradeAction: ', tradeAction);
      console.log('values: ', values);
    }

    if (
      payAmountInNative.isNaN() ||
      payBalanceInNative.isNaN() ||
      payAmountInNative.isLessThanOrEqualTo(0) ||
      payBalanceInNative.isLessThan(0) ||
      !payAmountInNative.isFinite() ||
      !payBalanceInNative.isFinite()
    ) {
      throw new Error('Please enter a valid amount');
    }
    if (payBalanceInNative.isLessThan(payAmountInNative)) {
      throw new Error('Insufficient balance');
    }

    const jupiterParams: Parameters<typeof jupiterService.getQuote>[0] = {
      inputMint: payToken.address,
      outputMint: receiveToken.address,
      amount: payAmountInNative.times(10 ** payToken.sizeDecimals).toNumber(),
      maxAccounts: 64,
      slippageBps: dynamicSlippage
        ? undefined
        : BigNumber(slippagePercent)
            .times(100)
            .integerValue(BigNumber.ROUND_FLOOR)
            .toNumber(),
      platformFeeBps: FEE_BPS,
    };
    const releyParams: Parameters<typeof fetchRelayQuote>[0] = {
      fromToken: payToken.address,
      toToken: receiveToken.address,
      amount: payAmountInNative.toString(),
      slippage: BigNumber(slippagePercent)
        .times(100)
        .integerValue(BigNumber.ROUND_FLOOR)
        .toNumber(),
      fee_bps: FEE_BPS,
      // protocols: token.dex,
    };
    if (isDryRun || isDev) {
      console.log('[getQuote] jupiterParams: ', jupiterParams);
      console.log('[getQuote] releyParams: ', releyParams);
    }

    // If currentBaseToken is Solana USDC, skip Jupiter request and use relay directly
    // const isSolanaUSDC = payToken.tokenMint === USDC_MINT;

    let jupiterQuote: QuoteResponse | null = null;
    let relayQuote: RelayQuoteResponse | null = null;
    let jupiterError: Error | null = null;
    let relayError: AxiosError | Error | null = null;

    // if (isSolanaUSDC) {
    //   // Only request relay
    //   try {
    //     relayQuote = await fetchRelayQuote(releyParams);
    //   } catch (error) {
    //     relayError =
    //       error instanceof AxiosError && error.response?.data?.message
    //         ? error.response?.data?.message
    //         : error instanceof Error
    //           ? error
    //           : new Error(String(error));
    //   }
    // } else {
    // Request Jupiter and relay simultaneously
    const [jupiterQuoteResponse, relayQuoteResponse] = await Promise.allSettled(
      [jupiterService.getQuote(jupiterParams), fetchRelayQuote(releyParams)],
    );

    if (jupiterQuoteResponse.status === 'fulfilled') {
      jupiterQuote = jupiterQuoteResponse.value;
    } else {
      jupiterError = jupiterQuoteResponse.reason;
    }

    if (relayQuoteResponse.status === 'fulfilled') {
      relayQuote = relayQuoteResponse.value;
    } else {
      relayError = relayQuoteResponse.reason;
    }
    // }

    // If relay is specified via URL param and relay has an error, pass the error
    if (!!searchParams.get('useRelay') && relayError) {
      const errorMessage =
        relayError instanceof AxiosError && relayError.response?.data?.message
          ? relayError.response?.data?.message
          : relayError instanceof Error
            ? relayError.message
            : String(relayError);
      console.error(errorMessage);
      throw new Error(`Quote failed. Please try again.`);
    }

    // If both services have errors, throw an error
    if (jupiterError && relayError) {
      throw new Error(`Quote failed. Please try again.`);
    }

    if (!jupiterQuote && !relayQuote) {
      throw new Error('No quote available. Please try again.');
    }

    if (isDryRun || isDev) {
      console.log('[getQuote] jupiterQuote: ', jupiterQuote);
      console.log('[getQuote] relayQuote: ', relayQuote);
      console.log('[getQuote] jupiterError: ', jupiterError);
      console.log('[getQuote] relayError: ', relayError);
    }

    const jupiterOutputAmount = jupiterQuote
      ? BigNumber(jupiterQuote.outAmount)
      : BigNumber(0);
    const relayOutputAmount = relayQuote
      ? BigNumber(relayQuote.totalEstimatedAmountOut || 0).times(
          10 ** (relayQuote.outDecimal || 0),
        )
      : BigNumber(0);

    let useRelay = false;

    // If currentBaseToken is Solana USDC, use relay directly
    if (isOpenPosition) {
      useRelay =
        !!relayQuote &&
        jupiterOutputAmount.isLessThanOrEqualTo(relayOutputAmount);
    } else {
      useRelay =
        !!relayQuote &&
        jupiterOutputAmount.isGreaterThanOrEqualTo(relayOutputAmount);
    }

    if (useRelay) {
      const firstUserIdChar = (userId ?? '').charAt(0);
      if (IS_PROD_ENV && firstUserIdChar !== 'z') {
        useRelay = false;
      }
    }

    if (!!searchParams.get('useRelay')) {
      useRelay = true;
    }

    // useRelay = false

    if (isDryRun || isDev) {
      console.log(
        '[getQuote] jupiterOutputAmount: ',
        jupiterOutputAmount.toString(),
      );
      console.log(
        '[getQuote] relayOutputAmount: ',
        relayOutputAmount.toString(),
      );
      console.log('[getQuote] useRelay: ', useRelay);
    }

    let swapTransaction = '';

    if (useRelay) {
      if (!relayQuote) {
        throw new Error('Quote not available. Please try again.');
      }

      const swapParams: Parameters<typeof fetchRelaySwap>[0] = {
        requestId: relayQuote.requestId,
        userWalletAddress: solanaAddress,
        returnTransaction: true,
        maxPriorityLamports: Number(priority) * LAMPORTS_PER_SOL,
        maxGasLamports: 1400000,
      };
      if (isDryRun || isDev) {
        console.log('[getSwapTransaction] relay swapParams: ', swapParams);
      }
      const swapResponse = await fetchRelaySwap(swapParams);
      if (isDryRun || isDev) {
        console.log('[getSwapTransaction] relay swapResponse: ', swapResponse);
        if (isDryRun) {
          return '';
        }
      }
      if (!swapResponse.success) {
        throw new Error(swapResponse.error || 'Failed to process relay swap');
      }
      swapTransaction = swapResponse.swapTransaction;
    } else {
      if (!jupiterQuote) {
        throw new Error('Quote not available. Please try again.');
      }

      // Get fee account for the swap
      const feeAccountResult = await getFeeAccount({
        payToken,
        receiveToken,
        isLimitOrder: false,
      });
      if (!feeAccountResult) {
        console.log('Fee account not found, skip fee account');
      }

      const swapParams: Parameters<
        typeof jupiterService.getSwapTransaction
      >[0] = {
        swapRequest: {
          quoteResponse: jupiterQuote,
          userPublicKey: solanaAddress,
          wrapAndUnwrapSol: true,
          asLegacyTransaction: false,

          // ADDITIONAL PARAMETERS TO OPTIMIZE FOR TRANSACTION LANDING
          dynamicComputeUnitLimit: true,

          dynamicSlippage,
          prioritizationFeeLamports: {
            // jitoTipLamports:
            //   parseFloat(currentPreset.bribe) * LAMPORTS_PER_SOL,
            priorityLevelWithMaxLamports: {
              maxLamports: Number(priority) * LAMPORTS_PER_SOL,
              priorityLevel: 'veryHigh',
            },
          },
          // Add fee account only if available
          ...(feeAccountResult && {
            feeAccount: feeAccountResult.feeAccount.toBase58(),
          }),
        },
      };
      if (isDryRun || isDev) {
        console.log('[getSwapTransaction] jupiter swapParams: ', swapParams);
      }

      const swapResponse = await jupiterService.getSwapTransaction(swapParams);
      if (isDryRun || isDev) {
        console.log(
          '[getSwapTransaction] jupiter swapResponse: ',
          swapResponse,
        );
      }

      swapTransaction = swapResponse.swapTransaction;
    }

    const txBuf = Buffer.from(swapTransaction, 'base64');
    const signedTransaction = await wallet.signSolanaTransaction(
      VersionedTransaction.deserialize(txBuf),
      solanaAddress,
    );

    const serializedTransaction = Buffer.from(
      signedTransaction.serialize(),
    ).toString('base64');

    if (isDryRun || isDev) {
      console.log('[serializedTransaction]', serializedTransaction);
      if (isDryRun) {
        return;
      }
    }

    const createSpotTradeRes = await createSpotTrade({
      walletAddress: solanaAddress,
      serializedTransaction,
    });
    console.log('createSpotTradeRes: ', createSpotTradeRes);

    const status = await fetchSpotTradeStatus({
      signature: createSpotTradeRes.signature,
    });
    console.log('status: ', status);

    if (status.status === 'Failed') {
      throw new Error('Transaction failed. Please try again.');
    } else if (status.status === 'Expired') {
      throw new Error('Transaction expired. Please try again.');
    }

    return createSpotTradeRes.signature;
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
      throw new PlaceOrderError(errorMessage);
    } else if (error instanceof AxiosError) {
      let errorMessage = String(
        error.response?.data?.error ||
          error.response?.data?.message ||
          error.message,
      );
      if (errorMessage.toLowerCase().includes('insufficient balance')) {
        errorMessage = 'Insufficient balance';
      }
      console.error(errorMessage);
      errorMessage =
        errorMessage.length > 300
          ? errorMessage.slice(0, 300) + '...'
          : errorMessage;
      throw new PlaceOrderError(errorMessage);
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
      throw new PlaceOrderError(errorMessage);
    }
  }
}
