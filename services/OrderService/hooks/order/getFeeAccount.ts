import { PublicKey, Connection } from '@solana/web3.js';
import { SOLANA_MINT, SOLANA_USDC_MINT } from '@/constants';
import { TokenView } from '../../types';

export const FEE_BPS = 90; // 90 bps = 0.9%

// Referral account from environment variable
const REFERRAL_ACCOUNT =
  process.env.NEXT_PUBLIC_REFERRAL_ACCOUNT ||
  'BCrLvdbRjoovR1rxToxk15SSKRDcMezHc3b2jzySixHg';

// Jupiter Referral Program ID
const REFERRAL_PROGRAM_ID = 'REFER4ZgmyYx9c6He5XfaTMiGfdLwRnkV4RPp9t9iF3';

function calculateFeeAccount(feeMint: string) {
  // Create the referral account public key
  const referralAccount = new PublicKey(REFERRAL_ACCOUNT);

  const [feeAccount] = PublicKey.findProgramAddressSync(
    [
      Buffer.from('referral_ata'), // A string that signifies the account type
      referralAccount.toBuffer(), // The referral account public key
      new PublicKey(feeMint).toBuffer(), // The mint public key
    ],
    new PublicKey(REFERRAL_PROGRAM_ID), // Jupiter Referral Program
  );

  return feeAccount;
}

/**
 * Get the fee account for Jupiter swap fees
 * @param payToken - The token being paid (input token)
 * @param receiveToken - The token being received (output token)
 * @param connection - Solana connection
 * @returns The fee account public key and the mint it's associated with, or null if no SOL/USDC involved
 */
export async function getFeeAccount({
  payToken,
  receiveToken,
  isLimitOrder = false,
}: {
  payToken: TokenView;
  receiveToken: TokenView;
  isLimitOrder: boolean;
}): Promise<{ feeAccount: PublicKey; feeMint: string } | null> {
  // Determine which token to use for fees (SOL or USDC)
  let feeMint: string;
  let feeAccount: PublicKey;

  if (isLimitOrder) {
    if (receiveToken.isSOL) {
      feeMint = SOLANA_MINT;
    } else if (receiveToken.isSolanaUSDC) {
      feeMint = SOLANA_USDC_MINT;
    } else {
      feeMint = receiveToken.address;
      feeAccount = calculateFeeAccount(feeMint);
      if (await isFeeAccountInitialized(feeAccount)) {
        return {
          feeAccount,
          feeMint,
        };
      } else {
        return null;
      }
    }
  } else if (payToken.isSolanaUSDC || receiveToken.isSolanaUSDC) {
    // If either token is USDC, use USDC for fees
    feeMint = SOLANA_USDC_MINT;
  } else if (payToken.isSOL || receiveToken.isSOL) {
    // If either token is SOL, use SOL for fees
    feeMint = SOLANA_MINT;
  } else {
    // Return null if neither SOL nor USDC is involved
    return null;
  }

  // Derive the referral token account using Program Derived Address
  feeAccount = calculateFeeAccount(feeMint);

  return {
    feeAccount,
    feeMint,
  };
}

/**
 * Check if the fee account exists and is initialized
 * @param feeAccount - The fee account public key
 * @param connection - Solana connection
 * @returns true if the account exists and is initialized, false otherwise
 */
export async function isFeeAccountInitialized(
  feeAccount: PublicKey,
): Promise<boolean> {
  try {
    const connection = new Connection(
      process.env.NEXT_PUBLIC_SOLANA_RPC_URL!,
      'confirmed',
    );
    const accountInfo = await connection.getAccountInfo(feeAccount);
    return accountInfo !== null;
  } catch (error) {
    console.error('Error checking fee account:', error);
    return false;
  }
}
