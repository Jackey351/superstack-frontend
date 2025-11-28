import {
  PublicKey,
  SystemProgram,
  Transaction,
  Connection,
} from '@solana/web3.js';
import { WalletClient } from 'superstack-wallet-sdk';
import BigNumber from 'bignumber.js';
import { SOL_DECIMALS } from '@/constants';

export async function checkSolanaGas({
  wallet,
  payAmountInNativeDecimals,
  transactionType,
  toAddress,
  contractCallFeeMultiplier = 2,
}: {
  wallet: WalletClient;
  payAmountInNativeDecimals: string;
  transactionType: 'transfer' | 'contract_call';
  toAddress?: string;
  contractCallFeeMultiplier?: number;
}) {
  const fromPubkey = new PublicKey(wallet.solanaAddress!);

  // Validate parameters based on transaction type
  if (transactionType === 'transfer' && !toAddress) {
    throw new Error('toAddress is required for transfer transactions');
  }

  if (transactionType === 'contract_call') {
    if (toAddress) {
      console.warn('toAddress is not needed for contract calls, ignoring');
    }
    // Validate contract call fee multiplier
    if (contractCallFeeMultiplier < 0.1 || contractCallFeeMultiplier > 10) {
      throw new Error('contractCallFeeMultiplier must be between 0.1 and 10');
    }
  }

  // Get current balance
  const connection = new Connection(process.env.NEXT_PUBLIC_SOLANA_RPC_URL!);
  const balance = await connection.getBalance(fromPubkey);
  const balanceInLamports = new BigNumber(balance);
  const requestedAmount = new BigNumber(payAmountInNativeDecimals);

  let estimatedFee: BigNumber;
  let rentExemption: BigNumber;

  const accountInfo = await connection.getAccountInfo(fromPubkey);
  if (accountInfo) {
    // Account exists, get rent exemption for current data size
    const minRentExemption = await connection.getMinimumBalanceForRentExemption(
      accountInfo.data.length,
    );
    rentExemption = new BigNumber(minRentExemption);
    console.log('Account data length: ', accountInfo.data.length);
  } else {
    // Account doesn't exist, use minimum for system account
    const minRentExemption =
      await connection.getMinimumBalanceForRentExemption(0);
    rentExemption = new BigNumber(minRentExemption);
    console.log('Account does not exist, using minimum rent exemption');
  }

  if (transactionType === 'transfer') {
    // Transfer logic: estimate fees based on actual transfer transaction
    let toPubkey: PublicKey;
    try {
      toPubkey = new PublicKey(toAddress!);
    } catch {
      throw new Error('Please enter a valid Solana address');
    }

    // Create transaction to estimate fees
    const transferTransaction = new Transaction().add(
      SystemProgram.transfer({
        fromPubkey,
        toPubkey,
        lamports: requestedAmount.integerValue(BigNumber.ROUND_DOWN).toNumber(),
      }),
    );
    transferTransaction.feePayer = fromPubkey;

    // Get latest blockhash
    const { blockhash } = await connection.getLatestBlockhash();
    transferTransaction.recentBlockhash = blockhash;

    // Use getFeeForMessage to get accurate fee estimation
    let feeEstimate: number;
    try {
      const message = transferTransaction.compileMessage();
      const fee = await connection.getFeeForMessage(message);
      feeEstimate = fee?.value || 5000; // Use default if failed to get
    } catch (error) {
      console.warn('Failed to get fee estimate, using default:', error);
      feeEstimate = 5000; // Default 5000 lamports
    }

    // Add safety buffer (10% extra fee)
    estimatedFee = new BigNumber(feeEstimate)
      .times(1.1)
      .integerValue(BigNumber.ROUND_UP);
  } else {
    // Contract call logic: use network base fee with multiplier
    try {
      // Get network base fee by estimating fee for an empty message
      const emptyTransaction = new Transaction();
      emptyTransaction.feePayer = fromPubkey;
      const { blockhash } = await connection.getLatestBlockhash();
      emptyTransaction.recentBlockhash = blockhash;

      const message = emptyTransaction.compileMessage();
      const baseFee = await connection.getFeeForMessage(message);
      const networkBaseFee = baseFee?.value || 5000;

      // Apply multiplier (default 2x)
      estimatedFee = new BigNumber(networkBaseFee)
        .times(contractCallFeeMultiplier)
        .integerValue(BigNumber.ROUND_UP);

      // Contract calls typically don't require rent
      rentExemption = new BigNumber(0);

      console.log(
        `Contract call fee: ${networkBaseFee} × ${contractCallFeeMultiplier} = ${estimatedFee} lamports`,
      );
    } catch (error) {
      console.warn('Failed to get network base fee, using default:', error);
      // Fallback to default fee with multiplier
      estimatedFee = new BigNumber(5000)
        .times(contractCallFeeMultiplier)
        .integerValue(BigNumber.ROUND_UP);
      rentExemption = new BigNumber(0);
    }
  }

  // Calculate total required amount including fees and rent
  const totalRequired = requestedAmount.plus(estimatedFee).plus(rentExemption);

  // Check if balance is sufficient for the complete transaction
  if (balanceInLamports.isLessThan(totalRequired)) {
    // If balance is insufficient, check if user wants to send entire balance
    if (balanceInLamports.isLessThanOrEqualTo(requestedAmount)) {
      // User wants to send entire balance, need to reserve fees and rent
      const maxSendableAmount = balanceInLamports
        .minus(estimatedFee)
        .minus(rentExemption);

      if (maxSendableAmount.isLessThanOrEqualTo(0)) {
        if (transactionType === 'contract_call') {
          throw new Error('Insufficient balance to pay transaction fees');
        } else {
          throw new Error(
            'Insufficient balance to pay transaction fees and account rent',
          );
        }
      }

      // Use maximum sendable amount (balance minus fees and rent)
      const adjustedAmount = maxSendableAmount.integerValue(
        BigNumber.ROUND_DOWN,
      );

      return {
        actualSendableAmountInNativeDecimals: adjustedAmount.toString(),
        actualSendableAmountInNative: adjustedAmount
          .div(10 ** SOL_DECIMALS)
          .toString(),
        canProcess: true,
        isAdjusted: true,
        estimatedFee: estimatedFee.toString(),
        rentExemption: rentExemption.toString(),
        transactionType,
        contractCallFeeMultiplier:
          transactionType === 'contract_call'
            ? contractCallFeeMultiplier
            : undefined,
        totalRequired: totalRequired.toString(),
      };
    } else {
      // User has some balance but not enough for the complete transaction
      // Calculate how much they can actually send with current balance
      const maxSendableWithCurrentBalance = balanceInLamports
        .minus(estimatedFee)
        .minus(rentExemption);

      const actualSendableAmount = maxSendableWithCurrentBalance.isGreaterThan(
        0,
      )
        ? maxSendableWithCurrentBalance.integerValue(BigNumber.ROUND_DOWN)
        : new BigNumber(0);

      return {
        actualSendableAmountInNativeDecimals: actualSendableAmount.toString(),
        actualSendableAmountInNative: actualSendableAmount
          .div(10 ** SOL_DECIMALS)
          .toString(),
        canProcess: true,
        isAdjusted: true,
        estimatedFee: estimatedFee.toString(),
        rentExemption: rentExemption.toString(),
        insufficientAmount: totalRequired.minus(balanceInLamports).toString(),
        requestedAmount: requestedAmount.toString(),
        transactionType,
        contractCallFeeMultiplier:
          transactionType === 'contract_call'
            ? contractCallFeeMultiplier
            : undefined,
        totalRequired: totalRequired.toString(),
      };
    }
  }

  // Balance is sufficient for the complete transaction
  return {
    actualSendableAmountInNativeDecimals: requestedAmount.toString(),
    actualSendableAmountInNative: requestedAmount
      .div(10 ** SOL_DECIMALS)
      .toString(),
    canProcess: true,
    isAdjusted: false,
    estimatedFee: estimatedFee.toString(),
    rentExemption: rentExemption.toString(),
    transactionType,
    contractCallFeeMultiplier:
      transactionType === 'contract_call'
        ? contractCallFeeMultiplier
        : undefined,
    totalRequired: totalRequired.toString(),
  };
}
