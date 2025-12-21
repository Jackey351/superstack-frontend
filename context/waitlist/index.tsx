import { createContext, useEffect } from 'react';
import { atomWithStorage } from 'jotai/utils';
import { fetchMyWaitlist, WaitlistResponse } from '@/api/waitlist';
import { useQuery } from '@tanstack/react-query';
import { useWalletStatus } from 'superstack-wallet-sdk';
import { useAtom } from 'jotai';
import { useActiveWallet } from '@/context/wallet';

interface WaitlistContextProps {
  myWaitList?: WaitlistResponse[];
}

export const WaitlistContext = createContext<WaitlistContextProps>({
  myWaitList: [],
});

export type WaitlistForm = {
  portfolioSize?: string;
  ltv?: string;
  assets?: string;
  amount?: string;
  evmAddress?: string;
  tgUsername?: string;
};
export const steps = [
  'Connect Wallet',
  'Portfolio Size',
  'Desired LTV',
  'Assets',
  // 'Amount',
  'Telegram',
  'Completed',
];
export const WaitlistStepAtom = atomWithStorage('waitlist-step', 0);
export const WaitlistFormAtom = atomWithStorage<WaitlistForm>('waitlist-form', {
  portfolioSize: undefined,
  ltv: undefined,
  assets: undefined,
  amount: undefined,
  evmAddress: undefined,
  tgUsername: undefined,
});

export const WaitlistContextProvider = ({
  children,
}: {
  children: React.ReactNode;
}) => {
  const { wallet } = useActiveWallet();
  const { isInitialized } = useWalletStatus();
  const [, setStep] = useAtom(WaitlistStepAtom);
  const [, setWaitlistForm] = useAtom(WaitlistFormAtom);

  const { data: myWaitList } = useQuery({
    queryKey: ['fetchMyWaitlist', wallet?.solanaAddress ?? ''],
    queryFn: ({ queryKey: [, params] }) => fetchMyWaitlist(params),
    // gcTime: 0,
    // staleTime: 0,
  });

  useEffect(() => {
    if (isInitialized && !wallet?.solanaAddress) {
      setStep(0);
      setWaitlistForm({});
    } else if (myWaitList?.[0]?.status === 0 || myWaitList?.[0]?.status === 1) {
      setStep(steps.length - 1);
    }
  }, [
    isInitialized,
    myWaitList,
    setStep,
    setWaitlistForm,
    wallet?.solanaAddress,
  ]);

  return (
    <WaitlistContext.Provider
      value={{
        myWaitList,
      }}
    >
      {children}
    </WaitlistContext.Provider>
  );
};
