import { SOL_DECIMALS, SOLANA_MINT } from '@/constants';
import SOLIcon from '@/public/sol_black_bg.webp';

import { Connection, LAMPORTS_PER_SOL, PublicKey } from '@solana/web3.js';
import { useQuery } from '@tanstack/react-query';
import { useEffect, useState } from 'react';
import {
  AccountToken,
  AccountTokenChain,
} from '../../ActiveWallet/context/useAccountTokenList';
import { useCoinPrice } from '@/hooks/use-coin-price';
import BigNumber from 'bignumber.js';

export const useSolTokenBalance = (address?: string) => {
  const { solToUsdc } = useCoinPrice();

  const [solToken, setSolToken] = useState<AccountToken | null>();
  const { data, isLoading, refetch, isRefetching } = useQuery({
    queryKey: ['sol-balance', address ?? ''],
    queryFn: async () => {
      if (!address) return 0;
      const connection = new Connection(
        process.env.NEXT_PUBLIC_SOLANA_RPC_URL!,
      );
      const balance = await connection.getBalance(new PublicKey(address));
      return balance;
    },
    enabled: !!address,
  });

  useEffect(() => {
    if (data) {
      const balance = (data / LAMPORTS_PER_SOL).toString();
      const sol = {
        address: SOLANA_MINT,
        name: 'Solana',
        symbol: 'SOL',
        decimals: SOL_DECIMALS,
        imageUrl: SOLIcon.src,
        chain: AccountTokenChain.SOLANA,
        displayAmount: balance,
        amountUSD: BigNumber(solToUsdc).times(BigNumber(balance)).toString(),
        amount: balance,
        usdPrice: parseFloat(solToUsdc),
        isHyperPerpsUSDC: false,
        isHyperSpotUSDC: false,
        isSolanaUSDC: false,
        isSOL: true,
        isHYPE: false,
        id: SOLANA_MINT,
      };
      setSolToken(sol);
    }
  }, [data, solToUsdc]);

  return {
    solToken,
    isLoading,
    refetch,
    isRefetching,
  };
};
