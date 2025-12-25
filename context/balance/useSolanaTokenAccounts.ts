import { TOKEN_PROGRAM_ID } from '@solana/spl-token';
import {
  ParsedAccountData,
  AccountInfo,
  PublicKey,
  Connection,
} from '@solana/web3.js';
import { useQuery } from '@tanstack/react-query';
import { useActiveWallet } from '@/context/wallet';
import { isEqual } from 'lodash-es';
import { useEffect, useState } from 'react';

export function useSolanaTokenAccounts() {
  const { wallet } = useActiveWallet();
  const [solanaTokenAccounts, setSolanaTokenAccounts] = useState<
    Array<{
      pubkey: PublicKey;
      account: AccountInfo<ParsedAccountData>;
    }>
  >([]);

  const { data: tokenAccountsRes = [] } = useQuery({
    queryKey: ['solana-token-accounts', wallet?.solanaAddress ?? ''],
    initialData: [] as Array<{
      pubkey: PublicKey;
      account: AccountInfo<ParsedAccountData>;
    }>,
    queryFn: ({ queryKey: [, solanaAddress] }) => {
      if (!solanaAddress) return [];
      const connection = new Connection(
        process.env.NEXT_PUBLIC_SOLANA_RPC_URL!,
        'confirmed',
      );
      const owner = new PublicKey(solanaAddress);
      return connection
        .getParsedTokenAccountsByOwner(owner, {
          programId: TOKEN_PROGRAM_ID,
        })
        .then((res) => res.value);
    },
    enabled: !!wallet?.solanaAddress && false,
    // refetchInterval: 10000,
  });

  useEffect(() => {
    setSolanaTokenAccounts((prev) => {
      if (isEqual(prev, tokenAccountsRes)) return prev;
      return tokenAccountsRes;
    });
  }, [tokenAccountsRes]);

  return {
    solanaTokenAccounts,
  };
}
