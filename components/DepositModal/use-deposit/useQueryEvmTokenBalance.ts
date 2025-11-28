import { AccountToken } from '@/components/ActiveWallet/context/useAccountTokenList';
import { useQueries, UseQueryOptions } from '@tanstack/react-query';
import BigNumber from 'bignumber.js';
import { erc20Abi, formatUnits } from 'viem';
import { usePublicClient } from 'wagmi';

import { useEventCallback } from '@/hooks/use-event-callback';
import { useMemo } from 'react';
import { ChainType } from '../store';
import { getEvmChainId } from './utils';

interface TokenBalanceParams {
  selectedChain: ChainType;
  walletAddress: `0x${string}`;
  contractAddress: `0x${string}`;
  tokenSymbol: string;
  tokenName: string;
}

export const createQueryConfig = (
  selectedChain: ChainType,
  walletAddress: string,
  contractAddress: string,
  tokenSymbol: string,
  tokenName: string,
  publicClient: ReturnType<typeof usePublicClient>,
  {
    enabled = true,
  }: {
    enabled?: boolean;
  } = {},
): UseQueryOptions<
  AccountToken,
  Error,
  AccountToken,
  ['evm-token-balance', TokenBalanceParams]
> => {
  return {
    // eslint-disable-next-line @tanstack/query/exhaustive-deps
    queryKey: [
      'evm-token-balance',
      {
        selectedChain: selectedChain,
        walletAddress: walletAddress as `0x${string}`,
        contractAddress: contractAddress as `0x${string}`,
        tokenSymbol: tokenSymbol,
        tokenName: tokenName,
      },
    ],
    queryFn: async ({ queryKey: [, params] }) => {
      if (!publicClient) throw new Error('PublicClient not ready');

      if (!params?.contractAddress)
        throw new Error('Contract address not available');
      const decimals =
        tokenSymbol === 'HYPE'
          ? 18
          : await publicClient?.readContract({
              address: params.contractAddress,
              abi: erc20Abi,
              functionName: 'decimals',
            });

      const res =
        tokenSymbol === 'HYPE'
          ? await publicClient?.getBalance({ address: params.walletAddress })
          : await publicClient?.readContract({
              address: params.contractAddress,
              abi: erc20Abi,
              functionName: 'balanceOf',
              args: [params.walletAddress as `0x${string}`],
            });
      const balance = new BigNumber(formatUnits(res, decimals)).toFixed(
        4,
        BigNumber.ROUND_DOWN,
      );

      console.log(
        'decimals',
        decimals,
        'balance',
        balance,
        res,
        params.contractAddress,
        params.walletAddress,
      );

      return {
        id: `${selectedChain}-${params.tokenSymbol.toLowerCase()}`,
        address: params.contractAddress,
        name: params.tokenName,
        symbol: params.tokenSymbol,
        chain: selectedChain,
        decimals: decimals,
        displayAmount: balance,
        amountUSD: balance,
        amount: balance,
        usdPrice: 1,
      } as AccountToken;
    },
    enabled: Boolean(publicClient && walletAddress && selectedChain && enabled),
  };
};

export function useQueryEvmTokenBalance(
  walletAddress: string,
  selectedChain: ChainType,
  tokenList?: {
    name?: string | undefined;
    symbol: string;
    imageUrl?: string | undefined;
    address?: string;
    id: string;
  }[],
  {
    enabled = true,
  }: {
    enabled?: boolean;
  } = {},
) {
  const publicClient = usePublicClient({
    chainId: getEvmChainId(selectedChain),
  });
  const { data, isLoading, results } = useQueries({
    combine: (results) => {
      return {
        data: results.map((result) => result.data),
        isLoading: results.some((result) => result.isLoading),
        results: results,
      };
    },
    queries: [
      ...(tokenList || []).map((item) =>
        createQueryConfig(
          selectedChain,
          walletAddress,
          (item as { tokenAddress?: string }).tokenAddress ??
            item.address ??
            '',
          item.symbol ?? '',
          item.name ?? '',
          publicClient,
          {
            enabled,
          },
        ),
      ),
    ],
  });

  const refetch = useEventCallback((tokenAddress?: string) => {
    if (tokenAddress) {
      const result = results.find(
        (result) => result.data?.address === tokenAddress,
      );
      if (result) {
        result.refetch();
      }
    } else {
      results.forEach((result) => result.refetch());
    }
  });

  return useMemo(() => {
    return {
      data,
      isLoading,
      refetch,
    };
  }, [data, isLoading, refetch]);
}
