import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { useMemo, useState, useEffect, useRef, useCallback } from 'react';
import Send from '@/components/ActiveWallet/routes/Send';
import { motion, AnimatePresence } from 'framer-motion';
import { WithdrawTo } from '@/components/ActiveWallet/routes/WithdrawTo';
import SelectToken from '@/components/ActiveWallet/routes/SelectSend';
import { SelectDestinationNetwork } from '@/components/ActiveWallet/routes/SelectDestinationNetwork';
import {
  useWithdrawStep,
  WithdrawStep,
  WithdrawSteps as WithdrawToCryptoAccountStep,
  WithdrawToType,
  useWithdrawToType,
  WithdrawToBankAccountSteps,
  WithdrawToCoinbaseSteps,
  useSelectTokenView,
  SelectTokenView,
  BankWithdrawStatus,
  useBankWithdrawStatus,
  useShouldExcuteHandleSendAtom,
} from './store';
import { ArrowLeft } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useTranslations } from 'next-intl';
import Bridge from '../ActiveWallet/routes/Bridge';
import { useQueryClient } from '@tanstack/react-query';
import { useDisconnect } from 'wagmi';
import { useWallet as useSolanaWallet } from '@solana/wallet-adapter-react';
import { useQuery } from '@tanstack/react-query';
import { getBridgeKYCLinks } from '@/api/bridge.xyz';
import { useCWI } from '@/hooks/use-cwi';
import { useAccount } from 'wagmi';
interface WithdrawToModalProps {
  trigger: React.ReactNode;
  isExported?: boolean;
}

