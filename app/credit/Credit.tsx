'use client';

import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { useTranslations } from 'next-intl';
import { FC } from 'react';
import { CreditStats, PositionsTable } from './components';
import { useQueryCrossMarginGeneralInfo } from './hooks/useQueryCrossMarginGeneralInfo';
import { BaseToken, TokenChain } from '@/services/OrderService/types';
import BorrowActionsModal from './components/BorrowActions';
import { BorrowActionsType } from './components/BorrowActions/context/types';
import { useQueryCrossMarginOpenPositions } from './hooks/useQueryCrossMarginOpenPositions';
import { ConnectWalletProvider } from './components/Waitlist/ConnectWalletContext';
import Waitlist from './components/Waitlist';
import { useSearchParams } from 'next/navigation';
import { IS_PROD_UAT_ENV } from '@/constants';
import { useWaitlist } from '@/hooks/use-waitlist';

const Credit: FC = () => {
  const query = useSearchParams();
  const t = useTranslations();
  const { data: generalInfo, isLoading: isLoadingGeneralInfo } =
    useQueryCrossMarginGeneralInfo();
  const { data: openPositions } = useQueryCrossMarginOpenPositions();

  const { myWaitList } = useWaitlist();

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
            <h1 className="text-2xl font-medium">{t('Margin')}</h1>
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
