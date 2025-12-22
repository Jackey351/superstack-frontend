import { Connection, PublicKey, Transaction } from '@solana/web3.js';
import { WalletClient } from 'superstack-wallet-sdk';
import * as splToken from '@solana/spl-token';
import BigNumber from 'bignumber.js';

export async function sendSolToken({
  wallet,
  tokenMintAddress,
  fromAddress,
  toAddress,
  payAmountInNativeDecimals,
  decimals,
}: {
  wallet: WalletClient;
  tokenMintAddress: string;
  fromAddress: string;
  toAddress: string;
  payAmountInNativeDecimals: string;
  decimals: number;
}) {
  const fromPubkey = new PublicKey(fromAddress);
  let toPubkey: PublicKey;
  try {
    toPubkey = new PublicKey(toAddress);
  } catch {
    throw new Error('Please enter a valid Solana address');
  }

  const mintAddress = new PublicKey(tokenMintAddress);

  const connection = new Connection(process.env.NEXT_PUBLIC_SOLANA_RPC_URL!);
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
    toTokenAccountInfo = await connection.getAccountInfo(toTokenAccountAddress);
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

  transaction.feePayer = fromPubkey;

  const signedTransaction = await wallet.signSolanaTransaction(
    transaction,
    fromAddress,
  );
  const txId = await wallet.sendSolanaTransaction(
    signedTransaction.serialize(),
  );

  return txId;
}
