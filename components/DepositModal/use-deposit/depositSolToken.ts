import { PublicKey, Transaction } from '@solana/web3.js';
import { useWallet, useConnection } from '@solana/wallet-adapter-react';
import * as splToken from '@solana/spl-token';
import BigNumber from 'bignumber.js';
import { useCallback } from 'react';

export const useDepositSolToken = () => {
  const { publicKey, signTransaction } = useWallet();
  const { connection } = useConnection();
  const depositSolToken = useCallback(
    async (
      toAddress: string,
      tokenMintAddress: string,
      payAmountInNativeDecimals: string,
      decimals: number,
      setDepositStatus?: () => void,
    ) => {
      if (!publicKey) {
        throw new Error('Please connect your wallet');
      }
      const fromPubkey = new PublicKey(publicKey);
      let toPubkey: PublicKey;
      try {
        toPubkey = new PublicKey(toAddress);
      } catch {
        throw new Error('Please enter a valid Solana address');
      }

      const mintAddress = new PublicKey(tokenMintAddress);

      const transaction = new Transaction();

      const fromTokenAccountAddress = await splToken.getAssociatedTokenAddress(
        mintAddress,
        fromPubkey,
      );

      let fromTokenAccountInfo;
      try {
        fromTokenAccountInfo = await connection.getAccountInfo(
          fromTokenAccountAddress,
        );
      } catch (error) {
        console.error("Error checking sender's account:", error);
      }

      if (!fromTokenAccountInfo) {
        transaction.add(
          splToken.createAssociatedTokenAccountInstruction(
            fromPubkey,
            fromTokenAccountAddress,
            fromPubkey,
            mintAddress,
          ),
        );
      }

      const toTokenAccountAddress = await splToken.getAssociatedTokenAddress(
        mintAddress,
        toPubkey,
      );

      let toTokenAccountInfo;
      try {
        toTokenAccountInfo = await connection.getAccountInfo(
          toTokenAccountAddress,
        );
      } catch (error) {
        console.error("Error checking recipient's account:", error);
      }

      if (!toTokenAccountInfo) {
        transaction.add(
          splToken.createAssociatedTokenAccountInstruction(
            fromPubkey,
            toTokenAccountAddress,
            toPubkey,
            mintAddress,
          ),
        );
      }

      const transferAmount = BigNumber(payAmountInNativeDecimals)
        .integerValue(BigNumber.ROUND_DOWN)
        .toNumber();

      transaction.add(
        splToken.createTransferCheckedInstruction(
          fromTokenAccountAddress,
          mintAddress,
          toTokenAccountAddress,
          fromPubkey,
          transferAmount,
          decimals,
        ),
      );

      // recent blockhash
      const recentBlockhash = await connection.getLatestBlockhash();
      transaction.recentBlockhash = recentBlockhash.blockhash;

      transaction.feePayer = fromPubkey;

      const signedTransaction = await signTransaction?.(transaction);
      setDepositStatus?.();
      const txId = await connection.sendRawTransaction(
        signedTransaction!.serialize(),
        {
          maxRetries: 3,
          skipPreflight: false,
        },
      );

      return txId;
    },
    [publicKey, signTransaction, connection],
  );

  return {
    depositSolToken,
  };
};
