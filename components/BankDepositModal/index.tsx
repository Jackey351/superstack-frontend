import { Button } from '@/components/ui/button';
// import { SelectChain } from './SelectChain';
// import CoinbaseIcon from '@/public/wallet/coinbase.svg';
// import MoonpayIcon from '@/public/wallet/moonpay.svg';

// import { useState } from 'react';
// import { fetchCoinbaseToken } from '@/api/buyToken';
import { useActiveWallet } from 'superstack-wallet-sdk';
// import {
//   getOnrampBuyUrl,
//   GetOnrampUrlWithSessionTokenParams,
// } from '@coinbase/onchainkit/fund';
import IconBankTransfer from '@/public/icon-bank-transfer.svg';
import IconCardTransfer from '@/public/icon-card-transfer.svg';
// import IconWireTransfer from '@/public/icon-wire-transfer.svg';
import { ArrowRight } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useTranslations } from 'next-intl';
import {
  DepositStep,
  useDepositStep,
  // useTargetChain,
  // ChainType,
  // useBridgeStep,
  // BridgeStep,
} from '../DepositModal/store';
import { IS_PROD_ENV, IS_UAT_ENV } from '@/constants';
import { toast } from 'sonner';
// import { useMoonPay } from '@/context/moonpay';

const BankDepositModal = () => {
  const t = useTranslations();
  const { wallet } = useActiveWallet();
  // const [loadingIndex, setLoadingIndex] = useState<number | undefined>(
  //   undefined,
  // );
  const forwardSolanaAddress = wallet?.forwardSolanaAddress;
  // const solanaMainAddress = wallet?.solanaAddress;
  const [, setDepositStep] = useDepositStep();
  // const [, setBridgeStep] = useBridgeStep();
  // const [targetChain] = useTargetChain();
  // const { setIsVisible, setWalletAddress } = useMoonPay();
  // const handleCoinbaseOnramp = async (index: number) => {
  //   if (!forwardSolanaAddress || !solanaMainAddress) return;
  //   try {
  //     setLoadingIndex(index);
  //     const token = await fetchCoinbaseToken(
  //       targetChain === ChainType.HYPERCORE ||
  //         targetChain === ChainType.HYPERCORE_SPOT
  //         ? forwardSolanaAddress
  //         : solanaMainAddress,
  //       'USDC',
  //     );
  //     if (token) {
  //       const partnerUserId = wallet?.id + '_' + Date.now();
  //       const params: GetOnrampUrlWithSessionTokenParams = {
  //         sessionToken: token,
  //         redirectUrl: window.location.href,
  //         partnerUserId,
  //       };
  //       const onrampBuyUrl = getOnrampBuyUrl(params);
  //       const width = 600;
  //       const height = 800;
  //       const left = Math.round((window.screen.width - width) / 2);
  //       const top = Math.round((window.screen.height - height) / 2);
  //       window.open(
  //         onrampBuyUrl,
  //         '_blank',
  //         [
  //           `width=${width}`,
  //           `height=${height}`,
  //           `left=${left}`,
  //           `top=${top}`,
  //         ].join(','),
  //       );
  //     }
  //   } catch (error) {
  //     console.error('Failed to connect to Coinbase:', error);
  //     return null;
  //   } finally {
  //     setLoadingIndex(undefined);
  //   }
  // };

  const handleCardTransfer = () => {
    setDepositStep(DepositStep.CARD_DEPOSIT);
  };
  const handleBankTransfer = async () => {
    if (!forwardSolanaAddress) return;
    if (IS_PROD_ENV || IS_UAT_ENV) {
      toast.warning('Coming soon');
    } else {
      // setBridgeStep(BridgeStep.LOADING);
      setDepositStep(DepositStep.BRIDGE);
    }
  };
  // const onCloseOverlay = async () => {
  //   setIsVisible(false);
  // };
  // const handleMoonpayOnramp = async () => {
  //   if (!forwardSolanaAddress || !solanaMainAddress) return;
  //   // Set up mutation observer to detect when moonpay overlay is removed
  //   const observer = new MutationObserver((mutations) => {
  //     mutations.forEach((mutation) => {
  //       mutation.removedNodes.forEach((node) => {
  //         if (
  //           node instanceof HTMLElement &&
  //           node.classList.contains('moonpay-widget__overlay-container')
  //         ) {
  //           onCloseOverlay();
  //           observer.disconnect();
  //         }
  //       });
  //     });
  //   });

  //   // Start observing the document body for removed nodes
  //   observer.observe(document.body, {
  //     childList: true,
  //     subtree: true,
  //   });

  //   setWalletAddress(
  //     targetChain === ChainType.HYPERCORE ||
  //       targetChain === ChainType.HYPERCORE_SPOT
  //       ? forwardSolanaAddress
  //       : solanaMainAddress,
  //   );
  //   setIsVisible(true);
  // };

  const DepositOptions = [
    // {
    //   id: 'coinbase',
    //   name: t('Coinbase'),
    //   icon: <CoinbaseIcon className="size-5" />,
    //   onClick: (index: number) => handleCoinbaseOnramp(index),
    //   disabled: false,
    // },
    // {
    //   id: 'moonpay',
    //   name: t('Moonpay'),
    //   icon: <MoonpayIcon className="size-5" />,
    //   onClick: () => handleMoonpayOnramp(),
    //   disabled: false,
    // },
    {
      id: 'card',
      name: t('Debit/Credit Card'),
      icon: <IconCardTransfer className="size-7" />,
      onClick: () => handleCardTransfer(),
      disabled: false,
    },
    {
      id: 'bank',
      name: t('Bank Transfer'),
      icon: <IconBankTransfer className="size-7" />,
      onClick: () => handleBankTransfer(),
      disabled: IS_PROD_ENV || IS_UAT_ENV,
    },
    // {
    //   id: 'wire',
    //   name: t('Bank Transfer'),
    //   icon: <IconWireTransfer className="size-5" />,
    //   onClick: () => handleBankTransfer(),
    //   disabled: IS_PROD_ENV,
    // },
  ];

  return (
    <div className="flex flex-col">
      {/* <div className="flex flex-col gap-4 p-4 pb-0">
        <SelectChain />
      </div> */}
      {/* <div className="bg-white-200 my-4 h-[1px] w-full"></div> */}
      <div className="flex flex-col gap-2 px-4 py-4">
        {DepositOptions.map((item) => {
          return (
            <Button
              key={item.id}
              variant="ghost"
              className={cn(
                'group bg-white-300 border-white-100 relative flex h-12 w-full items-center justify-between rounded-lg border px-3 hover:bg-white/8',
              )}
              onClick={() => item.onClick()}
              disabled={item.disabled}
            >
              <div className="flex w-full items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  {item.icon}
                  <span className="text-base text-slate-50">{item.name}</span>
                </div>
                {item.disabled && (
                  <span className="text-[15px] text-slate-400">
                    {t('Coming soon')}
                  </span>
                )}
              </div>
              <div className="flex items-center gap-2">
                {/* {loadingIndex === index ? (
                  <Loader2 className="text-brand-primary absolute top-1/2 right-3 size-5 -translate-y-1/2 animate-spin" />
                ) : ( */}
                <ArrowRight className="text-brand-primary absolute top-1/2 right-3 size-5 translate-x-2 -translate-y-1/2 transform opacity-0 transition-all duration-100 ease-out group-hover:translate-x-0 group-hover:opacity-100" />
                {/* )} */}
              </div>
            </Button>
          );
        })}
      </div>
    </div>
  );
};
export default BankDepositModal;
