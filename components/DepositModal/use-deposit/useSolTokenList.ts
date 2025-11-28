import { batchFetchTokenMetadata, TokenMetadata } from '@/api/metadata';
import { TOKEN_PROGRAM_ID } from '@solana/spl-token';
import {
  AccountInfo,
  ParsedAccountData,
  Connection,
  PublicKey,
} from '@solana/web3.js';
import { useQuery } from '@tanstack/react-query';
import { useEffect, useState } from 'react';
import { isEqual } from 'lodash-es';
import { AccountToken } from '@/components/ActiveWallet/context/useAccountTokenList';
import BigNumber from 'bignumber.js';
import { ParsedTokenAccount } from '@/components/ActiveWallet/context/useAccountTokenList';
import { AccountTokenChain } from '@/components/ActiveWallet/context/useAccountTokenList';

export function useSolTokenList(solanaAddress: string) {
  const [tokenAccounts, setTokenAccounts] = useState<
    Array<{
      pubkey: PublicKey;
      account: AccountInfo<ParsedAccountData>;
    }>
  >([]);
  const [tokenInfoList, setTokenInfoList] = useState<TokenMetadata[]>([]);
  const [tokenList, setTokenList] = useState<AccountToken[]>([]);

  const {
    data: tokenAccountsRes = [],
    isLoading: isLoadingTokenAccounts,
    refetch: refetchTokenAccounts,
  } = useQuery({
    queryKey: ['custom-solana-token-accounts', solanaAddress ?? ''],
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
    enabled: !!solanaAddress,
    refetchInterval: 10000,
  });

  const { data: tokenInfoListRes = [] } = useQuery({
    queryKey: [
      'token-metadata-list',
      tokenAccounts.map(
        (tokenAccount) => tokenAccount.account.data.parsed.info.mint,
      ),
    ],
    queryFn: ({ queryKey: [, mintList] }) => {
      if (!mintList) return [];
      return batchFetchTokenMetadata(mintList);
    },
    enabled: tokenAccounts.length > 0,
  });

  useEffect(() => {
    setTokenAccounts((prev) => {
      if (isEqual(prev, tokenAccountsRes)) return prev;
      return tokenAccountsRes;
    });
  }, [tokenAccountsRes]);
  useEffect(() => {
    setTokenInfoList((prev) => {
      if (isEqual(prev, tokenInfoListRes)) return prev;
      return tokenInfoListRes;
    });
  }, [tokenInfoListRes]);

  useEffect(() => {
    if (tokenAccounts.length > 0 && tokenInfoList.length > 0) {
      setTokenList(
        tokenAccounts
          .filter((tokenAccount) => {
            const parsedTokenAccount = tokenAccount.account.data
              .parsed as ParsedTokenAccount;
            return parsedTokenAccount.info.tokenAmount.amount !== '0';
          })
          .map((tokenAccount) => {
            const parsedTokenAccount = tokenAccount.account.data
              .parsed as ParsedTokenAccount;
            const tokenInfo = tokenInfoList.find(
              (tokenInfo) => tokenInfo.mint === parsedTokenAccount.info.mint,
            );
            const usdAmount = BigNumber(tokenInfo?.usd_price ?? 0)
              .times(parsedTokenAccount.info.tokenAmount.uiAmount)
              .toString();
            return {
              address: parsedTokenAccount.info.mint,
              name: tokenInfo?.name ?? parsedTokenAccount.info.mint,
              symbol: tokenInfo?.symbol ?? parsedTokenAccount.info.mint,
              decimals: parsedTokenAccount.info.tokenAmount.decimals,
              displayAmount: parsedTokenAccount.info.tokenAmount.uiAmountString,
              amountUSD: usdAmount === 'NaN' ? '0' : usdAmount,
              imageUrl: tokenInfo?.image ?? '',
              amount: parsedTokenAccount.info.tokenAmount.amount,
              usdPrice: tokenInfo?.usd_price ?? 1,
              chain: AccountTokenChain.SOLANA,
              isHyperPerpsUSDC: false,
              isHyperSpotUSDC: false,
              isSolanaUSDC: false,
              isSOL: false,
              isHYPE: false,
              id: parsedTokenAccount.info.mint,
            };
          }),
      );
    }
  }, [tokenAccounts, tokenInfoList]);

  return {
    tokenList,
    isLoading: isLoadingTokenAccounts,
    refetch: refetchTokenAccounts,
  };
}
