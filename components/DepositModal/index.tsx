'use client';

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import {
  useDepositStep,
  useResetDepositModal,
  DepositStep,
  useSelectedChain,
  useActiveWalletAddress,
  useConnectedWalletType,
  useNoahStep,
  NoahStep,
  useWalletGeneration,
  useBridgeStep,
  BridgeStep,
  ChainType,
  // useUserSelectedProviderName,
} from './store';
import WalletSelection from './WalletSelection';
import Deposit from './Deposit';
import { ArrowLeft } from 'lucide-react';
import { useEffect, useCallback, useRef, useState } from 'react';
import { useWallet as useSolanaWallet } from '@solana/wallet-adapter-react';
import { useAccount, useDisconnect } from 'wagmi';
import { SelectNetwork } from './SelectNetwork';
import { useMemo } from 'react';
import { DepositFrom } from './DepositFrom';
import Noah from './Noah';
// import { useCoinbaseOfframpListener } from '../WithdrawToModal/coinbaseOfframpListener';
import { useTranslations } from 'next-intl';
import { QrCode } from './QrCode';
import dynamic from 'next/dynamic';
import SelectToken from './SelectToken';
import { motion, AnimatePresence } from 'framer-motion';
import { useAtom } from 'jotai';
import { tokenListAtom } from './store/useTokenList';
import Bridge from './Bridge';
import CardDeposit from './card-steps/CardDeposit';
import SelectProvider from './card-steps/SelectProvider';
import { useSelectedDepositToken } from './store/useSelectedDepositToken';
import { useQuery } from '@tanstack/react-query';
import {
  BankWithdrawStatus,
  useBankWithdrawStatus,
  useTimeout,
  useWithdrawStep,
  WithdrawStep,
  WithdrawToBankAccountSteps,
} from '../WithdrawToModal/store';
import { getBridgeKYCLinks, getTransferDetail } from '@/api/bridge.xyz';
import { useCWI } from '@/hooks/use-cwi';
import SelectNetworkV2 from './SelectNetworkV2';
// import { useDeposit } from './use-deposit';
import { IS_PROD_ENV } from '@/constants';

const MoonPayProvider = dynamic(
  () => import('@moonpay/moonpay-react').then((mod) => mod.MoonPayProvider),
  {
    ssr: false,
  },
);
interface DepositModalProps {
  trigger: React.ReactNode;
}

