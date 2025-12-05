import { createContext } from 'react';
import {
  QueryObserverResult,
  RefetchOptions,
  useQuery,
} from '@tanstack/react-query';
import { useDeposit } from '@/components/DepositModal/use-deposit';
import { getCoinbaseOnrampQuote, OnrampQuoteResponse } from '@/api/coinbase';
import { getMoonpayBuyQuote, MoonpayBuyQuoteResponse } from '@/api/moonpay';
import { useTargetChain, ChainType } from '@/components/DepositModal/store';
import { Network, useActiveWallet, useWallet } from 'superstack-wallet-sdk';

export interface CardDepositContextProps {
  coinbaseOnrampQuote: OnrampQuoteResponse | undefined;
  moonpayOnrampQuote: MoonpayBuyQuoteResponse | undefined;
  refetchCoinbaseOnrampQuote: (
    options?: RefetchOptions,
  ) => Promise<QueryObserverResult<OnrampQuoteResponse, Error>>;
  refetchMoonpayOnrampQuote: (
    options?: RefetchOptions,
  ) => Promise<QueryObserverResult<MoonpayBuyQuoteResponse, Error>>;
  isFetchingCoinbaseOnrampQuote: boolean;
  isFetchingMoonpayOnrampQuote: boolean;
}

export const CardDepositContext = createContext<CardDepositContextProps>({
  coinbaseOnrampQuote: undefined,
  moonpayOnrampQuote: undefined,
  refetchCoinbaseOnrampQuote: async () =>
    ({}) as QueryObserverResult<OnrampQuoteResponse, Error>,
  refetchMoonpayOnrampQuote: async () =>
    ({}) as QueryObserverResult<MoonpayBuyQuoteResponse, Error>,
  isFetchingCoinbaseOnrampQuote: false,
  isFetchingMoonpayOnrampQuote: false,
});

export const CardDepositContextProvider = ({
  children,
}: {
  children: React.ReactNode;
}) => {
  const { depositAmount } = useDeposit();
  const [targetChain] = useTargetChain();
  const { wallet } = useActiveWallet();
  const { walletInfo } = useWallet();
  const solanaMainAddress = wallet?.solanaAddress;
  const forward1SolanaAddress = walletInfo?.wallets.find(
    (item) =>
      item.network === Network.Solana && item.wallet_set === 'Forward-1',
  )?.address;

  const {
    data: coinbaseOnrampQuote,
    refetch: refetchCoinbaseOnrampQuote,
    isFetching: isFetchingCoinbaseOnrampQuote,
  } = useQuery({
    queryKey: [
      'quoteCoinbase',
      depositAmount,
      targetChain === ChainType.HYPERCORE ||
      targetChain === ChainType.HYPERCORE_SPOT
        ? forward1SolanaAddress!
        : solanaMainAddress!,
    ],
    queryFn: ({ queryKey: [, depositAmount, address] }) =>
      getCoinbaseOnrampQuote({
        purchase_currency: 'USDC',
        purchase_network: 'solana',
        payment_currency: 'USD',
        payment_method: 'CARD',
        payment_amount: depositAmount,
        country: 'US',
        subdivision: 'CA',
        destination_address: address,
      }),
    staleTime: 0,
    gcTime: 0,
    refetchInterval: 30_000,
    enabled: !!(
      depositAmount &&
      Number(depositAmount) >= 2 &&
      Number(depositAmount) <= 7500
    ),
  });

  const {
    data: moonpayOnrampQuote,
    refetch: refetchMoonpayOnrampQuote,
    isFetching: isFetchingMoonpayOnrampQuote,
  } = useQuery({
    queryKey: [
      'quoteMoonpay',
      depositAmount,
      targetChain === ChainType.HYPERCORE ||
      targetChain === ChainType.HYPERCORE_SPOT
        ? forward1SolanaAddress!
        : solanaMainAddress!,
    ],
    queryFn: ({ queryKey: [, depositAmount, address] }) =>
      getMoonpayBuyQuote({
        currencyCode: 'usdc_sol',
        baseCurrencyCode: 'usd',
        baseCurrencyAmount: depositAmount,
        paymentMethod: 'credit_debit_card',
        walletAddress: address,
        areFeesIncluded: true,
      }),
    staleTime: 0,
    gcTime: 0,
    refetchInterval: 30_000,
    enabled: !!(
      depositAmount &&
      Number(depositAmount) >= 20 &&
      Number(depositAmount) <= 30000
    ),
  });

  return (
    <CardDepositContext.Provider
      value={{
        coinbaseOnrampQuote,
        moonpayOnrampQuote,
        refetchCoinbaseOnrampQuote,
        refetchMoonpayOnrampQuote,
        isFetchingCoinbaseOnrampQuote,
        isFetchingMoonpayOnrampQuote,
      }}
    >
      {children}
    </CardDepositContext.Provider>
  );
};
