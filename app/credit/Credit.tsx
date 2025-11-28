'use client';

import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { useTranslations } from 'next-intl';
import { FC, useEffect } from 'react';
import { CreditStats, PositionsTable } from './components';
import { useQueryCrossMarginGeneralInfo } from './hooks/useQueryCrossMarginGeneralInfo';
import { BaseToken, TokenChain } from '@/services/OrderService/types';
import BorrowActionsModal from './components/BorrowActions';
import { BorrowActionsType } from './components/BorrowActions/context/types';
import { useQueryCrossMarginOpenPositions } from './hooks/useQueryCrossMarginOpenPositions';
import { useActiveWallet, useWalletStatus } from 'superstack-wallet-sdk';
import { useQuery } from '@tanstack/react-query';
import { ConnectWalletProvider } from './components/Waitlist/ConnectWalletContext';
import { fetchMyWaitlist } from '@/api/waitlist';
import Waitlist, {
  steps,
  WaitlistFormAtom,
  WaitlistStepAtom,
} from './components/Waitlist';
import { useSearchParams } from 'next/navigation';
import { useAtom } from 'jotai';
import { IS_PROD_UAT_ENV } from '@/constants';

const Credit: FC = () => {
  const query = useSearchParams();
  const t = useTranslations();
  const { wallet } = useActiveWallet();
  const { data: generalInfo, isLoading: isLoadingGeneralInfo } =
    useQueryCrossMarginGeneralInfo();
  const { data: openPositions } = useQueryCrossMarginOpenPositions();
  const [, setStep] = useAtom(WaitlistStepAtom);
  const [, setWaitlistForm] = useAtom(WaitlistFormAtom);
  const { isInitialized } = useWalletStatus();

  const { data: myWaitList } = useQuery({
    queryKey: ['fetchMyWaitlist', wallet?.address ?? ''],
    queryFn: ({ queryKey: [, params] }) => fetchMyWaitlist(params),
    // gcTime: 0,
    // staleTime: 0,
  });

  useEffect(() => {
    if (isInitialized && !wallet?.address) {
      setStep(0);
      setWaitlistForm({});
    } else if (myWaitList?.[0]?.status === 0 || myWaitList?.[0]?.status === 1) {
      setStep(steps.length - 1);
    }
  }, [isInitialized, myWaitList, setStep, setWaitlistForm, wallet?.address]);

  if ((!myWaitList?.[0]?.status && !query.get('cm')) || IS_PROD_UAT_ENV) {
    return (
      <ConnectWalletProvider>
        <Waitlist />
      </ConnectWalletProvider>
    );
  }

  return (
    <div
      className={cn(
        'mx-auto flex w-full flex-col',
        'px-4 pt-4 pb-4',
        'max-w-[1320px] flex-1',
        'sm:pt-6 md:h-full',
      )}
    >
      <div className="flex w-full items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-3">
            <h1 className="text-2xl font-medium">{t('Credit')}</h1>
            <span className="flex h-6 items-center justify-center rounded-md border border-[#35F7FE]/4 bg-[#35F7FE]/12 p-2 text-sm leading-none font-medium text-[#35F7FE]/90">
              Beta
            </span>
          </div>
          <p className="mt-1 text-sm text-slate-500">
            {t('Borrow USDC using crypto as collateral')}
          </p>
        </div>
        <div className="flex gap-2">
          {openPositions?.positions?.length === 0 && (
            <BorrowActionsModal
              type={BorrowActionsType.Borrow}
              collateralToken={{
                chain: TokenChain.HyperCore,
                pairName: `UBTC_USDC`,
              }}
              borrowToken={BaseToken.HyperliquidUSDC}
              trigger={
                <Button className="h-9 px-4 font-medium">{t('Borrow')}</Button>
              }
            />
          )}
        </div>
      </div>

      <CreditStats data={generalInfo} isLoading={isLoadingGeneralInfo} />
      <div className="flex flex-1 flex-col">
        <div className="flex w-full flex-1 flex-col items-center">
          <PositionsTable className="mt-5 w-full flex-1" />
        </div>
      </div>
    </div>
  );
};

export default Credit;
