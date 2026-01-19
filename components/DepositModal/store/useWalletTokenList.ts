import { AccountToken } from '@/components/ActiveWallet/context/useAccountTokenList';
import { atom, useAtomValue, useSetAtom } from 'jotai';
import { useCallback, useEffect, useMemo } from 'react';
import { useGetSolUsdcBalance } from '../use-deposit/getSolUsdcBalance';
import { useQueryEvmTokenBalance } from '../use-deposit/useQueryEvmTokenBalance';
import { isEvmChain } from '../use-deposit/utils';
import { ChainType } from './chainConfig';
import {
  selectedTokenListAtom,
  useActiveWalletAddress,
  useSelectedChain,
} from './store';
import { hyperEVMTokenAddressMap } from '@/components/ActiveWallet/context/tokenPresets';

export const walletTokenListAtom = atom<
  (AccountToken & {
    id: string;
    type: string;
  })[]
>([]);

export const useWalletTokenList = ({
  enabled = true,
}: {
  enabled?: boolean;
} = {}) => {
  const setWalletTokenList = useSetAtom(walletTokenListAtom);
  const tokenList = useAtomValue(selectedTokenListAtom);
  const [selectedChain] = useSelectedChain();
  const [activeWalletAddress] = useActiveWalletAddress();

  const {
    solUsdcBalance,
    isLoading: isLoadingSolUsdcBalance,
    refetch: refetchSolUsdcBalance,
  } = useGetSolUsdcBalance(
    selectedChain === ChainType.SOLANA ? (activeWalletAddress ?? '') : '',
    {
      enabled: enabled && selectedChain === ChainType.SOLANA,
    },
  );

  const {
    data: evmTokenBalanceList,
    isLoading: isLoadingEvmUsdcBalance,
    refetch: refetchEvmUsdcBalance,
  } = useQueryEvmTokenBalance(
    isEvmChain(selectedChain) ? activeWalletAddress : '',
    selectedChain ?? ChainType.ETHEREUM,
    tokenList?.filter((token) => token.type !== 'hyperunit' && token.address),
    {
      enabled: enabled && isEvmChain(selectedChain),
    },
  );
  const data = useMemo(() => {
    if (!tokenList) return [];
    return tokenList
      ?.filter((token) => token.type !== 'hyperunit')
      .map((token) => {
        let balance = '0';
        let decimals = undefined;
        let address = '';
        if (token.id === 'solana-usdc' && selectedChain === token.chain) {
          balance = solUsdcBalance?.amount ?? '0';
          decimals = solUsdcBalance?.decimals ?? 0;
          address = solUsdcBalance?.address ?? '';
        }

        let rest;
        if (isEvmChain(selectedChain) && selectedChain === token.chain) {
          const evmTokenBalance = evmTokenBalanceList?.find(
            (evmTokenBalance) =>
              evmTokenBalance?.address ===
              (token.address ??
                (token as { tokenAddress?: string }).tokenAddress),
          );
          if (evmTokenBalance && token.symbol === evmTokenBalance?.symbol) {
            balance = evmTokenBalance?.amount ?? '0';
            decimals = evmTokenBalance?.decimals ?? 0;
            address = evmTokenBalance?.address ?? '';
          }

          const hyperEVMToken =
            hyperEVMTokenAddressMap[
              token.symbol as keyof typeof hyperEVMTokenAddressMap
            ];

          if (hyperEVMToken) {
            const { hypercoreAddress: _address, ..._rest } = hyperEVMToken;
            address = _address;
            rest = _rest;
          }
        }
        return {
          id: token.id,
          type: token.type,
          address: address,
          name: token.name ?? '',
          symbol: token.symbol,
          decimals: decimals ?? 0,
          displayAmount: balance,
          amountUSD: balance,
          amount: balance,
          usdPrice: 1,
          imageUrl: token.imageUrl,
          isHyperPerpsUSDC: false,
          isHyperSpotUSDC: false,
          isSolanaUSDC: true,
          isSOL: false,
          isHYPE: false,
          ...rest,
        } as AccountToken & { id: string; type: string };
      });
  }, [evmTokenBalanceList, solUsdcBalance, tokenList, selectedChain]);
  const refetch = useCallback(() => {
    if (selectedChain === ChainType.SOLANA) {
      return refetchSolUsdcBalance();
    } else if (isEvmChain(selectedChain)) {
      refetchEvmUsdcBalance();
    }
  }, [selectedChain, refetchEvmUsdcBalance, refetchSolUsdcBalance]);

  useEffect(() => {
    setWalletTokenList(data as (AccountToken & { id: string; type: string })[]);
  }, [data, setWalletTokenList]);

  return useMemo(
    () => ({
      data,
      isLoading: isLoadingSolUsdcBalance || isLoadingEvmUsdcBalance,
      refetch,
    }),
    [data, isLoadingSolUsdcBalance, isLoadingEvmUsdcBalance, refetch],
  );
};