export default function WithdrawToModal({
  trigger,
  isExported,
}: WithdrawToModalProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [, setShouldExcuteHandleSend] = useShouldExcuteHandleSendAtom();
  const { step, backward, setStep } = useWithdrawStep();
  const isInitialRender = useRef(true);
  const queryClient = useQueryClient();
  const t = useTranslations();
  const [withdrawToType, setWithdrawToType] = useWithdrawToType();
  const [selectTokenView, setSelectTokenView] = useSelectTokenView();
  const [bankWithdrawStatus] = useBankWithdrawStatus();
  const { customerId, setCustomerId, updateCWI } = useCWI();

  const clearStateRef = useRef(() => {});

  const WithdrawSteps = useMemo(() => {
    if (withdrawToType === WithdrawToType.FIAT) {
      return WithdrawToBankAccountSteps;
    } else if (withdrawToType === WithdrawToType.COINBASE) {
      return WithdrawToCoinbaseSteps;
    } else {
      return WithdrawToCryptoAccountStep;
    }
  }, [withdrawToType]);

  const dialogRef = useRef<HTMLDivElement>(null);

  const { disconnect: disconnectSolana, publicKey } = useSolanaWallet();
  const { disconnect: disconnectEvm } = useDisconnect();
  const { address: wagmiAddress } = useAccount();

  const clearState = useCallback(() => {
    if (publicKey) {
      disconnectSolana();
    }
    if (wagmiAddress) {
      disconnectEvm();
    }
  }, [disconnectSolana, disconnectEvm, publicKey, wagmiAddress]);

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

  const { data: KYCLinks } = useQuery({
    queryKey: ['bridge-KYCLinks', customerId!],
    queryFn: ({ queryKey: [, id] }) => getBridgeKYCLinks(id),
    enabled:
      !!customerId &&
      ((isOpen && step === WithdrawSteps.indexOf(WithdrawStep.WITHDRAW_TO)) ||
        !isOpen),
    staleTime: 0,
    gcTime: 0,
  });

  const isKYCNotStartedOrIncomplete =
    KYCLinks?.kyc_status === 'not_started' ||
    KYCLinks?.kyc_status === 'incomplete';

  useEffect(() => {
    if (
      isKYCNotStartedOrIncomplete &&
      ((isOpen && step === WithdrawSteps.indexOf(WithdrawStep.WITHDRAW_TO)) ||
        !isOpen)
    ) {
      setCustomerId(undefined);
      updateCWI({ customer_id: '' });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [step, WithdrawSteps, isOpen, setCustomerId, setStep]);

  const handleOpenChange = (open: boolean) => {
    setIsOpen(open);
    setSelectTokenView(SelectTokenView.NETWORK);
    if (!open) {
      setTimeout(() => {
        if (isExported) {
          setWithdrawToType(WithdrawToType.CRYPTO);
        }
        setStep(
          isExported
            ? WithdrawToCryptoAccountStep.indexOf(WithdrawStep.SELECT_TOKEN)
            : 0,
        );
      }, 200); // Delay matches the dialog dismiss animation duration to avoid visible step transition when closing
      isInitialRender.current = true; // Reset for next time modal opens
    } else {
      if (isExported) {
        setWithdrawToType(WithdrawToType.CRYPTO);
      }
      // Modal is opening, mark as initial render
      setStep(
        isExported
          ? WithdrawToCryptoAccountStep.indexOf(WithdrawStep.SELECT_TOKEN)
          : 0,
      );
      isInitialRender.current = true;
    }
  };

  const Header = useMemo(() => {
    let title = '';
    switch (WithdrawSteps[step]) {
      case WithdrawStep.WITHDRAW_TO:
        title = 'Withdraw';
        break;
      case WithdrawStep.SELECT_TOKEN:
        title =
          selectTokenView === SelectTokenView.NETWORK
            ? 'Crypto Withdraw'
            : 'Select Token';
        break;
      case WithdrawStep.START:
        title = 'Start';
        break;
      case WithdrawStep.BASE_INFO:
        title = 'Personal Details';
        break;
      case WithdrawStep.ONBOARDING:
        title = 'Onboarding';
        break;
      case WithdrawStep.LOADING:
      case WithdrawStep.VERIFY_IDENTITY:
        title = 'Verify Identity';
        break;
      case WithdrawStep.ADD_BANK_ACCOUNT:
        title = 'Add Bank Account';
        break;
      case WithdrawStep.SET_AMOUNT:
        title = 'Set Amount';
        break;
    }
    return <span className="mx-auto text-base font-normal">{t(title)}</span>;
  }, [WithdrawSteps, step, t, selectTokenView]);

  // useEffect(() => {
  //   if (
  //     externalAccounts &&
  //     externalAccounts?.length > 0 &&
  //     isOpen &&
  //     withdrawToType === WithdrawToType.FIAT &&
  //     step === WithdrawSteps.indexOf(WithdrawStep.ADD_BANK_ACCOUNT)
  //   ) {
  //     console.log({ externalAccounts });
  //     // setStep(1);
  //     forward();
  //   }
  // }, [externalAccounts, isOpen, withdrawToType]);

  const handleClickBack = useCallback(() => {
    disconnectEvm();
    disconnectSolana();
    if (
      WithdrawSteps[step] === WithdrawStep.SELECT_TOKEN &&
      withdrawToType === WithdrawToType.CRYPTO &&
      selectTokenView === SelectTokenView.TOKEN
    ) {
      setSelectTokenView(SelectTokenView.NETWORK);
      setStep(WithdrawSteps.indexOf(WithdrawStep.SET_AMOUNT));
      return;
    }
    if (
      WithdrawSteps[step] === WithdrawStep.SET_AMOUNT &&
      withdrawToType === WithdrawToType.CRYPTO
    ) {
      setSelectTokenView(SelectTokenView.NETWORK);
      setStep(WithdrawSteps.indexOf(WithdrawStep.SELECT_TOKEN));
      return;
    }
    if (
      step === WithdrawSteps.indexOf(WithdrawStep.SET_AMOUNT) ||
      step === WithdrawSteps.indexOf(WithdrawStep.ADD_BANK_ACCOUNT) ||
      step === WithdrawSteps.indexOf(WithdrawStep.VERIFY_IDENTITY) ||
      step === WithdrawSteps.indexOf(WithdrawStep.LOADING) ||
      step === WithdrawSteps.indexOf(WithdrawStep.START) ||
      step === WithdrawSteps.indexOf(WithdrawStep.ONBOARDING)
    ) {
      setStep(WithdrawSteps.indexOf(WithdrawStep.WITHDRAW_TO));
    } else {
      backward();
    }
  }, [
    WithdrawSteps,
    backward,
    disconnectEvm,
    disconnectSolana,
    selectTokenView,
    setSelectTokenView,
    setStep,
    step,
    withdrawToType,
  ]);

  useEffect(() => {
    window.addEventListener('change-withdraw-wallet', handleClickBack);
    return () => {
      window.removeEventListener('change-withdraw-wallet', handleClickBack);
    };
  }, [handleClickBack]);

  useEffect(() => {
    if (withdrawToType === WithdrawToType.CRYPTO) {
      setSelectTokenView(SelectTokenView.NETWORK);
    } else {
      setSelectTokenView(SelectTokenView.TOKEN);
    }
  }, [setSelectTokenView, withdrawToType]);

  useEffect(() => {
    if (
      customerId &&
      step === WithdrawSteps.indexOf(WithdrawStep.WITHDRAW_TO)
    ) {
      queryClient.removeQueries({
        queryKey: ['bridge-externalAccounts', customerId],
      });
    }
  }, [WithdrawSteps, customerId, queryClient, step]);

  useEffect(() => {
    if (
      bankWithdrawStatus.status === BankWithdrawStatus.BRIDGING &&
      (step !== WithdrawSteps.indexOf(WithdrawStep.SET_AMOUNT) || !isOpen)
    ) {
      setShouldExcuteHandleSend(true);
    }
  }, [
    bankWithdrawStatus,
    step,
    isOpen,
    WithdrawSteps,
    setShouldExcuteHandleSend,
  ]);

  return (
    <>
      <Dialog open={isOpen} onOpenChange={handleOpenChange}>
        <DialogTrigger asChild>{trigger}</DialogTrigger>
        <DialogContent
          className={cn(
            'bg-white-100-gradient border-white-200 top-auto bottom-0 left-0 flex max-h-[50vh] w-full max-w-none! translate-x-0 translate-y-0 flex-col gap-0 overflow-y-auto border p-0 backdrop-blur-[50px] sm:top-[50%] sm:bottom-auto sm:left-[50%] sm:max-h-none sm:w-[400px]! sm:translate-x-[-50%] sm:-translate-y-1/2',
          )}
          ref={dialogRef}
          // statusIndicator={<WithdrawStatusIndicator top={indicatorTop} />}
        >
          <DialogHeader className="border-white-200 mt-1 flex h-[48px] w-full justify-center border-b">
            <DialogTitle className="relative flex w-full items-center justify-center">
              {step !== 0 && !isExported && (
                <ArrowLeft
                  className="absolute top-1/2 left-4 size-4 -translate-y-1/2 cursor-pointer text-slate-500 transition-colors duration-200 hover:text-slate-50"
                  onClick={() => {
                    isInitialRender.current = false;
                    handleClickBack();
                  }}
                />
              )}
              {Header}
            </DialogTitle>
          </DialogHeader>
          <motion.div
            layout
            className="overflow-hidden"
            style={{
              minHeight:
                (WithdrawSteps[step] === WithdrawStep.SELECT_TOKEN &&
                  selectTokenView === SelectTokenView.TOKEN) ||
                WithdrawSteps[step] === WithdrawStep.SET_AMOUNT
                  ? '354px'
                  : 'auto',
            }}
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
                key={step}
                initial={
                  isInitialRender.current && step === 0
                    ? { opacity: 1, height: 'auto', minHeight: 'auto' } // No height animation on initial render
                    : { opacity: 0, height: 0, minHeight: 0 }
                }
                animate={{
                  opacity: 1,
                  height: 'auto',
                  minHeight: 'auto',
                  // WithdrawSteps[step] === WithdrawStep.SELECT_TOKEN &&
                  // selectTokenView === SelectTokenView.TOKEN
                  //   ? '354px'
                  //   : 'auto',
                }} // Move the minHeight className here from the parent to avoid layout shift
                exit={{ opacity: 0, height: 0, minHeight: 0 }}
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
                {/* <DialogBody
          isGetExternalAccountsLoading={isGetExternalAccountsLoading}
          WithdrawSteps={WithdrawSteps}
          step={step}
          withdrawToType={withdrawToType}
        /> */}
                {WithdrawSteps[step] === WithdrawStep.WITHDRAW_TO && (
                  <WithdrawTo />
                )}
                {WithdrawSteps[step] === WithdrawStep.SELECT_TOKEN &&
                  withdrawToType === WithdrawToType.CRYPTO &&
                  (selectTokenView === SelectTokenView.TOKEN ? (
                    <SelectToken />
                  ) : (
                    <SelectDestinationNetwork isExported={isExported} />
                  ))}
                {WithdrawSteps[step] === WithdrawStep.SELECT_TOKEN &&
                  withdrawToType === WithdrawToType.FIAT && <SelectToken />}
                {WithdrawSteps[step] === WithdrawStep.SELECT_TOKEN &&
                  withdrawToType === WithdrawToType.COINBASE && <SelectToken />}
                {withdrawToType === WithdrawToType.FIAT &&
                  step >= WithdrawSteps.indexOf(WithdrawStep.LOADING) && (
                    <Bridge isOpen={isOpen} WithdrawSteps={WithdrawSteps} />
                  )}
                {WithdrawSteps[step] === WithdrawStep.SET_AMOUNT && (
                  <Send WithdrawSteps={WithdrawSteps} isOpen={isOpen} />
                )}
              </motion.div>
            </AnimatePresence>
          </motion.div>
        </DialogContent>
      </Dialog>
    </>
  );
}
