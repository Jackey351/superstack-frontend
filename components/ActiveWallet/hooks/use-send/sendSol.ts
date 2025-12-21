import {
  PublicKey,
  SystemProgram,
  Transaction,
  Connection,
} from '@solana/web3.js';
import { WalletClient } from 'superstack-wallet-sdk';
import BigNumber from 'bignumber.js';

export async function sendSol({
  wallet,
  fromAddress,
  toAddress,
  payAmountInNativeDecimals,
}: {
  wallet: WalletClient;
  fromAddress: string;
  toAddress: string;
  payAmountInNativeDecimals: string;
}) {
  const fromPubkey = new PublicKey(fromAddress);
  let toPubkey: PublicKey;
  try {
    toPubkey = new PublicKey(toAddress);
  } catch {
    throw new Error('Please enter a valid Solana address');
  }

  // Get current balance
  const connection = new Connection(process.env.NEXT_PUBLIC_SOLANA_RPC_URL!);
  const balance = await connection.getBalance(fromPubkey);
  const balanceInLamports = new BigNumber(balance);
  const requestedAmount = new BigNumber(payAmountInNativeDecimals);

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
  let estimatedFee: number;
  try {
    const message = transferTransaction.compileMessage();
    const fee = await connection.getFeeForMessage(message);
    estimatedFee = fee?.value || 5000; // Use default if failed to get
  } catch (error) {
    console.warn('Failed to get fee estimate, using default:', error);
    estimatedFee = 5000; // Default 5000 lamports
  }

  // Add safety buffer (10% extra fee)
  const feeWithBuffer = new BigNumber(estimatedFee)
    .times(1.1)
    .integerValue(BigNumber.ROUND_UP);

  // Get account info to determine rent exemption
  const accountInfo = await connection.getAccountInfo(fromPubkey);
  let rentExemption: BigNumber;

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

  // Check if balance is sufficient (including fees and rent)
  const totalRequired = requestedAmount.plus(feeWithBuffer);
  if (balanceInLamports.isLessThan(totalRequired)) {
    // If balance is insufficient, check if user wants to send entire balance
    if (balanceInLamports.isLessThanOrEqualTo(requestedAmount)) {
      // User wants to send entire balance, need to reserve fees and rent
      const maxSendableAmount = balanceInLamports
        .minus(feeWithBuffer)
        .minus(rentExemption);
      if (maxSendableAmount.isLessThanOrEqualTo(0)) {
        throw new Error(
          'Insufficient balance to pay transaction fees and account rent',
        );
      }

      // Use maximum sendable amount (balance minus fees and rent)
      const adjustedAmount = maxSendableAmount.integerValue(
        BigNumber.ROUND_DOWN,
      );

      // Recreate transaction
      const adjustedTransaction = new Transaction().add(
        SystemProgram.transfer({
          fromPubkey,
          toPubkey,
          lamports: adjustedAmount.toNumber(),
        }),
      );
      adjustedTransaction.feePayer = fromPubkey;
      adjustedTransaction.recentBlockhash = blockhash;

      const signedTransaction = await wallet.signSolanaTransaction(
        adjustedTransaction,
        fromAddress,
      );
      const txId = await wallet.sendSolanaTransaction(
        signedTransaction.serialize(),
      );
      return txId;
    } else {
      throw new Error('Insufficient balance');
    }
  }

  // Normal case: sufficient balance
  const signedTransaction = await wallet.signSolanaTransaction(
    transferTransaction,
    fromAddress,
  );
  const txId = await wallet.sendSolanaTransaction(
    signedTransaction.serialize(),
  );
  return txId;
}
