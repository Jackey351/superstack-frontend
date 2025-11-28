/* eslint-disable @typescript-eslint/no-unused-vars */
import { atom, useAtom } from 'jotai';
import { AccountToken } from '@/components/ActiveWallet/context/useAccountTokenList';
import { useSolTokenBalance } from '../use-deposit/getSolBalance';

import { useGetEvmUsdcBalance } from '../use-deposit/getEvmUsdcBalance';
import { useSolTokenList } from '../use-deposit/useSolTokenList';
import { isEvmChain } from '../use-deposit/utils';
import { useCallback, useEffect, useMemo } from 'react';
import {
  ChainType,
  useActiveWalletAddress,
  useSelectedChain,
  useTargetChain,
  useWalletGeneration,
} from '.';
import { SOLANA_USDC_MINT, USD_DECIMALS } from '@/constants';
import USDCIcon from '@/public/usdc.png';

import { AccountTokenChain } from '@/components/ActiveWallet/context/useAccountTokenList';
import { useSelectedDepositToken } from './useSelectedDepositToken';

const defaultTokenList = [
  {
    address: SOLANA_USDC_MINT,
    name: 'USDC',
    symbol: 'USDC',
    chain: AccountTokenChain.SOLANA,
    decimals: USD_DECIMALS,
    displayAmount: '0',
    amountUSD: '0',
    amount: '0',
    usdPrice: 1,
    imageUrl: USDCIcon.src,
    isHyperPerpsUSDC: false,
    isHyperSpotUSDC: false,
    isSolanaUSDC: true,
    isSOL: false,
    isHYPE: false,
    id: 'DEFAULT_TOKEN',
  },
];

export const tokenListLoadingAtom = atom<boolean>(false);
export const tokenListAtom = atom<AccountToken[]>(defaultTokenList);

// atom for refetch token balance
export const refetchTokenBalanceAtom = atom<(() => void) | null>(null);

