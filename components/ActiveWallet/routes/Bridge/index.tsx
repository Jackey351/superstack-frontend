'use client';

import {
  WithdrawStep,
  useWithdrawStep,
  WithdrawToType,
  useWithdrawToType,
} from '@/components/WithdrawToModal/store';
import Loading from '../Loading';
import AddBankAccount from '../AddBankAccount';
import { getBridgeKYCLinks, getExternalAccounts } from '@/api/bridge.xyz';
import { useQuery } from '@tanstack/react-query';
import Onboarding from '@/components/DepositModal/bridge-steps/Onboarding';
import BaseInfo from '@/components/DepositModal/bridge-steps/BaseInfo';
import { useEffect } from 'react';
import VerifyIdentity from '@/components/DepositModal/bridge-steps/VerifyIdentity';
import { formatUnderlinedString } from '@/lib/utils';
import { useTranslations } from 'next-intl';
import Start from '@/components/DepositModal/bridge-steps/Start';
import { useCWI } from '@/hooks/use-cwi';

export default function Bridge({
  isOpen,
  WithdrawSteps,
}: {
  isOpen?: boolean;
  WithdrawSteps: WithdrawStep[];
}) {
  const {
    customerId,
    isKYCDone,
    setCustomerId,
    setIsKYCDone,
    setWithdrawId,
    updateCWI,
  } = useCWI();
  const [withdrawToType] = useWithdrawToType();
  const { step, forward, setStep } = useWithdrawStep();
  const t = useTranslations();
  // const [testStep, setTestStep] = useState(0);

  const { data: KYCLinks, isLoading: isGetBridgeKYCLinksLoading } = useQuery({
    queryKey: ['bridge-KYCLinks', customerId!],
    queryFn: ({ queryKey: [, id] }) => getBridgeKYCLinks(id),
    enabled:
      !!customerId &&
      (step === WithdrawSteps.indexOf(WithdrawStep.LOADING) ||
        step === WithdrawSteps.indexOf(WithdrawStep.ONBOARDING)),
    staleTime: 0,
    gcTime: 0,
    // select(data) {
    //   if (testStep === 0) {
    //     setTimeout(() => {
    //       setTestStep(1);
    //       setTimeout(() => {
    //         setTestStep(2);
    //         setTimeout(() => {
    //           setTestStep(3);
    //         }, 10000);
    //       }, 10000);
    //     }, 10000);
    //   }
    //   return {
    //     ...data,
    //     kyc_status:
    //       testStep === 0 || testStep === 1
    //         ? 'not_started'
    //         : testStep === 2
    //           ? 'awaiting_ubo'
    //           : 'approved',
    //     tos_status: testStep === 0 ? 'not_started' : 'approved',
    //   };
    // },
    refetchInterval: (latestData) => {
      return latestData.state.data?.kyc_status === 'awaiting_ubo' ||
        latestData.state.data?.kyc_status === 'under_review' ||
        latestData.state.data?.tos_status !== 'approved'
        ? 1000
        : false;
    },
  });

  const isKYCFailed =
    KYCLinks?.kyc_status === 'rejected' ||
    KYCLinks?.kyc_status === 'paused' ||
    KYCLinks?.kyc_status === 'offboarded';

  const isKYCNotStartedOrIncomplete =
    KYCLinks?.kyc_status === 'not_started' ||
    KYCLinks?.kyc_status === 'incomplete';

  const isKYCPending =
    KYCLinks?.kyc_status === 'awaiting_ubo' ||
    KYCLinks?.kyc_status === 'under_review';

  const isKYCAprroved = KYCLinks?.kyc_status === 'approved';

  useEffect(() => {
    if (isKYCPending) {
      setStep(WithdrawSteps.indexOf(WithdrawStep.WITHDRAW_TO));
    }
  }, [WithdrawSteps, isKYCPending, setStep]);

  useEffect(() => {
    if (KYCLinks) {
      if (
        step === WithdrawSteps.indexOf(WithdrawStep.LOADING) &&
        !isKYCDone &&
        isKYCNotStartedOrIncomplete
      ) {
        setStep(WithdrawSteps.indexOf(WithdrawStep.ONBOARDING));
      } else if (
        (step === WithdrawSteps.indexOf(WithdrawStep.LOADING) && !isKYCDone) ||
        (step === WithdrawSteps.indexOf(WithdrawStep.ONBOARDING) &&
          (isKYCFailed || isKYCAprroved))
      ) {
        setStep(WithdrawSteps.indexOf(WithdrawStep.VERIFY_IDENTITY));
      }
    } else if (
      !customerId &&
      WithdrawSteps[step] !== WithdrawStep.BASE_INFO &&
      WithdrawSteps[step] !== WithdrawStep.WITHDRAW_TO
    ) {
      setStep(WithdrawSteps.indexOf(WithdrawStep.START));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    KYCLinks,
    WithdrawSteps,
    customerId,
    isKYCDone,
    isKYCPending,
    isKYCNotStartedOrIncomplete,
    setStep,
    isKYCFailed,
    isKYCAprroved,
  ]);

  useEffect(() => {
    if (isGetBridgeKYCLinksLoading) {
      setStep(WithdrawSteps.indexOf(WithdrawStep.LOADING));
    }
  }, [WithdrawSteps, isGetBridgeKYCLinksLoading, setStep]);

  const {
    data: externalAccounts,
    isLoading: isGetExternalAccountsLoading,
    refetch: refetchExternalAccounts,
  } = useQuery({
    queryKey: ['bridge-externalAccounts', customerId!],
    queryFn: ({ queryKey: [, params] }) => getExternalAccounts(params),
    enabled:
      !!customerId &&
      isOpen &&
      withdrawToType === WithdrawToType.FIAT &&
      (step === WithdrawSteps.indexOf(WithdrawStep.LOADING) ||
        step === WithdrawSteps.indexOf(WithdrawStep.VERIFY_IDENTITY)) &&
      isKYCAprroved,
    select(data) {
      if (
        isOpen &&
        withdrawToType === WithdrawToType.FIAT &&
        (step === WithdrawSteps.indexOf(WithdrawStep.LOADING) ||
          (step === WithdrawSteps.indexOf(WithdrawStep.VERIFY_IDENTITY) &&
            isKYCDone))
      ) {
        if (data && data?.length > 0) {
          setStep(WithdrawSteps.indexOf(WithdrawStep.SET_AMOUNT));
        } else {
          setStep(WithdrawSteps.indexOf(WithdrawStep.ADD_BANK_ACCOUNT));
        }
      }

      return data;
    },
  });

  const handleTryAgain = () => {
    setStep(WithdrawSteps.indexOf(WithdrawStep.ONBOARDING));
  };

  const handleDone = async () => {
    if (externalAccounts && externalAccounts.length > 0) {
      setStep(WithdrawSteps.indexOf(WithdrawStep.SET_AMOUNT));
      setIsKYCDone(true);
      updateCWI({ is_kyc_done: true });
    } else if (
      externalAccounts &&
      externalAccounts?.length === 0 &&
      !isGetExternalAccountsLoading
    ) {
      setStep(WithdrawSteps.indexOf(WithdrawStep.ADD_BANK_ACCOUNT));
      setIsKYCDone(true);
      updateCWI({ is_kyc_done: true });
    } else {
      const res = await refetchExternalAccounts();
      if (res.data && res.data.length > 0) {
        setStep(WithdrawSteps.indexOf(WithdrawStep.SET_AMOUNT));
      } else if (!res.data && !res.isLoading) {
        setStep(WithdrawSteps.indexOf(WithdrawStep.ADD_BANK_ACCOUNT));
      }
      setIsKYCDone(true);
      updateCWI({ is_kyc_done: true });
    }
  };
  useEffect(() => {
    if (
      !KYCLinks &&
      !customerId &&
      WithdrawSteps[step] !== WithdrawStep.BASE_INFO &&
      WithdrawSteps[step] !== WithdrawStep.WITHDRAW_TO
    ) {
      setStep(WithdrawSteps.indexOf(WithdrawStep.START));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [KYCLinks, WithdrawSteps, customerId, setStep]);

  useEffect(() => {
    if (!customerId) {
      setIsKYCDone(false);
      updateCWI({ is_kyc_done: false });
    }
  }, [customerId, setIsKYCDone, updateCWI]);

  useEffect(() => {
    if (
      (step === WithdrawSteps.indexOf(WithdrawStep.LOADING) ||
        step === WithdrawSteps.indexOf(WithdrawStep.ONBOARDING)) &&
      !isGetBridgeKYCLinksLoading &&
      customerId &&
      !KYCLinks
    ) {
      setCustomerId(undefined);
      setWithdrawId(undefined);
      updateCWI({ customer_id: '', withdraw_id: '' });
    }
  }, [
    customerId,
    KYCLinks,
    isGetBridgeKYCLinksLoading,
    setCustomerId,
    setWithdrawId,
    step,
    WithdrawSteps,
    updateCWI,
  ]);

  return (
    <>
      {WithdrawSteps[step] === WithdrawStep.START && !customerId && (
        <Start onContinue={forward} />
      )}
      {WithdrawSteps[step] === WithdrawStep.BASE_INFO && !customerId && (
        <BaseInfo handleNextCallback={forward} />
      )}
      {WithdrawSteps[step] === WithdrawStep.ONBOARDING &&
        ((KYCLinks?.tos_status !== 'approved' && KYCLinks?.tos_link) ||
          KYCLinks?.kyc_link) && (
          <Onboarding
            hostedURL={
              (KYCLinks?.tos_status !== 'approved' && KYCLinks?.tos_link) ||
              KYCLinks?.kyc_link
            }
          />
        )}
      {WithdrawSteps[step] === WithdrawStep.LOADING && <Loading />}
      {WithdrawSteps[step] === WithdrawStep.VERIFY_IDENTITY && (
        <VerifyIdentity
          title={t(formatUnderlinedString(KYCLinks?.kyc_status) ?? '')}
          message={
            !isKYCPending
              ? isKYCFailed
                ? t('KYC Failed tip')
                : t('Proceed to add bank account')
              : undefined
          }
          isError={isKYCFailed}
          isLoading={isKYCPending}
          buttonText={
            isKYCPending
              ? t(formatUnderlinedString(KYCLinks?.kyc_status) ?? '')
              : undefined
          }
          onClose={handleDone}
          onTryAgain={handleTryAgain}
        />
      )}
      {WithdrawSteps[step] === WithdrawStep.ADD_BANK_ACCOUNT && (
        <AddBankAccount />
      )}
    </>
  );
}
