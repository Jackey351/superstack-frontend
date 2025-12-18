'use client';

import React, { FC, useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Network, useActiveWallet, useWallet } from 'superstack-wallet-sdk';
import { useTranslations } from 'next-intl';

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  useTargetChain,
  useDepositStep,
  ChainType,
  useSelectedProviderName,
  useUserSelectedProviderName,
} from '../store';
import WalletAvatar from '@/components/ActiveWallet/components/WalletAvatar';

import HyperliquidIcon from '@/components/HyperliquidIcon';
import { useDeposit } from '../use-deposit';
import AmountInput from '@/components/ActiveWallet/routes/Send/AmountInput';
import SelectedProvider from './SelectedProvider';
import { defaultProviderList } from './SelectProvider';
import { useMoonPay } from '@/context/moonpay';
import { Loader2 } from 'lucide-react';
import { useCardDeposit } from '@/hooks/use-card-deposit';
import { IS_PROD_ENV } from '@/constants';

const CardDeposit: FC = () => {
  const t = useTranslations();
  const [selectedProviderName, setSelectedProviderName] =
    useSelectedProviderName();
  const [userSelectedProviderName, setUserSelectedProviderName] =
    useUserSelectedProviderName();
  const [targetChain, setTargetChain] = useTargetChain();
  const [_depositStep] = useDepositStep();
  const { wallet } = useActiveWallet();
  const { walletInfo } = useWallet();
  const [showBestPrice, setShowBestPrice] = useState(false);

  const hyperCoreAddress = wallet?.ethereumAddress;
  const solanaMainAddress = wallet?.solanaAddress;
  const forward1SolanaAddress = walletInfo?.wallets.find(
    (item) =>
      item.network === Network.Solana && item.wallet_set === 'Forward-1',
  )?.address;

  const [isLoading, setIsLoading] = useState<boolean>(false);
  const { setIsVisible, setWalletAddress, setBaseCurrencyAmount } =
    useMoonPay();
  const {
    coinbaseOnrampQuote,
    moonpayOnrampQuote,
    isFetchingCoinbaseOnrampQuote,
    isFetchingMoonpayOnrampQuote,
  } = useCardDeposit();
  const finalSelectedProviderName =
    userSelectedProviderName || selectedProviderName;

  const {
    depositAmount,
    currentEditing,
    form,
    handleChangeAmount,
    handleSwitchEditing,
    handleClickMax,
  } = useDeposit();

  const handleDeposit = () => {
    if (finalSelectedProviderName === 'Coinbase') {
      handleCoinbaseOnramp();
    } else {
      handleMoonpayOnramp();
    }
  };

  // const { data: coinbaseOnrampQuote } = useQuery({
  //   queryKey: [
  //     'quoteCoinbase',
  //     depositAmount,
  //     targetChain === ChainType.HYPERCORE ||
  //     targetChain === ChainType.HYPERCORE_SPOT
  //       ? forward1SolanaAddress!
  //       : solanaMainAddress!,
  //   ],
  //   queryFn: ({ queryKey: [, depositAmount, address] }) =>
  //     getCoinbaseOnrampQuote({
  //       purchase_currency: 'USDC',
  //       purchase_network: 'solana',
  //       payment_currency: 'USD',
  //       payment_method: 'CARD',
  //       payment_amount: depositAmount,
  //       country: 'US',
  //       subdivision: 'CA',
  //       destination_address: address,
  //     }),
  //   staleTime: 0,
  //   gcTime: 0,
  //   refetchInterval: 30_000,
  //   enabled: !!(
  //     depositAmount &&
  //     Number(depositAmount) >= 2 &&
  //     Number(depositAmount) <= 7500
  //   ),
  // });

  // const { data: moonpayOnrampQuote } = useQuery({
  //   queryKey: [
  //     'quoteMoonpay',
  //     depositAmount,
  //     targetChain === ChainType.HYPERCORE ||
  //     targetChain === ChainType.HYPERCORE_SPOT
  //       ? forward1SolanaAddress!
  //       : solanaMainAddress!,
  //   ],
  //   queryFn: ({ queryKey: [, depositAmount, address] }) =>
  //     getMoonpayBuyQuote({
  //       currencyCode: 'usdc_sol',
  //       baseCurrencyCode: 'usd',
  //       baseCurrencyAmount: depositAmount,
  //       paymentMethod: 'credit_debit_card',
  //       walletAddress: address,
  //       areFeesIncluded: true,
  //     }),
  //   staleTime: 0,
  //   gcTime: 0,
  //   refetchInterval: 30_000,
  //   enabled: !!(
  //     depositAmount &&
  //     Number(depositAmount) >= 20 &&
  //     Number(depositAmount) <= 30000
  //   ),
  // });

  useEffect(() => {
    if (isFetchingCoinbaseOnrampQuote || isFetchingMoonpayOnrampQuote) {
      return;
    }

    if (!depositAmount) {
      setSelectedProviderName('Moonpay');
      setShowBestPrice(false);
    }

    if (
      depositAmount &&
      (Number(depositAmount) > 30000 || Number(depositAmount) < 2)
    ) {
      setSelectedProviderName('Moonpay');
      // setUserSelectedProviderName('Coinbase');
      setShowBestPrice(false);
      return;
    }

    if (depositAmount && Number(depositAmount) > 7500) {
      setSelectedProviderName('Moonpay');
      // setUserSelectedProviderName('Moonpay');
      setShowBestPrice(!!moonpayOnrampQuote);
      return;
    }

    if (
      depositAmount &&
      Number(depositAmount) >= 2 &&
      Number(depositAmount) < 20
    ) {
      // setSelectedProviderName('Moonpay');
      setSelectedProviderName(IS_PROD_ENV ? 'Moonpay' : 'Coinbase');
      // // setUserSelectedProviderName('Coinbase');
      // setShowBestPrice(!!coinbaseOnrampQuote);
      return;
    }

    if (
      !userSelectedProviderName &&
      ((coinbaseOnrampQuote && !moonpayOnrampQuote) ||
        (!coinbaseOnrampQuote && moonpayOnrampQuote))
    ) {
      setShowBestPrice(true);
    }

    if (coinbaseOnrampQuote && moonpayOnrampQuote) {
      if (
        Number(coinbaseOnrampQuote.purchase_amount.value) >=
        moonpayOnrampQuote.quoteCurrencyAmount
      ) {
        // setSelectedProviderName('Moonpay');
        setSelectedProviderName(IS_PROD_ENV ? 'Moonpay' : 'Coinbase');

        // if (!userSelectedProviderName) {
        //   setShowBestPrice(true);
        // } else {
        //   setShowBestPrice(userSelectedProviderName === 'Coinbase');
        // }
      } else {
        setSelectedProviderName('Moonpay');
        if (!userSelectedProviderName) {
          setShowBestPrice(true);
        } else {
          setShowBestPrice(userSelectedProviderName === 'Moonpay');
        }
      }
    }
  }, [
    coinbaseOnrampQuote,
    depositAmount,
    isFetchingCoinbaseOnrampQuote,
    isFetchingMoonpayOnrampQuote,
    moonpayOnrampQuote,
    selectedProviderName,
    setSelectedProviderName,
    setUserSelectedProviderName,
    userSelectedProviderName,
  ]);

  // console.log({ coinbaseOnrampQuote });
  // useQuery({
  //   queryKey: ['quoteMoonpay'],
  //   queryFn: () => fetchQuote('moonpay'),
  //   refetchInterval: 30_000,
  //   enabled: depositAmount && Number(depositAmount) > 0,
  // });
  // useEffect(() => {
  //   if (depositAmount && Number(depositAmount) > 0) {
  //     getCoinbaseOnrampQuote({
  //       purchase_currency: 'USDC',
  //       purchase_network: 'solana',
  //       payment_currency: 'USD',
  //       payment_method: 'CARD',
  //       payment_amount: depositAmount,
  //       country: 'US',
  //       subdivision: 'CA',
  //     }).then((res) => {
  //       console.log(res);
  //     });
  //   }
  // }, [depositAmount]);

  const handleCoinbaseOnramp = async () => {
    if (
      !forward1SolanaAddress ||
      !solanaMainAddress ||
      !coinbaseOnrampQuote?.onramp_url
    )
      return;
    try {
      setIsLoading(true);
      // const token = await fetchCoinbaseToken(
      //   targetChain === ChainType.HYPERCORE ||
      //     targetChain === ChainType.HYPERCORE_SPOT
      //     ? forward1SolanaAddress
      //     : solanaMainAddress,
      //   'USDC',
      // );
      // if (token) {

      // const partnerUserId = wallet?.id + '_' + Date.now();
      // const params: GetOnrampUrlWithSessionTokenParams = {
      //   sessionToken: token,
      //   redirectUrl: window.location.href,
      //   partnerUserId,
      //   presetFiatAmount: Number(depositAmount),
      // };
      // const onrampBuyUrl = getOnrampBuyUrl(params);
      const width = 600;
      const height = 800;
      const left = Math.round((window.screen.width - width) / 2);
      const top = Math.round((window.screen.height - height) / 2);
      window.open(
        coinbaseOnrampQuote?.onramp_url,
        '_blank',
        [
          `width=${width}`,
          `height=${height}`,
          `left=${left}`,
          `top=${top}`,
        ].join(','),
      );
      // }
    } catch (error) {
      console.error('Failed to connect to Coinbase:', error);
      return null;
    } finally {
      setIsLoading(false);
    }
  };

  const onCloseOverlay = async () => {
    setIsVisible(false);
  };
  const handleMoonpayOnramp = async () => {
    if (!forward1SolanaAddress || !solanaMainAddress) return;
    // Set up mutation observer to detect when moonpay overlay is removed
    const observer = new MutationObserver((mutations) => {
      mutations.forEach((mutation) => {
        mutation.removedNodes.forEach((node) => {
          if (
            node instanceof HTMLElement &&
            node.classList.contains('moonpay-widget__overlay-container')
          ) {
            onCloseOverlay();
            observer.disconnect();
          }
        });
      });
    });

    // Start observing the document body for removed nodes
    observer.observe(document.body, {
      childList: true,
      subtree: true,
    });

    setWalletAddress(
      targetChain === ChainType.HYPERCORE ||
        targetChain === ChainType.HYPERCORE_SPOT
        ? forward1SolanaAddress
        : solanaMainAddress,
    );
    setBaseCurrencyAmount(depositAmount);
    setIsVisible(true);
  };

  const ToChainOptions = [
    {
      id: ChainType.HYPERCORE,
      name: 'HyperCore (Perps)',
      icon: <HyperliquidIcon className="size-4" />,
    },
    {
      id: ChainType.HYPERCORE_SPOT,
      name: 'HyperCore (Crypto)',
      icon: <HyperliquidIcon className="size-4" />,
    },
  ];

  const selectedToChain = ToChainOptions.find(
    (option) => option.id === targetChain,
  );

  const selectedProvider = defaultProviderList.find(
    (provider) => provider.name === finalSelectedProviderName,
  )!;

  const formatAddress = (address: string) => {
    if (!address) return '';
    return `${address.slice(0, 5)}...${address.slice(-4)}`;
  };

  return (
    <div className="flex flex-col gap-4 p-4">
      {/* Amount Input Section */}
      <div className="flex h-28 flex-col items-center justify-center gap-4">
        <AmountInput
          form={form}
          handleChangeAmount={handleChangeAmount}
          handleClickMax={handleClickMax}
          currentEditing={currentEditing}
          handleSwitchEditing={handleSwitchEditing}
          showSencondLine={false}
          tokenSymbol={'USDC'}
        />
      </div>
      {/* Token Selection */}
      <div className="w-full space-y-4">
        <SelectedProvider
          selectedProvider={selectedProvider}
          showBestPrice={showBestPrice}
        />
      </div>
      {/* receiver address */}
      <div className="flex items-center gap-2">
        <div className="flex flex-1 flex-col gap-2">
          <div className="flex items-center justify-between text-xs text-slate-500">
            <label className="">{t('Receiver (My Account)')}</label>
          </div>

          <Select
            value={targetChain || ChainType.HYPERCORE}
            onValueChange={(value) => setTargetChain(value as ChainType)}
          >
            <SelectTrigger className="border-white-100 bg-white-300 h-14! w-full flex-1 items-center! hover:bg-white/8">
              <SelectValue>
                <div className="flex h-full flex-col items-start justify-center text-sm">
                  {targetChain && (
                    <div className="flex items-center gap-1">
                      {selectedToChain?.icon}
                      <span>{selectedToChain?.name}</span>
                    </div>
                  )}
                </div>
              </SelectValue>
            </SelectTrigger>
            <SelectContent className="border-white-100 backdrop-blur-[50px]">
              {ToChainOptions.map((chain) => (
                <SelectItem
                  key={chain.id}
                  value={chain.id}
                  className="flex h-10! items-center!"
                >
                  <div className="flex items-center gap-2">
                    {chain.icon}
                    <div className="flex flex-col items-start">
                      <span className="text-[15px]">{chain.name}</span>
                    </div>
                  </div>
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="flex flex-1 flex-col gap-2">
          <div className="flex items-center justify-between text-xs text-slate-500">
            <label className="opacity-0">{t('To')}</label>
          </div>
          <div className="border-white-100 flex h-12 items-center gap-3 rounded-lg border bg-black/40 p-3">
            <div className="flex-1">
              <span className="flex items-center gap-1 gap-2 text-sm text-white">
                <WalletAvatar className="size-5" />
                {formatAddress(
                  targetChain === ChainType.HYPERCORE ||
                    targetChain === ChainType.HYPERCORE_SPOT
                    ? (hyperCoreAddress ?? '')
                    : (wallet?.solanaAddress ?? ''),
                )}
              </span>
            </div>
          </div>
        </div>
      </div>
      <Button
        onClick={handleDeposit}
        disabled={
          finalSelectedProviderName === 'Coinbase'
            ? !coinbaseOnrampQuote?.onramp_url ||
              (depositAmount
                ? Number(depositAmount) < 2 || Number(depositAmount) > 7500
                : true)
            : depositAmount
              ? Number(depositAmount) < 20 || Number(depositAmount) > 30000
              : true
        }
        className="bg-brand-primary/80 hover:bg-brand-primary flex h-10 w-full items-center rounded-full text-white disabled:opacity-50"
      >
        {isLoading && <Loader2 className="size-4 animate-spin text-white" />}
        {t(
          Number(depositAmount) > 0 && Number(depositAmount) < 20
            ? 'Amount too small'
            : Number(depositAmount) > 30000
              ? 'Amount too big'
              : 'Deposit',
        )}
      </Button>
    </div>
  );
};

export default CardDeposit;
