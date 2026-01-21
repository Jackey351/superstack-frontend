'use client';

import { CrossMarginTablesProvider } from '@/components/TradingTables/context/CrossMarginTablesContext';
import { TradingTablesTabs } from '@/components/TradingTables/context/types';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { useTranslations } from 'next-intl';
import { FC, useState } from 'react';
import { AccountDetails, MarginStats } from './components';
import BorrowActionsModal from './components/BorrowActions';
import { BorrowActionsType } from './components/BorrowActions/context/types';
import { useQueryCrossMarginGeneralInfo } from './hooks/useQueryCrossMarginGeneralInfo';
import { useQueryAccountByIds } from './hooks/useQueryAccountByIds';
import { useCrossMargin } from '@/context/crossMargin';
import { useActiveWallet } from '@/context/wallet';
import { CrossMarginTables } from '@/components/TradingTables/CrossMarginTables';
import { AccountMode } from 'superstack-wallet-sdk';

const CrossMargin: FC = () => {
  const [activeSubTab, setActiveSubTab] = useState<TradingTablesTabs>(
    TradingTablesTabs.Collateral,
  );
  const t = useTranslations();
  const { wallet } = useActiveWallet();
  const { data: generalInfo, isLoading: isLoadingGeneralInfo } =
    useQueryCrossMarginGeneralInfo();
  const { data: accountData, isLoading: isLoadingAccount } =
    useQueryAccountByIds({
      accountIds: wallet?.ethereumAddress ? [wallet.ethereumAddress] : [],
      enabled: !!wallet?.ethereumAddress,
    });
  const { requestSwitchToUnified } = useCrossMargin();

  return (
    <div
      className={cn(
        'mx-auto flex w-full flex-col',
        'p-4',
        'max-w-[1320px] flex-1',
        'h-[150vh] overflow-hidden md:h-full',
        'portfolio-height',
      )}
    >
      <div className="flex w-full items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-3">
            <h1 className="text-2xl">{t('Margin')}</h1>
          </div>
          <p className="mt-2 text-slate-500">
            {t('Borrow USDC using crypto as collateral')}
          </p>
        </div>
        <div className="flex gap-2">
          {wallet?.isSuperstackRootEthereumAddress ||
          wallet?.isSuperstackSubAccountEthereumAddress ? (
            wallet?.accountMode !== AccountMode.Unified ? (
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
                  trigger={
                    <Button className="h-9 px-4 font-medium">
                      {t('Borrow')}
                    </Button>
                  }
                />
                <BorrowActionsModal
                  type={BorrowActionsType.Repay}
                  trigger={
                    <Button
                      variant="secondary"
                      className="h-9 px-4 font-medium"
                    >
                      {t('Repay')}
                    </Button>
                  }
                />
              </>
            )
          ) : null}
        </div>
      </div>

      <MarginStats data={generalInfo} isLoading={isLoadingGeneralInfo} />
      <AccountDetails
        account={accountData?.accounts?.[0]}
        isLoading={isLoadingAccount}
      />
      <div className="flex flex-1 flex-col overflow-hidden">
        <div className="flex w-full flex-1 flex-col items-center overflow-hidden">
          <CrossMarginTablesProvider
            loading={false}
            activeTab={activeSubTab}
            setActiveTab={setActiveSubTab}
          >
            <CrossMarginTables
              className={cn('h-full min-h-[400px]', 'mt-4 w-full flex-1')}
            />
          </CrossMarginTablesProvider>
        </div>
      </div>
    </div>
  );
};

export default CrossMargin;