const DepositModal = ({ trigger }: DepositModalProps) => {
  const t = useTranslations();
  const [isOpen, setIsOpen] = useState(false);

  const [currentStep, setDepositStep] = useDepositStep();
  const [noahStep, setNoahStep] = useNoahStep();
  const [bridgeStep, setBridgeStep] = useBridgeStep();
  const resetModal = useResetDepositModal();
  const isInitialRender = useRef(true);
  const [selectedChain] = useSelectedChain();
  const { publicKey, disconnect: disconnectSolana } = useSolanaWallet();
  const { address: wagmiAddress } = useAccount();
  const [activeWalletAddress, setActiveWalletAddress] =
    useActiveWalletAddress();
  const [, setConnectedWalletType] = useConnectedWalletType();
  const { disconnect } = useDisconnect();
  const [, setSelectedToken] = useSelectedDepositToken();
  const [, setWalletGeneration] = useWalletGeneration();
  const [, setTokenList] = useAtom(tokenListAtom);
  // const [indicatorTop, setIndicatorTop] = useState(0);
  const [, setBankWithdrawStatus] = useBankWithdrawStatus();
  const [, setTimeoutAtom] = useTimeout();
  const { step } = useWithdrawStep();
  const { customerId, withdrawId, setCustomerId, setWithdrawId, updateCWI } =
    useCWI();
  // const { depositAmount } = useDeposit();
  // const [, setUserSelectedProviderName] = useUserSelectedProviderName();

  const { data: KYCLinks } = useQuery({
    queryKey: ['bridge-KYCLinks', customerId!],
    queryFn: ({ queryKey: [, id] }) => getBridgeKYCLinks(id),
    enabled:
      !!customerId &&
      ((isOpen && currentStep === DepositStep.DEPOSIT_FROM) || !isOpen),
    staleTime: 0,
    gcTime: 0,
  });

  const isKYCNotStartedOrIncomplete =
    KYCLinks?.kyc_status === 'not_started' ||
    KYCLinks?.kyc_status === 'incomplete';

  const { data: withdrawDetail } = useQuery({
    queryKey: ['bridge-transferDetail', withdrawId!],
    queryFn: ({ queryKey: [, id] }) => getTransferDetail(id),
    enabled:
      !!withdrawId &&
      step !== WithdrawToBankAccountSteps?.indexOf(WithdrawStep.SET_AMOUNT),
    staleTime: 0,
    gcTime: 0,
    refetchInterval: (latestData) =>
      latestData.state.data?.state === 'awaiting_funds' ||
      latestData.state.data?.state === 'in_review' ||
      latestData.state.data?.state === 'funds_received' ||
      latestData.state.data?.state === 'payment_submitted'
        ? 5000
        : false,
  });

  useEffect(() => {
    if (withdrawDetail?.state === 'payment_processed') {
      setBankWithdrawStatus({
        status: BankWithdrawStatus.COMPLETED,
        amount:
          withdrawDetail?.source_deposit_instructions.amount ||
          withdrawDetail?.amount,
        token: 'USDC',
        currentStep: 2,
        totalSteps: 2,
      });
      const timeout = setTimeout(() => {
        setBankWithdrawStatus({
          status: BankWithdrawStatus.IDLE,
        });
      }, 5000);
      setWithdrawId(undefined);
      setTimeoutAtom(timeout);
    }
  }, [
    setWithdrawId,
    withdrawDetail?.state,
    setBankWithdrawStatus,
    setTimeoutAtom,
    withdrawDetail?.source_deposit_instructions.amount,
    withdrawDetail?.amount,
  ]);

  useEffect(() => {
    if (
      isKYCNotStartedOrIncomplete &&
      ((isOpen && currentStep === DepositStep.DEPOSIT_FROM) || !isOpen)
    ) {
      setCustomerId(undefined);
      updateCWI({ customer_id: '' });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentStep, isOpen, setCustomerId]);

  const handleOpenChange = (open: boolean) => {
    setIsOpen(open);
    if (!open) {
      setTimeout(() => {
        resetModal();
      }, 200); // Delay matches the dialog dismiss animation duration to avoid visible step transition when closing
      isInitialRender.current = true; // Reset for next time modal opens
    } else {
      // Modal is opening, mark as initial render
      isInitialRender.current = true;
    }
  };
  // useEffect(() => {
  //   console.log({ isOpen });
  //   if (!isOpen) {
  //     setBridgeStep(BridgeStep.LOADING);
  //   }
  // }, [isOpen, setBridgeStep]);

  // useEffect(() => {
  //   console.log({ currentStep });
  //   if (currentStep === DepositStep.DEPOSIT_FROM_FIAT) {
  //     setBridgeStep(BridgeStep.LOADING);
  //   }
  // }, [currentStep, setBridgeStep]);

  const dialogRef = useRef<HTMLDivElement>(null);

  // useEffect(() => {
  //   if (isOpen && dialogRef.current && currentStep === DepositStep.DEPOSIT) {
  //     setTimeout(() => {
  //       const dialogTop = dialogRef.current?.getBoundingClientRect().top;
  //       setIndicatorTop(dialogTop ? dialogTop - 64 : 0);
  //     }, 500);
  //   }
  // }, [isOpen, dialogRef.current, currentStep]);

  useEffect(() => {
    const closeDepositModal = () => {
      setIsOpen(false);
    };
    window.addEventListener('close-deposit-modal', closeDepositModal);
    return () => {
      window.removeEventListener('close-deposit-modal', closeDepositModal);
    };
  }, []);

  // useCoinbaseOfframpListener();  // hide offramp for now

  useEffect(() => {
    let newAddress = '';

    if (isOpen && publicKey && selectedChain === ChainType.SOLANA) {
      newAddress = publicKey.toString();
    } else if (isOpen && wagmiAddress && selectedChain !== ChainType.SOLANA) {
      newAddress = wagmiAddress;
    }

    // Only update if address actually changed
    if (isOpen && newAddress && newAddress !== activeWalletAddress) {
      setActiveWalletAddress(newAddress);
      setWalletGeneration((prev) => prev + 1); // Only increment when address changes
    }
  }, [
    isOpen,
    publicKey,
    wagmiAddress,
    selectedChain,
    activeWalletAddress,
    setActiveWalletAddress,
    setWalletGeneration,
  ]);

  const clearStateRef = useRef(() => {});
  const clearState = useCallback(() => {
    if (wagmiAddress) {
      disconnect();
    }
    if (publicKey) {
      disconnectSolana();
    }
    setSelectedToken('');
    setTokenList([]);
    setActiveWalletAddress('');
    setBridgeStep(null);
  }, [
    wagmiAddress,
    publicKey,
    setSelectedToken,
    setTokenList,
    setActiveWalletAddress,
    setBridgeStep,
    disconnect,
    disconnectSolana,
  ]);

  useEffect(() => {
    clearStateRef.current = clearState;
  }, [clearState]);

  useEffect(() => {
    return () => {
      if (!isOpen) {
        clearStateRef.current();
      }
    };
  }, [isOpen]);

  useEffect(() => {
    if (currentStep === DepositStep.DEPOSIT_FROM) {
      setBridgeStep(null);
    } else if (currentStep === DepositStep.BRIDGE) {
      // setBridgeStep(BridgeStep.LOADING);
    }
  }, [currentStep, setBridgeStep]);

  // Track step changes to disable initial render flag
  useEffect(() => {
    if (isOpen && currentStep !== DepositStep.DEPOSIT_FROM) {
      isInitialRender.current = false;
    }
  }, [currentStep, isOpen]);

  const Header = useMemo(() => {
    let title = '';
    switch (currentStep) {
      case DepositStep.DEPOSIT_FROM:
        title = t('Deposit');
        break;
      case DepositStep.SELECT_NETWORK_V2:
        title = t('Select Network');
        break;
      case DepositStep.SELECT_NETWORK:
        title = t('Select Network');
        break;
      case DepositStep.WALLET_SELECTION:
        title = t('Crypto Deposit');
        break;
      case DepositStep.DEPOSIT:
        title = t('Set Amount');
        break;
      case DepositStep.QRCODE:
        title = t('QR Code');
        break;
      case DepositStep.CARD_DEPOSIT:
        title = t('Card Deposit');
        break;
      case DepositStep.SELECT_PROVIDER:
        title = t('Select Provider');
        break;
      case DepositStep.NOAH:
        if (noahStep === NoahStep.ONBOARDING) {
          title = t('Onboarding');
        } else if (noahStep === NoahStep.VIRTUAL_BANK_ACCOUNTS) {
          title = t('Virtual Bank Accounts');
        }
        break;
      case DepositStep.BRIDGE:
        if (bridgeStep === BridgeStep.START) {
          title = t('Start');
        } else if (bridgeStep === BridgeStep.BASE_INFO) {
          title = t('Personal Details');
        } else if (bridgeStep === BridgeStep.ONBOARDING) {
          title = t('Onboarding');
        } else if (
          bridgeStep === BridgeStep.LOADING ||
          bridgeStep === BridgeStep.VERIFY_IDENTITY
        ) {
          title = t('Verify Identity');
        } else if (bridgeStep === BridgeStep.CHOOSE_METHOD) {
          title = t('Choose Method');
        } else if (bridgeStep === BridgeStep.VIRTUAL_BANK_ACCOUNTS) {
          title = t('Virtual Bank Accounts');
        }
        break;
      default:
        title = t('Deposit');
        break;
    }
    return <span className="mx-auto text-base font-normal">{title}</span>;
  }, [bridgeStep, currentStep, noahStep, t]);

  const handleBack = useCallback(() => {
    disconnect();
    disconnectSolana();
    // Mark as not initial render since we're navigating
    isInitialRender.current = false;

    switch (currentStep) {
      case DepositStep.WALLET_SELECTION:
        setDepositStep(
          IS_PROD_ENV
            ? DepositStep.DEPOSIT_FROM
            : DepositStep.SELECT_NETWORK_V2,
        );
        setActiveWalletAddress('');
        setConnectedWalletType(null);
        break;
      case DepositStep.SELECT_NETWORK_V2:
        setDepositStep(DepositStep.DEPOSIT_FROM);
        setActiveWalletAddress('');
        setConnectedWalletType(null);
        break;
      case DepositStep.DEPOSIT:
        setTimeout(() => {
          setDepositStep(DepositStep.WALLET_SELECTION);
          setConnectedWalletType(null);
          setActiveWalletAddress('');
          setSelectedToken('');
          setTokenList([]);
        }, 500);
        break;
      case DepositStep.QRCODE:
        setDepositStep(DepositStep.WALLET_SELECTION);
        break;

      case DepositStep.SELECT_TOKEN:
        setDepositStep(DepositStep.DEPOSIT);
        break;

      case DepositStep.NOAH:
        if (
          noahStep === NoahStep.ONBOARDING ||
          noahStep === NoahStep.VIRTUAL_BANK_ACCOUNTS
        ) {
          setNoahStep(null);
          setDepositStep(DepositStep.DEPOSIT_FROM);
        }
        break;
      case DepositStep.BRIDGE:
        if (
          bridgeStep === BridgeStep.START ||
          bridgeStep === BridgeStep.BASE_INFO ||
          bridgeStep === BridgeStep.ONBOARDING ||
          bridgeStep === BridgeStep.LOADING ||
          bridgeStep === BridgeStep.VERIFY_IDENTITY ||
          bridgeStep === BridgeStep.CHOOSE_METHOD
        ) {
          setBridgeStep(null);
          setDepositStep(DepositStep.DEPOSIT_FROM);
        }
        if (bridgeStep === BridgeStep.VIRTUAL_BANK_ACCOUNTS) {
          setBridgeStep(BridgeStep.CHOOSE_METHOD);
        }
        break;
      case DepositStep.SELECT_PROVIDER:
        setDepositStep(DepositStep.CARD_DEPOSIT);
        break;
      case DepositStep.CARD_DEPOSIT:
        setDepositStep(DepositStep.DEPOSIT_FROM);
        break;
    }
  }, [
    disconnect,
    disconnectSolana,
    currentStep,
    setDepositStep,
    setActiveWalletAddress,
    setConnectedWalletType,
    noahStep,
    bridgeStep,
    setSelectedToken,
    setTokenList,
    setNoahStep,
    setBridgeStep,
  ]);

  useEffect(() => {
    window.addEventListener('change-deposit-wallet', handleBack);
    return () => {
      window.removeEventListener('change-deposit-wallet', handleBack);
    };
  }, [handleBack]);

  // useEffect(() => {
  //   setUserSelectedProviderName('');
  // }, [depositAmount, setUserSelectedProviderName]);

  return (
    <>
      <Dialog open={isOpen} onOpenChange={handleOpenChange}>
        <DialogTrigger asChild>{trigger}</DialogTrigger>
        <MoonPayProvider apiKey={process.env.NEXT_PUBLIC_MOONPAY_API_KEY!}>
          <DialogContent
            className="bg-white-100-gradient border-white-200 top-auto bottom-0 left-0 max-h-[50vh] w-full max-w-none! translate-x-0 translate-y-0 gap-0 overflow-y-auto border p-0 backdrop-blur-[50px] sm:top-[50%] sm:bottom-auto sm:left-[50%] sm:max-h-none sm:w-[400px]! sm:translate-x-[-50%] sm:-translate-y-1/2 sm:overflow-hidden"
            ref={dialogRef}
            // statusIndicator={<DepositStatusIndicator top={indicatorTop} />}
          >
            <DialogHeader className="border-white-200 mt-1 flex h-[48px] w-full justify-center border-b">
              <DialogTitle className="relative flex w-full items-center justify-center">
                {currentStep !== DepositStep.DEPOSIT_FROM && (
                  <ArrowLeft
                    className="absolute top-1/2 left-4 size-4 -translate-y-1/2 cursor-pointer text-slate-500 transition-colors duration-200 hover:text-slate-50"
                    onClick={handleBack}
                  />
                )}
                {Header}
              </DialogTitle>
            </DialogHeader>
            <motion.div
              layout
              className="overflow-hidden"
              transition={{
                layout: {
                  type: 'spring',
                  stiffness: 400,
                  damping: 30,
                  mass: 0.5,
                },
              }}
            >
              <AnimatePresence mode="sync">
                <motion.div
                  key={currentStep}
                  initial={
                    isInitialRender.current &&
                    currentStep === DepositStep.DEPOSIT_FROM
                      ? { opacity: 1, height: 'auto' } // No height animation on initial render
                      : { opacity: 0, height: 0 }
                  }
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  transition={{
                    type: 'spring',
                    stiffness: 400,
                    damping: 30,
                    mass: 0.5,
                    opacity: {
                      duration: 0.2,
                      ease: 'easeOut',
                    },
                  }}
                  onAnimationComplete={() => {
                    // After first animation completes, mark as not initial render
                    if (isInitialRender.current) {
                      isInitialRender.current = false;
                    }
                  }}
                >
                  {currentStep === DepositStep.DEPOSIT_FROM && <DepositFrom />}
                  {currentStep === DepositStep.SELECT_NETWORK_V2 && (
                    <SelectNetworkV2 />
                  )}
                  {currentStep === DepositStep.WALLET_SELECTION && (
                    <WalletSelection />
                  )}
                  {currentStep === DepositStep.DEPOSIT && <Deposit />}
                  {currentStep === DepositStep.CARD_DEPOSIT && <CardDeposit />}
                  {currentStep === DepositStep.SELECT_PROVIDER && (
                    <SelectProvider />
                  )}
                  {currentStep === DepositStep.SELECT_NETWORK && (
                    <SelectNetwork />
                  )}
                  {currentStep === DepositStep.QRCODE && <QrCode />}
                  {currentStep === DepositStep.NOAH && <Noah />}
                  {currentStep === DepositStep.BRIDGE && <Bridge />}
                  {currentStep === DepositStep.SELECT_TOKEN && <SelectToken />}
                </motion.div>
              </AnimatePresence>
            </motion.div>
          </DialogContent>
        </MoonPayProvider>
      </Dialog>
    </>
  );
};

export default DepositModal;
