import React, { useEffect, useState } from 'react';
import VirtualBankAccount from './bridge-steps/VirtualBankAccount';
import ChooseMethod from './bridge-steps/ChooseMethod';
import {
  BridgeStep,
  DepositStep,
  useBridgeStep,
  useDepositStep,
  usePaymentRail,
} from './store';
import Onboarding from './bridge-steps/Onboarding';
import {
  bankDepositToOnChainAddress,
  getBridgeKYCLinks,
  getTransferDetail,
} from '@/api/bridge.xyz';
import { Network, useWallet } from 'superstack-wallet-sdk';
import { useQuery } from '@tanstack/react-query';
import BaseInfo from './bridge-steps/BaseInfo';
import { useTranslations } from 'next-intl';
import Start from './bridge-steps/Start';
import VerifyIdentity from './bridge-steps/VerifyIdentity';
import { formatUnderlinedString } from '@/lib/utils';
import Loading from '../ActiveWallet/routes/Loading';
import { useCWI } from '@/hooks/use-cwi';
import { motion, AnimatePresence } from 'framer-motion';

const Bridge = () => {
  const [, setDepositStep] = useDepositStep();
  const [bridgeStep, setBridgeStep] = useBridgeStep();
  const { walletInfo } = useWallet();
  const forward1SolanaAddress = walletInfo?.wallets.find(
    (item) =>
      item.network === Network.Solana && item.wallet_set === 'Forward-1',
  )?.address;
  const t = useTranslations();
  const [selectedPaymentRail, setSelectedPaymentRail] =
    useState<string>('USD (ACH)');
  const [_paymentRail] = usePaymentRail();
  const {
    customerId,
    isKYCDone,
    transferId,
    setCustomerId,
    setIsKYCDone,
    setTransferId,
    updateCWI,
  } = useCWI();

  const [expanded, setExpanded] = useState(false);
  const [activeTab] = useState<'details' | 'fees'>('details');
  // const [testStep, setTestStep] = useState(0);

  const { data: KYCLinks, isLoading: isGetBridgeKYCLinksLoading } = useQuery({
    queryKey: ['bridge-KYCLinks', customerId!],
    queryFn: ({ queryKey: [, id] }) => getBridgeKYCLinks(id),
    enabled:
      !!customerId &&
      (bridgeStep === BridgeStep.LOADING ||
        bridgeStep === BridgeStep.ONBOARDING),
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
    refetchInterval: (latestData) =>
      latestData.state.data?.kyc_status === 'awaiting_ubo' ||
      latestData.state.data?.kyc_status === 'under_review' ||
      latestData.state.data?.tos_status !== 'approved'
        ? 1000
        : false,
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

  const { data: transferDetail, isLoading: isGetTransferDetailLoading } =
    useQuery({
      queryKey: ['bridge-transferDetail', transferId!],
      queryFn: ({ queryKey: [, id] }) => getTransferDetail(id),
      enabled: !!transferId,
      staleTime: 0,
      gcTime: 0,
      // select(data) {
      //   return { ...data, state: 'awaiting_funds' };
      // },
      refetchInterval: (latestData) =>
        latestData.state.data?.state === 'awaiting_funds' ||
        latestData.state.data?.state === 'in_review' ||
        latestData.state.data?.state === 'funds_received' ||
        latestData.state.data?.state === 'payment_submitted'
          ? 5000
          : false,
    });

  const {
    data: depositResp,
    // refetch: depositRefetch,
    // isLoading: isDepositLoading,
  } = useQuery({
    queryKey: [
      'bridge-deposit',
      customerId!,
      forward1SolanaAddress ?? '',
      selectedPaymentRail,
    ],
    queryFn: ({ queryKey: [, customerId, address, selectedPaymentRail] }) => {
      const currencyPart = selectedPaymentRail.split(' ')[0] || '';
      const railMatch = selectedPaymentRail.match(/\(([^)]+)\)/);
      const railPart = (railMatch?.[1] || '').toLowerCase();
      const paymentRailForApi = railPart === 'ach' ? 'ach_push' : railPart;
      const currencyForApi = currencyPart.toLowerCase();

      return bankDepositToOnChainAddress({
        on_behalf_of: customerId!,
        source: {
          payment_rail: paymentRailForApi,
          currency: currencyForApi,
        },
        destination: {
          payment_rail: 'solana',
          currency: 'usdc',
          to_address: address,
        },
        features: {
          flexible_amount: true, // allows for any deposit amount
        },
        // developer_fee_percent: '0.04',
      });
    },
    enabled: !!(
      customerId &&
      isKYCAprroved &&
      forward1SolanaAddress &&
      // !isGetTransferDetailLoading &&
      selectedPaymentRail
    ),
    staleTime: 0,
    gcTime: 0,
    // select(data) {
    //   console.log({ customerId });
    //   setTransferId(data.id);
    //   updateCWI({ transfer_id: data.id });
    //   return data;
    // },
  });

  useEffect(() => {
    if (depositResp) {
      setTransferId(depositResp.id);
      updateCWI({ transfer_id: depositResp.id });
    }
  }, [depositResp, setTransferId, updateCWI]);

  useEffect(() => {
    if (
      (bridgeStep === BridgeStep.LOADING ||
        bridgeStep === BridgeStep.ONBOARDING) &&
      !isGetBridgeKYCLinksLoading &&
      customerId &&
      !KYCLinks
    ) {
      setCustomerId(undefined);
      setTransferId(undefined);
      updateCWI({ customer_id: '', transfer_id: '' });
    }
  }, [
    customerId,
    KYCLinks,
    isGetBridgeKYCLinksLoading,
    setCustomerId,
    setTransferId,
    bridgeStep,
    updateCWI,
  ]);

  useEffect(() => {
    if (bridgeStep !== BridgeStep.VIRTUAL_BANK_ACCOUNTS) {
      setTransferId(undefined);
      updateCWI({ transfer_id: '' });
    }
  }, [setTransferId, bridgeStep, updateCWI]);

  // useEffect(() => {
  //   if (
  //     customerId &&
  //     isKYCAprroved &&
  //     !transferId &&
  //     bridgeStep === BridgeStep.VIRTUAL_BANK_ACCOUNTS
  //   ) {
  //     depositRefetch();
  //   }
  // }, [bridgeStep, customerId, transferId, depositRefetch, isKYCAprroved]);

  // const isLoading =
  //   isGetBridgeKYCLinksLoading ||
  //   isDepositLoading ||
  //   isGetTransferDetailLoading;

  const handleTryAgain = () => {
    setBridgeStep(BridgeStep.ONBOARDING);
  };

  const handleDone = async () => {
    // if (depositResp) {
    //   setBridgeStep(BridgeStep.VIRTUAL_BANK_ACCOUNTS);
    //   setIsKYCDone(true);
    //   updateCWI({ is_kyc_done: true });
    // } else {
    //   const res = await depositRefetch();
    //   if (res.data) {
    //     setBridgeStep(BridgeStep.VIRTUAL_BANK_ACCOUNTS);
    //   }
    //   setIsKYCDone(true);
    //   updateCWI({ is_kyc_done: true });
    // }
    setBridgeStep(BridgeStep.VIRTUAL_BANK_ACCOUNTS);
    updateCWI({ is_kyc_done: true });
  };

  // useEffect(() => {
  //   if (!KYCLinks && !customerId) {
  //     if (bridgeStep !== BridgeStep.BASE_INFO) {
  //       setBridgeStep(BridgeStep.START);
  //     }
  //   } else if (!KYCLinks && customerId) {
  //     setBridgeStep(BridgeStep.ONBOARDING);
  //   } else {
  //     if (
  //       (bridgeStep === BridgeStep.LOADING && !isKYCDone) ||
  //       (bridgeStep === BridgeStep.ONBOARDING &&
  //         (isKYCPending || isKYCAprroved))
  //     ) {
  //       setBridgeStep(BridgeStep.VERIFY_IDENTITY);
  //     } else if (
  //       isKYCDone &&
  //       isKYCAprroved &&
  //       (depositResp || transferDetail) &&
  //       (bridgeStep === BridgeStep.LOADING ||
  //         bridgeStep === BridgeStep.VERIFY_IDENTITY)
  //     ) {
  //       setBridgeStep(BridgeStep.VIRTUAL_BANK_ACCOUNTS);
  //     }
  //   }
  // }, [
  //   depositResp,
  //   KYCLinks,
  //   setBridgeStep,
  //   transferDetail,
  //   customerId,
  //   isKYCAprroved,
  //   isKYCDone,
  //   isKYCPending,
  // ]);

  // useEffect(() => {
  //   if (transferDetail?.state === 'payment_processed') {
  //     setTransferId(undefined);
  //     updateCWI({ transfer_id: '' });
  //   }
  // }, [setTransferId, transferDetail?.state, updateCWI]);

  useEffect(() => {
    if (
      // (depositResp || transferDetail) &&
      (bridgeStep === BridgeStep.LOADING ||
        bridgeStep === BridgeStep.VERIFY_IDENTITY) &&
      isKYCDone
    ) {
      setBridgeStep(BridgeStep.VIRTUAL_BANK_ACCOUNTS);
      // if (transferDetail) {
      //   setSelectedPaymentRail(
      //     `${transferDetail.source_deposit_instructions.currency.toUpperCase()} (${transferDetail.source_deposit_instructions.payment_rail === 'wire' ? 'Wire' : transferDetail.source_deposit_instructions.payment_rail.replace('_push', '').toUpperCase()})`,
      //   );
      // }
    }
  }, [
    bridgeStep,
    // transferDetail
    // depositResp,
    isKYCDone,
    setBridgeStep,
  ]);

  useEffect(() => {
    if (KYCLinks) {
      if (
        bridgeStep === BridgeStep.LOADING &&
        !isKYCDone &&
        isKYCNotStartedOrIncomplete
      ) {
        setBridgeStep(BridgeStep.ONBOARDING);
      } else if (
        (bridgeStep === BridgeStep.LOADING && !isKYCDone) ||
        (bridgeStep === BridgeStep.ONBOARDING && (isKYCFailed || isKYCAprroved))
      ) {
        setBridgeStep(BridgeStep.VERIFY_IDENTITY);
      }
    }
    // if (!customerId) {
    //   setBridgeStep(BridgeStep.START);
    // } else {
    //   setBridgeStep(BridgeStep.LOADING);
    // }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [KYCLinks, customerId, isKYCDone, isKYCFailed, setBridgeStep]);

  useEffect(() => {
    if (isGetBridgeKYCLinksLoading) {
      setBridgeStep(BridgeStep.LOADING);
    }
  }, [isGetBridgeKYCLinksLoading, setBridgeStep]);

  useEffect(() => {
    if (isKYCPending) {
      setBridgeStep(BridgeStep.LOADING);
      setDepositStep(DepositStep.DEPOSIT_FROM);
    }
  }, [isKYCPending, setBridgeStep, setDepositStep]);

  // useEffect(() => {
  //   if (isGetTransferDetailLoading || isDepositLoading) {
  //     setExpanded(false);
  //   }
  // }, [isGetTransferDetailLoading, isDepositLoading, setExpanded]);

  useEffect(() => {
    if (bridgeStep !== BridgeStep.LOADING && !customerId) {
      setIsKYCDone(false);
      updateCWI({ is_kyc_done: false });
    }
  }, [bridgeStep, customerId, setIsKYCDone, updateCWI]);

  // if (isLoading && bridgeStep !== BridgeStep.START) {
  //   return (
  //     <div
  //       className={`flex h-[289.98px] max-h-[88vh] flex-col items-center justify-center gap-2`}
  //     >
  //       <div>
  //         <Loader2 className="text-blue size-12 animate-spin" />
  //       </div>
  //     </div>
  //   );
  // }

  return (
    <div className="flex flex-col overflow-hidden">
      {/* {bridgeStep === BridgeStep.SELECT_ID && <SelectId />}
      {bridgeStep === BridgeStep.UPLOAD_ID && <Upload />}
      {bridgeStep === BridgeStep.LIVENESS_CHECK && <LivenessCheck />}
      {bridgeStep === BridgeStep.PERSONAL_DETAILS && <PersonDetails />}
      {bridgeStep === BridgeStep.QUESTIONNAIRE && <Questionnaire />}
      {bridgeStep === BridgeStep.PHONE_VERIFICATION && <PhoneVerification />}
      {bridgeStep === BridgeStep.VERIFICATION_CODE && <VerificationCode />} */}
      <AnimatePresence mode="sync">
        <motion.div
          key={bridgeStep}
          initial={{ opacity: 0, height: 0 }}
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
        >
          {bridgeStep === BridgeStep.LOADING && <Loading />}
          {bridgeStep === BridgeStep.START && !customerId && (
            <Start onContinue={() => setBridgeStep(BridgeStep.BASE_INFO)} />
          )}
          {bridgeStep === BridgeStep.BASE_INFO && !customerId && (
            <BaseInfo
              handleNextCallback={() => setBridgeStep(BridgeStep.ONBOARDING)}
            />
          )}
          {bridgeStep === BridgeStep.ONBOARDING &&
            ((KYCLinks?.tos_status !== 'approved' && KYCLinks?.tos_link) ||
              KYCLinks?.kyc_link) && (
              <Onboarding
                hostedURL={
                  (KYCLinks?.tos_status !== 'approved' && KYCLinks?.tos_link) ||
                  KYCLinks?.kyc_link
                }
              />
            )}
          {bridgeStep === BridgeStep.VERIFY_IDENTITY && (
            <VerifyIdentity
              title={t(formatUnderlinedString(KYCLinks?.kyc_status) ?? '')}
              message={
                !isKYCPending
                  ? isKYCFailed
                    ? t('KYC Failed tip')
                    : t('Proceed to view virtual account details')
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
          {bridgeStep === BridgeStep.CHOOSE_METHOD && (
            <ChooseMethod
              setSelectedPaymentRail={(s) => {
                setSelectedPaymentRail(s);
                setBridgeStep(BridgeStep.VIRTUAL_BANK_ACCOUNTS);
              }}
            />
          )}
          {bridgeStep === BridgeStep.VIRTUAL_BANK_ACCOUNTS &&
            (!isGetTransferDetailLoading && (depositResp || transferDetail) ? (
              <VirtualBankAccount
                bankAccountInfo={
                  (depositResp || transferDetail)?.source_deposit_instructions
                }
                transferDetail={transferDetail}
                selectedPaymentRail={selectedPaymentRail}
                setSelectedPaymentRail={(s) => {
                  setTransferId(undefined);
                  updateCWI({ transfer_id: '' });
                  setSelectedPaymentRail(s);
                }}
                expanded={expanded}
                setExpanded={setExpanded}
                activeTab={activeTab}
                // setActiveTab={setActiveTab}
              />
            ) : (
              <Loading
                className={`${!expanded ? 'h-[437.99px]' : 'h-[600.94px]'}`}
              />
            ))}
        </motion.div>
      </AnimatePresence>
    </div>
  );
};

export default Bridge;
