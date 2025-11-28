import { ReferralProvider } from '@jup-ag/referral-sdk';
import {
  Connection,
  Keypair,
  PublicKey,
  sendAndConfirmTransaction,
} from '@solana/web3.js';
import bs58 from 'bs58';

async function main({
  payerPrivateKey,
  referralAccountAddress,
  mintAccountAddress,
}: {
  payerPrivateKey: string;
  referralAccountAddress: string;
  mintAccountAddress: string;
}) {
  const connection = new Connection('https://api.mainnet-beta.solana.com');
  const provider = new ReferralProvider(connection);
  const payerWallet = Keypair.fromSecretKey(bs58.decode(payerPrivateKey));

  const { tx, referralTokenAccountPubKey } =
    await provider.initializeReferralTokenAccount({
      payerPubKey: payerWallet.publicKey,
      referralAccountPubKey: new PublicKey(referralAccountAddress),
      mint: new PublicKey(mintAccountAddress),
    });

  const referralTokenAccount = await connection.getAccountInfo(
    referralTokenAccountPubKey,
  );

  // Attempt to initialize a token account
  if (!referralTokenAccount) {
    const signature = await sendAndConfirmTransaction(connection, tx, [
      payerWallet,
    ]);
    console.log({
      signature,
      referralTokenAccountPubKey: referralTokenAccountPubKey.toBase58(),
    });

    // Since initialized, it will carry on
  } else {
    console.log(
      `referralTokenAccount ${referralTokenAccountPubKey.toBase58()} for mint ${mintAccountAddress} already exists`,
    );
  }

  const feeAccount = referralTokenAccountPubKey;
  console.log(feeAccount);
}

main({
  payerPrivateKey: bs58.encode(Keypair.generate().secretKey),
  referralAccountAddress: '3SPJiBcvMeaunYCVogoWKn25CARrion1ebToNyLEFb8s',
  mintAccountAddress: 'DezXAZ8z7PnrnRJjz3wXBoRgixCa6xjnB7YaB1pPB263',
}).catch(console.error);
