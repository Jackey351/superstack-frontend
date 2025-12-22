import React, { useEffect, useState } from 'react';
// import SelectId from './noah-steps/SelectId';
// import Upload from './noah-steps/Upload';
// import LivenessCheck from './noah-steps/LivenessCheck';
// import PersonDetails from './noah-steps/PersonDetails';
// import Questionnaire from './noah-steps/Questionnaire';
// import PhoneVerification from './noah-steps/PhoneVerification';
// import VerificationCode from './noah-steps/VerificationCode';
import VirtualBankAccount from './noah-steps/VirtualBankAccount';
import { NoahStep, useNoahStep } from './store';
import Onboarding from './noah-steps/Onboarding';
import {
  bankDepositToOnChainAddress,
  getCustomerById,
  getNoahOnboardSessionUrl,
} from '@/api/noah';
import { useActiveWallet } from '@/context/wallet';
import { useQuery } from '@tanstack/react-query';
import { Loader2 } from 'lucide-react';
import { Hex } from 'viem';

const Noah = () => {
  const [noahStep, setNoahStep] = useNoahStep();
  const { wallet } = useActiveWallet();
  const walletId = wallet?.userId ?? '';
  const [isVerificationPending, setIsVerificationPending] = useState(false);

  const { data: customer, isLoading: isCustomerLoading } = useQuery({
    queryKey: ['noah-customer', walletId],
    queryFn: ({ queryKey: [, id] }) => getCustomerById(id),
    enabled: !!wallet?.userId,
    refetchInterval: (latestData) =>
      latestData.state.data?.Verification.Status !== 'Approved' ? 5000 : false,
  });

  const { data: hostedURL, isLoading: isOnboardPending } = useQuery({
    queryKey: ['noah-onboarding', wallet?.userId as string],
    queryFn: ({ queryKey: [, id] }) =>
      getNoahOnboardSessionUrl(
        id,
        location.origin.startsWith('http://localhost')
          ? 'https://test.superstack.xyz'
          : location.origin,
      ),
    enabled: !!wallet?.userId && customer === null,
  });

  const { data: bankAccountInfo, isLoading: isDepositLoading } = useQuery({
    queryKey: ['noah-deposit', walletId, wallet?.forwardSolanaAddress as Hex],
    queryFn: ({ queryKey: [, id, address] }) =>
      bankDepositToOnChainAddress({
        CustomerID: id,
        FiatCurrency: 'USD',
        CryptoCurrency: 'USDC_TEST',
        Network: 'SolanaDevnet',
        DestinationAddress: {
          Address: address,
        },
      }),
    enabled: !!(
      customer?.Verification.Status === 'Approved' &&
      wallet?.userId &&
      wallet?.forwardSolanaAddress
    ),
  });

  console.log({ customer, bankAccountInfo });

  useEffect(() => {
    if (customer === null) {
      setNoahStep(NoahStep.ONBOARDING);
      setIsVerificationPending(false);
    } else {
      if (customer?.Verification.Status === 'Approved' && bankAccountInfo) {
        setNoahStep(NoahStep.VIRTUAL_BANK_ACCOUNTS);
        setIsVerificationPending(false);
      } else {
        setIsVerificationPending(true);
      }
    }
  }, [bankAccountInfo, customer, setNoahStep]);

  if (
    isCustomerLoading ||
    isOnboardPending ||
    isVerificationPending ||
    isDepositLoading
  ) {
    return (
      <div
        className={`flex ${isOnboardPending ? 'h-[80vh]' : 'h-[515.25px]'} items-center justify-center`}
      >
        <div className="pb-8">
          <Loader2 className="text-blue size-12 animate-spin" />
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col">
      {/* {noahStep === NoahStep.SELECT_ID && <SelectId />}
      {noahStep === NoahStep.UPLOAD_ID && <Upload />}
      {noahStep === NoahStep.LIVENESS_CHECK && <LivenessCheck />}
      {noahStep === NoahStep.PERSONAL_DETAILS && <PersonDetails />}
      {noahStep === NoahStep.QUESTIONNAIRE && <Questionnaire />}
      {noahStep === NoahStep.PHONE_VERIFICATION && <PhoneVerification />}
      {noahStep === NoahStep.VERIFICATION_CODE && <VerificationCode />} */}
      {noahStep === NoahStep.ONBOARDING && hostedURL && (
        <Onboarding hostedURL={hostedURL} />
      )}
      {noahStep === NoahStep.VIRTUAL_BANK_ACCOUNTS && bankAccountInfo && (
        <VirtualBankAccount bankAccountInfo={bankAccountInfo} />
      )}
    </div>
  );
};

export default Noah;
