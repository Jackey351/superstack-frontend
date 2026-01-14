import { AccountToken } from '@/components/ActiveWallet/context/useAccountTokenList';
import { atom, useAtom } from 'jotai';

import { SOLANA_USDC_MINT, USD_DECIMALS } from '@/constants';
import USDCIcon from '@/public/usdc.png';

import { AccountTokenChain } from '@/components/ActiveWallet/context/useAccountTokenList';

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
