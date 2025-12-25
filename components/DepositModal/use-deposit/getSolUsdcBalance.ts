import {
  AccountToken,
  AccountTokenChain,
} from '@/components/ActiveWallet/context/useAccountTokenList';
import USDCIcon from '@/public/usdc.png';

import { USD_DECIMALS, SOLANA_USDC_MINT } from '@/constants';
import { getAssociatedTokenAddress } from '@solana/spl-token';
import { Connection, PublicKey } from '@solana/web3.js';
import { useCallback, useEffect, useState } from 'react';

export function useGetSolUsdcBalance(
  address: string,
  {
    enabled = true,
  }: {
    enabled?: boolean;
  } = {},
) {
  const [isLoading, setIsLoading] = useState(false);
  const [solUsdcBalance, setSolUsdcBalance] = useState<AccountToken | null>(
    null,
  );

  const getSolUsdcBalance = useCallback(async () => {
    setIsLoading(true);
    const connection = new Connection(process.env.NEXT_PUBLIC_SOLANA_RPC_URL!);

    let initialBalance = '0';
    if (address) {
      try {
        const tokenAccountAddress = await getAssociatedTokenAddress(
          new PublicKey(SOLANA_USDC_MINT),
          new PublicKey(address),
        );
        const tokenAccountInfo =
          await connection.getTokenAccountBalance(tokenAccountAddress);
        initialBalance = tokenAccountInfo.value.uiAmountString || '0';
      } catch (_error) {
        initialBalance = '0';
      }
    }
    const sol = {
      address: SOLANA_USDC_MINT,
      name: 'USDC',
      symbol: 'USDC',
      chain: AccountTokenChain.SOLANA,
      decimals: USD_DECIMALS,
      displayAmount: initialBalance,
      amountUSD: initialBalance,
      amount: initialBalance,
      usdPrice: 1,
      imageUrl: USDCIcon.src,
      isHyperPerpsUSDC: false,
      isHyperSpotUSDC: false,
      isSolanaUSDC: true,
      isSOL: false,
      isHYPE: false,
      id: SOLANA_USDC_MINT,
    };
    setSolUsdcBalance(sol);
    setIsLoading(false);
    return sol;
  }, [address]);

  useEffect(() => {
    // not support solana
    if (enabled && false) {
      getSolUsdcBalance();
    }
  }, [address, getSolUsdcBalance, enabled]);

  return { solUsdcBalance, isLoading, refetch: getSolUsdcBalance };
}
