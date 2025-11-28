'use client';

import React from 'react';
import { cn } from '@/lib/utils';
import { useTranslations } from 'next-intl';
import StakingContent from './components/StakingContent';
import AccountSummary from './components/AccountSummary';
import { Button } from '@/components/ui/button';
import VaultActionsModal from '@/app/vaults/components/VaultActions';
import { VaultActionsType } from '@/app/vaults/components/VaultActions/context/types';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { useVault } from '@/hooks/use-vault';
import { useActiveWallet } from '@/context/wallet';

const Staking = () => {
  const t = useTranslations();
  const {
    stake: { validatorsList, delegatorSummary },
  } = useVault();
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
        <div className="flex items-center gap-2">
          <Link href="/vaults" className="text-slate-500">
            <div className="group p-1">
              <ArrowLeft className="size-4.5 transition-colors duration-200 group-hover:text-slate-50" />
            </div>
          </Link>
          <span className="text-2xl">{t('Hyperliquid Staking')}</span>
        </div>
        <div className="flex flex-wrap items-center justify-end gap-2">
          {!!wallet?.isHyperliquidMainEthereumAddress && (
            <VaultActionsModal
              trigger={
                <Button className="h-9 px-3 font-medium">{t('Stake')}</Button>
              }
              type={VaultActionsType.Stake}
            />
          )}
          {validatorsList.data.some(
            (validator) => Number(validator.userStake) > 0,
          ) &&
            !!wallet?.isHyperliquidMainEthereumAddress && (
              <VaultActionsModal
                trigger={
                  <Button variant="secondary" className="h-9 px-3 font-medium">
                    {t('Unstake')}
                  </Button>
                }
                type={VaultActionsType.Unstake}
              />
            )}
          {Number(delegatorSummary.data.undelegated) > 0 &&
            !!wallet?.isHyperliquidMainEthereumAddress && (
              <VaultActionsModal
                trigger={
                  <Button variant="secondary" className="h-9 px-3 font-medium">
                    {t('Withdraw to Spot')}
                  </Button>
                }
                type={VaultActionsType.WithdrawToSpot}
              />
            )}
        </div>
      </div>
      <AccountSummary />
      <StakingContent />
    </div>
  );
};

export default Staking;