// provider
export const useTokenListProvider = () => {
  const [tokenList, setTokenList] = useAtom(tokenListAtom);
  const [, setTokenListLoading] = useAtom(tokenListLoadingAtom);
  const [, setRefetchTokenBalance] = useAtom(refetchTokenBalanceAtom);
  const [selectedToken, setSelectedToken] = useSelectedDepositToken();
  const [activeWalletAddress] = useActiveWalletAddress();
  const [selectedChain] = useSelectedChain();
  const [targetChain] = useTargetChain();
  const [walletGeneration] = useWalletGeneration();
  const {
    solToken,
    refetch: refetchSolToken,
    isLoading: isLoadingSolToken,
  } = useSolTokenBalance(
    selectedChain === ChainType.SOLANA ? activeWalletAddress : undefined,
  );

  // const [selectedTokenId] = useAtom(selectedTokenIdAtom);

  //   const {
  //     solUsdcBalance,
  //     isLoading: isLoadingSolUsdcBalance,
  //     refetch: refetchSolUsdcBalance,
  //   } = useGetSolUsdcBalance(
  //     selectedChain === ChainType.SOLANA ? (activeWalletAddress ?? '') : '',
  //   );

  const {
    evmUsdcBalance,
    isLoading: isLoadingEvmUsdcBalance,
    refetch: refetchEvmUsdcBalance,
  } = useGetEvmUsdcBalance(
    isEvmChain(selectedChain) ? activeWalletAddress : '',
    selectedChain ?? ChainType.ETHEREUM,
  );

  const {
    tokenList: solTokenList,
    isLoading: isLoadingSolTokenList,
    refetch: refetchSolTokenList,
  } = useSolTokenList(
    selectedChain === ChainType.SOLANA ? (activeWalletAddress ?? '') : '',
  );

  const tokenSelectionList = useMemo(() => {
    if (selectedChain === ChainType.SOLANA) {
      let tokenList = [];
      if (targetChain === ChainType.SOLANA) {
        tokenList = [solToken, ...solTokenList].filter(
          Boolean,
        ) as AccountToken[];
      } else {
        tokenList = solTokenList.filter(
          (item) => item.address === SOLANA_USDC_MINT,
        ) as AccountToken[];
      }
      return tokenList;
    }
    return [evmUsdcBalance].filter(Boolean) as AccountToken[];
  }, [evmUsdcBalance, selectedChain, solToken, solTokenList, targetChain]);

  const refetchTokenBalance = useCallback(() => {
    if (selectedChain === ChainType.SOLANA) {
      refetchSolToken();
      if (targetChain === ChainType.SOLANA) {
        refetchSolTokenList();
      }
    } else {
      refetchEvmUsdcBalance();
    }
  }, [
    selectedChain,
    refetchEvmUsdcBalance,
    refetchSolToken,
    refetchSolTokenList,
    targetChain,
  ]);

  const sortedTokenList = useMemo(() => {
    return [...tokenSelectionList].sort(
      (a, b) =>
        Number(b.amountUSD) - Number(a.amountUSD) ||
        a.name.localeCompare(b.name),
    );
  }, [tokenSelectionList]);

  useEffect(() => {
    setTokenList(sortedTokenList);
  }, [sortedTokenList, setTokenList]);

  // Set default token if none selected, using wallet generation to prevent race conditions
  // useEffect(() => {
  //   if (
  //     tokenList.length > 0 &&
  //     (!selectedToken || selectedToken.id === 'DEFAULT_TOKEN') &&
  //     activeWalletAddress
  //   ) {
  //     // Capture current generation and address when effect runs
  //     const currentGeneration = walletGeneration;
  //     const currentAddress = activeWalletAddress;

  //     // Use setTimeout to ensure this runs after any pending state updates
  //     const timeoutId = setTimeout(() => {
  //       // Only set token if both generation and address haven't changed
  //       // This prevents setting tokens from old wallet data
  //       if (
  //         currentGeneration === walletGeneration &&
  //         currentAddress === activeWalletAddress &&
  //         tokenList.length > 0 && // Double check tokenList still has items
  //         (!selectedToken || selectedToken.id === 'DEFAULT_TOKEN') // Double check no token was selected in the meantime
  //       ) {
  //         setSelectedToken(tokenList[0].symbol);
  //       }
  //     }, 0);

  //     return () => clearTimeout(timeoutId);
  //   } else if (tokenList.length > 0 && selectedTokenId) {
  //     const token = tokenList.find((t) => t.id === selectedTokenId);
  //     if (token && token.displayAmount !== selectedToken?.displayAmount) {
  //       setSelectedToken(token.symbol);
  //     }
  //   } else if (tokenList.length > 0 && selectedToken) {
  //     const token = tokenList.find((t) => t.id === selectedToken.id);
  //     if (token && token.displayAmount !== selectedToken?.displayAmount) {
  //       setSelectedToken(token.symbol);
  //     }
  //   } else if (tokenList.length === 0) {
  //     setSelectedToken(defaultTokenList[0].symbol);
  //   }
  // }, [
  //   tokenList,
  //   selectedToken,
  //   setSelectedToken,
  //   walletGeneration,
  //   activeWalletAddress,
  //   selectedTokenId,
  // ]);

  // 设置loading状态
  const isLoadTokenBalance =
    isLoadingEvmUsdcBalance || isLoadingSolTokenList || isLoadingSolToken;

  // 更新loading状态
  useEffect(() => {
    setTokenListLoading(isLoadTokenBalance);
  }, [isLoadTokenBalance, setTokenListLoading]);

  // 将refetch函数存储到atom中，供其他组件使用
  useEffect(() => {
    setRefetchTokenBalance(() => refetchTokenBalance);
  }, [refetchTokenBalance, setRefetchTokenBalance]);

  return {
    refetchTokenBalance,
  };
};
// consumer
export const useTokenListData = () => {
  const [tokenList] = useAtom(tokenListAtom);
  const [isLoadTokenBalance] = useAtom(tokenListLoadingAtom);
  const [refetchTokenBalance] = useAtom(refetchTokenBalanceAtom);

  return {
    tokenList,
    isLoadTokenBalance,
    refetchTokenBalance,
  };
};
