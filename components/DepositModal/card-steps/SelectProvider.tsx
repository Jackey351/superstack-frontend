import React, { JSX, useEffect, useRef, useState } from 'react';
import {
  useDepositStep,
  DepositStep,
  useUserSelectedProviderName,
} from '../store';
import { atom, useAtom } from 'jotai';
import CoinbaseIcon from '@/public/wallet/coinbase.svg';
import MoonpayIcon from '@/public/wallet/moonpay.svg';
import { useTranslations } from 'next-intl';
import { useDeposit } from '../use-deposit';
import { useCardDeposit } from '@/hooks/use-card-deposit';

export interface CardProvider {
  icon: JSX.Element;
  name: string;
  usdcAmount: string;
  usdAmount: string;
  quoteCurrencyPrice?: number;
}
export const defaultProviderList = [
  {
    icon: <MoonpayIcon className="size-8" />,
    name: 'Moonpay',
    usdcAmount: '',
    usdAmount: '',
    quoteCurrencyPrice: 1,
  },
  {
    icon: <CoinbaseIcon className="size-8" />,
    name: 'Coinbase',
    usdcAmount: '',
    usdAmount: '',
  },
];

export const defaultProviderListAtom =
  atom<CardProvider[]>(defaultProviderList);

const SelectProvider = () => {
  const t = useTranslations();
  const [providerList, setProviderList] = useAtom(defaultProviderListAtom);
  const providerListUpdatedRef = useRef<CardProvider[]>(defaultProviderList);
  const [, setUserSelectedProviderName] = useUserSelectedProviderName();
  const [, setDepositStep] = useDepositStep();
  const [countdown, setCountdown] = useState(30);
  const { depositAmount } = useDeposit();
  const {
    coinbaseOnrampQuote,
    moonpayOnrampQuote,
    refetchCoinbaseOnrampQuote,
    refetchMoonpayOnrampQuote,
  } = useCardDeposit();
  // const { wallet } = useActiveWallet();
  // const [targetChain] = useTargetChain();
  // const solanaMainAddress = wallet?.solanaAddress;
  // const forwardSolanaAddress = wallet?.forwardSolanaAddress;

  const handleRefreshQuote = () => {
    setCountdown(30);
    if (
      depositAmount &&
      Number(depositAmount) >= 2 &&
      Number(depositAmount) <= 7500
    ) {
      refetchCoinbaseOnrampQuote();
    }

    if (
      depositAmount &&
      Number(depositAmount) >= 20 &&
      Number(depositAmount) <= 30000
    ) {
      refetchMoonpayOnrampQuote();
    }
  };

  // const { data: coinbaseOnrampQuote, refetch: refetchCoinbaseOnrampQuote } =
  //   useQuery({
  //     queryKey: [
  //       'quoteCoinbase',
  //       depositAmount,
  //       targetChain === ChainType.HYPERCORE ||
  //       targetChain === ChainType.HYPERCORE_SPOT
  //         ? forwardSolanaAddress!
  //         : solanaMainAddress!,
  //     ],
  //     queryFn: ({ queryKey: [, depositAmount, address] }) =>
  //       getCoinbaseOnrampQuote({
  //         purchase_currency: 'USDC',
  //         purchase_network: 'solana',
  //         payment_currency: 'USD',
  //         payment_method: 'CARD',
  //         payment_amount: depositAmount,
  //         country: 'US',
  //         subdivision: 'CA',
  //         destination_address: address,
  //       }),
  //     enabled: !!(
  //       depositAmount &&
  //       Number(depositAmount) >= 2 &&
  //       Number(depositAmount) <= 7500
  //     ),
  //   });

  // const { data: moonpayOnrampQuote, refetch: refetchMoonpayOnrampQuote } =
  //   useQuery({
  //     queryKey: [
  //       'quoteMoonpay',
  //       depositAmount,
  //       targetChain === ChainType.HYPERCORE ||
  //       targetChain === ChainType.HYPERCORE_SPOT
  //         ? forwardSolanaAddress!
  //         : solanaMainAddress!,
  //     ],
  //     queryFn: ({ queryKey: [, depositAmount, address] }) =>
  //       getMoonpayBuyQuote({
  //         currencyCode: 'usdc_sol',
  //         baseCurrencyCode: 'usd',
  //         baseCurrencyAmount: depositAmount,
  //         paymentMethod: 'credit_debit_card',
  //         walletAddress: address,
  //         areFeesIncluded: true,
  //       }),
  //     enabled: !!(
  //       depositAmount &&
  //       Number(depositAmount) >= 20 &&
  //       Number(depositAmount) <= 30000
  //     ),
  //   });

  useEffect(() => {
    const timer = setInterval(() => {
      setCountdown((prev) => (prev > 0 ? prev - 1 : 30));
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    if (countdown === 0) {
      if (
        depositAmount &&
        Number(depositAmount) >= 2 &&
        Number(depositAmount) <= 7500
      ) {
        refetchCoinbaseOnrampQuote();
      }

      if (
        depositAmount &&
        Number(depositAmount) >= 20 &&
        Number(depositAmount) <= 30000
      ) {
        refetchMoonpayOnrampQuote();
      }
    }
  }, [
    countdown,
    depositAmount,
    refetchCoinbaseOnrampQuote,
    refetchMoonpayOnrampQuote,
  ]);

  useEffect(() => {
    if (depositAmount) {
      // if (Number(depositAmount) > 7500) {
      //   setProviderList(
      //     providerListUpdatedRef.current.filter(
      //       (provider) => provider.name === 'Moonpay',
      //     ),
      //   );
      // } else if (Number(depositAmount) >= 2 && Number(depositAmount) < 20) {
      //   setProviderList(
      //     providerListUpdatedRef.current.filter(
      //       (provider) => provider.name === 'Coinbase',
      //     ),
      //   );
      // } else {
      setProviderList(providerListUpdatedRef.current);
      // }
    } else {
      setProviderList(defaultProviderList);
    }
  }, [setProviderList, depositAmount]);

  useEffect(() => {
    if (coinbaseOnrampQuote && depositAmount) {
      const providerListUpdated = providerListUpdatedRef.current.map(
        (item: CardProvider) => {
          if (item.name === 'Coinbase') {
            return {
              ...item,
              usdcAmount: coinbaseOnrampQuote.purchase_amount.value,
              usdAmount: coinbaseOnrampQuote.payment_subtotal.value,
            };
          }
          return item;
        },
      );
      providerListUpdatedRef.current = providerListUpdated;
      // if (Number(depositAmount) > 7500) {
      //   setProviderList(
      //     providerListUpdated.filter((provider) => provider.name === 'Moonpay'),
      //   );
      // } else if (Number(depositAmount) >= 2 && Number(depositAmount) < 20) {
      //   setProviderList(
      //     providerListUpdated.filter(
      //       (provider) => provider.name === 'Coinbase',
      //     ),
      //   );
      // } else {
      setProviderList(
        providerListUpdated,
        // .filter((item: CardProvider) => {
        //   if (item.name === 'Moonpay' && !item.usdcAmount) {
        //     return false;
        //   }
        //   return true;
        // }),
      );
      // }
    }
  }, [setProviderList, coinbaseOnrampQuote, depositAmount]);

  useEffect(() => {
    if (moonpayOnrampQuote && depositAmount) {
      const providerListUpdated = providerListUpdatedRef.current.map(
        (item: CardProvider) => {
          if (item.name === 'Moonpay') {
            return {
              ...item,
              usdcAmount: String(moonpayOnrampQuote.quoteCurrencyAmount),
              usdAmount: (
                moonpayOnrampQuote.quoteCurrencyAmount *
                moonpayOnrampQuote.quoteCurrencyPrice
              ).toLocaleString(undefined, {
                minimumFractionDigits: 0,
                maximumFractionDigits: 2,
              }),
            };
          }
          return item;
        },
      );
      providerListUpdatedRef.current = providerListUpdated;
      // if (Number(depositAmount) > 7500) {
      //   setProviderList(
      //     providerListUpdated.filter((provider) => provider.name === 'Moonpay'),
      //   );
      // } else if (Number(depositAmount) >= 2 && Number(depositAmount) < 20) {
      //   setProviderList(
      //     providerListUpdated.filter(
      //       (provider) => provider.name === 'Coinbase',
      //     ),
      //   );
      // } else {
      setProviderList(
        providerListUpdated.filter((item: CardProvider) => {
          if (item.name === 'Coinbase' && !item.usdcAmount) {
            return false;
          }
          return true;
        }),
      );
      // }
    }
  }, [setProviderList, moonpayOnrampQuote, depositAmount]);

  const handleSelect = (name: string) => {
    setDepositStep(DepositStep.CARD_DEPOSIT);
    setUserSelectedProviderName(name);
  };

  return (
    <div className="flex h-[387px] w-full flex-1 flex-col overflow-hidden">
      <div className="flex flex-1 flex-col overflow-hidden">
        <div className="mt-2 flex flex-col items-center gap-0 overflow-y-auto">
          {providerList.map((provider, index) => (
            <div
              key={index}
              className="flex w-full cursor-pointer items-center justify-between px-4 py-2 text-right"
              onClick={() => handleSelect(provider.name)}
            >
              <div className="flex items-center gap-3">
                {provider.icon}
                <div className="text-sm text-slate-50">{provider.name}</div>
              </div>
              {provider.usdcAmount && provider.usdAmount ? (
                <div>
                  <div className="text-sm leading-4 text-slate-50">
                    {provider.usdcAmount} USDC
                  </div>
                  <div className="mt-1 text-sm leading-4 text-slate-500">
                    ~${provider.usdAmount}
                  </div>
                </div>
              ) : (
                <span className="text-sm text-slate-500">–</span>
              )}
            </div>
          ))}
        </div>
        {depositAmount &&
          Number(depositAmount) >= 2 &&
          Number(depositAmount) <= 30000 && (
            <div
              className="mt-3 cursor-pointer px-4 text-xs text-slate-400"
              onClick={handleRefreshQuote}
            >
              {t('New Quote:')} 0:{countdown.toString().padStart(2, '0')}
            </div>
          )}
      </div>
    </div>
  );
};

export default SelectProvider;
