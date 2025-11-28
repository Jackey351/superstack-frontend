import { PublicKey, SystemProgram, Transaction } from '@solana/web3.js';
import { useWallet, useConnection } from '@solana/wallet-adapter-react';
import BigNumber from 'bignumber.js';

export const useDepositSol = () => {
  const { publicKey, signTransaction } = useWallet();
  const { connection } = useConnection();
  const depositSol = async (
    toAddress: string,
    payAmountInNativeDecimals: string,
    setDepositStatus?: () => void,
  ) => {
    const fromPubkey = new PublicKey(publicKey!);
    let toPubkey: PublicKey;
    try {
      toPubkey = new PublicKey(toAddress);
    } catch {
      throw new Error('Please enter a valid Solana address');
    }
    const transferTransaction = new Transaction().add(
      SystemProgram.transfer({
        fromPubkey,
        toPubkey,
        lamports: BigNumber(payAmountInNativeDecimals)
          .integerValue(BigNumber.ROUND_DOWN)
          .toNumber(),
      }),
    );
    // recent blockhash
    const recentBlockhash = await connection.getLatestBlockhash();
    transferTransaction.recentBlockhash = recentBlockhash.blockhash;

    transferTransaction.feePayer = fromPubkey;
    const signedTransaction = await signTransaction?.(transferTransaction);
    setDepositStatus?.();
    const txId = await connection.sendRawTransaction(
      signedTransaction!.serialize(),
      {
        maxRetries: 3,
        skipPreflight: false,
      },
    );
    return txId;
  };

  return {
    depositSol,
  };
};
