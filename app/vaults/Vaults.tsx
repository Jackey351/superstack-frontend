'use client';

import React, { FC } from 'react';
import { cn } from '@/lib/utils';
import { useTranslations } from 'next-intl';
import VaultsContent from './components/VaultsContent';
import AccountSummary from './components/AccountSummary';
import VaultActionsModal from './components/VaultActions';
import { Button } from '@/components/ui/button';
import { VaultActionsType } from './components/VaultActions/context/types';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { useActiveWallet } from '@/context/wallet';

const Vaults: FC<{ isRootPage?: boolean; isLighter?: boolean }> = ({
  isRootPage,
  isLighter = false,
}) => {
  const t = useTranslations();
  const { wallet } = useActiveWallet();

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
        {isRootPage ? (
          <span className="text-2xl">{t('Vaults')}</span>
        ) : (
          <div className="flex cursor-pointer items-center gap-2">
            <Link href="/vaults" className="text-slate-500">
              <div className="group p-1">
                <ArrowLeft className="size-4.5 transition-colors duration-200 group-hover:text-slate-50" />
              </div>
            </Link>
            <span className="text-2xl">
              {isLighter
                ? 'Lighter Users Vaults'
                : t('Hyperliquid Users Vaults')}
            </span>
          </div>
        )}

        {!!wallet?.isHyperliquidMainEthereumAddress && !isRootPage && (
          <VaultActionsModal
            trigger={
              <Button className="h-9 px-3 font-medium">
                {t('Create Vault')}
              </Button>
            }
            type={VaultActionsType.Create}
          />
        )}
      </div>
      <AccountSummary isRootPage={isRootPage} isLighter={isLighter} />
      <VaultsContent isRootPage={isRootPage} isLighter={isLighter} />
    </div>
  );
};

export default Vaults;
