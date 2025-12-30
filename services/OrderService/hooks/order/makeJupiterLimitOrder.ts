import { WalletClient } from 'superstack-wallet-sdk';
import { jupiterService } from '@/services/jupiter';
import { VersionedTransaction } from '@solana/web3.js';
import { createSpotTrade, fetchSpotTradeStatus } from '@/api/submitTrade';
import { ResponseError } from '@jup-ag/api';
import { AxiosError } from 'axios';
import BigNumber from 'bignumber.js';
import { getFeeAccount, FEE_BPS } from './getFeeAccount';
import { TokenView } from '../../types';
import { PlaceOrderError } from './processOrder';

export async function makeJupiterLimitOrder({
  payToken,
  receiveToken,
  values,
  wallet,
  solanaAddress,
}: {
  payToken: TokenView;
  receiveToken: TokenView;
  values: {
    payAmountInNativeDecimals: string;
    receiveAmountInNativeDecimals: string;
  };
  wallet: WalletClient;
  solanaAddress: string;
}) {
  try {
    const searchParams = new URLSearchParams(window.location.search);
    const isDryRun = !!searchParams.get('dryRun');
    const isDev = process.env.NODE_ENV === 'development';
    const payAmountInNativeDecimals = BigNumber(
      values.payAmountInNativeDecimals,
    );
    const receiveAmountInNativeDecimals = BigNumber(
      values.receiveAmountInNativeDecimals,
    );
    const payBalanceInNativeDecimals = BigNumber(
      payToken.balanceInNative,
    ).times(10 ** payToken.sizeDecimals);

    if (
      payAmountInNativeDecimals.isNaN() ||
      payBalanceInNativeDecimals.isNaN() ||
      receiveAmountInNativeDecimals.isNaN() ||
      payAmountInNativeDecimals.isLessThanOrEqualTo(0) ||
      receiveAmountInNativeDecimals.isLessThanOrEqualTo(0) ||
      payBalanceInNativeDecimals.isLessThan(0) ||
      !payAmountInNativeDecimals.isFinite() ||
      !payBalanceInNativeDecimals.isFinite() ||
      !receiveAmountInNativeDecimals.isFinite() ||
      !payAmountInNativeDecimals.isInteger() ||
      !receiveAmountInNativeDecimals.isInteger()
    ) {
      throw new Error('Please enter a valid amount');
    }
    if (payBalanceInNativeDecimals.isLessThan(payAmountInNativeDecimals)) {
      throw new Error('Insufficient balance');
    }

    const feeAccountResult = await getFeeAccount({
      payToken,
      receiveToken,
      isLimitOrder: true,
    });
    if (!feeAccountResult) {
      console.log('Fee account not found, skip fee account');
    }

    const params: Parameters<typeof jupiterService.createLimitOrder>[0] = {
      inputMint: payToken.address,
      outputMint: receiveToken.address,
      maker: solanaAddress, // sol address
      payer: solanaAddress, // sol address
      params: {
        makingAmount: payAmountInNativeDecimals.toString(),
        takingAmount: receiveAmountInNativeDecimals.toString(),
        feeBps: FEE_BPS.toString(),
      },
      ...(feeAccountResult && {
        feeAccount: feeAccountResult.feeAccount.toBase58(),
      }),
    };
    if (isDryRun || isDev) {
      console.log('createLimitOrder params: ', params);
      if (isDryRun) {
        return '';
      }
    }
    const orderTx = await jupiterService.createLimitOrder(params);

    const txBuf = Buffer.from(orderTx.transaction, 'base64');
    const transaction = VersionedTransaction.deserialize(txBuf);

    const signedTransaction = await wallet.signSolanaTransaction(
      transaction,
      solanaAddress,
    );

    const createSpotTradeRes = await createSpotTrade({
      walletAddress: solanaAddress,
      serializedTransaction: Buffer.from(
        signedTransaction.serialize(),
      ).toString('base64'),
    });

    const status = await fetchSpotTradeStatus({
      signature: createSpotTradeRes.signature,
    });
    console.log('status: ', status);

    if (status.status === 'Failed') {
      throw new Error('Transaction failed');
    } else if (status.status === 'Expired') {
      throw new Error('Transaction expired');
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
      let errorMessage = String(error.response?.data?.error || error.message);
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
