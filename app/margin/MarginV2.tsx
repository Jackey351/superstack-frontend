'use client';

import { CreditTablesProviderV2 } from '@/components/TradingTables/context/CreditTablesContextV2';
import { TradingTablesTabs } from '@/components/TradingTables/context/types';
import { CreditTablesV2 } from '@/components/TradingTables/CreditTablesV2';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { BaseToken, TokenChain } from '@/services/OrderService/types';
import { useTranslations } from 'next-intl';
import { FC, useState } from 'react';
import { AccountDetailsV2, MarginStatsV2 } from './components';
import BorrowActionsModal from './components/BorrowActionsV2';
import { BorrowActionsType } from './components/BorrowActionsV2/context/types';
import { useQueryCrossMarginGeneralInfo } from './hooks/useQueryCrossMarginGeneralInfo';
import { useCrossMargin } from '@/context/crossMargin';
// import { useQueryCrossMarginOpenPositions } from './hooks/useQueryCrossMarginOpenPositions';

const MarginV2: FC = () => {
  const [activeSubTab, setActiveSubTab] = useState<TradingTablesTabs>(
    TradingTablesTabs.Collateral,
  );
  const t = useTranslations();
  const { data: generalInfo, isLoading: isLoadingGeneralInfo } =
    useQueryCrossMarginGeneralInfo();
  const { accountMode, requestSwitchToUnified } = useCrossMargin();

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
          </div>
          <p className="mt-1 text-sm text-slate-500">
            {t('Borrow USDC using crypto as collateral')}
          </p>
        </div>
        <div className="flex gap-2">
          {accountMode === 'basic' ? (
            <Button
              className="h-9 px-4 font-medium"
              onClick={requestSwitchToUnified}
            >
              {t('Switch to Unified Mode to Borrow')}
            </Button>
          ) : (
            <>
              <BorrowActionsModal
                type={BorrowActionsType.Borrow}
                collateralToken={{
                  chain: TokenChain.HyperCore,
                  pairName: `UBTC_USDC`,
                }}
                borrowToken={BaseToken.HyperPerpsUSDC}
                trigger={
                  <Button className="h-9 px-4 font-medium">
                    {t('Borrow')}
                  </Button>
                }
              />
              <BorrowActionsModal
                type={BorrowActionsType.Repay}
                collateralToken={{
                  chain: TokenChain.HyperCore,
                  pairName: `UBTC_USDC`,
                }}
                borrowToken={BaseToken.HyperPerpsUSDC}
                trigger={
                  <Button variant="secondary" className="h-9 px-4 font-medium">
                    {t('Repay')}
                  </Button>
                }
              />
            </>
          )}
        </div>
      </div>

      <MarginStatsV2 data={generalInfo} isLoading={isLoadingGeneralInfo} />
      <AccountDetailsV2 />
      <div className="flex flex-1 flex-col">
        <div className="flex w-full flex-1 flex-col items-center">
          <CreditTablesProviderV2
            loading={false}
            activeTab={activeSubTab}
            setActiveTab={setActiveSubTab}
          >
            <CreditTablesV2
              className={cn('h-full min-h-[400px]', 'mt-5 w-full flex-1')}
            />
          </CreditTablesProviderV2>
        </div>
      </div>
    </div>
  );
};

export default MarginV2;
