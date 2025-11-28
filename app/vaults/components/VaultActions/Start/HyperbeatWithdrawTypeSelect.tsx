import { Button } from '@/components/ui/button';
import React from 'react';
import { useTranslations } from 'next-intl';
import { useVaultActionsContext } from '../context';
import { VaultActionsType } from '../context/types';
import { cn } from '@/lib/utils';
import { hyperbeatVaultsContractMap } from '@/context/vault/hyperbeat/hyperbeatVaultsContractMap';

const HyperbeatWithdrawTypeSelect = () => {
  const t = useTranslations();
  const {
    hyperbeatWithdrawType,
    setHyperbeatWithdrawType,
    type,
    selectedVaultAddress,
  } = useVaultActionsContext();

  if (type !== VaultActionsType.HyperbeatWithdraw) {
    return null;
  }

  const contractInfo = hyperbeatVaultsContractMap.get(
    selectedVaultAddress?.toLowerCase() ?? '',
  );
  if (!contractInfo || contractInfo.withdrawMethods.length <= 1) {
    return null;
  }

  return (
    <div className="mt-4 flex">
      <Button
        variant={hyperbeatWithdrawType === 'instant' ? 'secondary' : 'ghost'}
        onClick={(e) => {
          e.preventDefault();
          setHyperbeatWithdrawType('instant');
        }}
        className={cn(
          'flex-1',
          hyperbeatWithdrawType !== 'instant' && 'text-slate-500',
        )}
      >
        {t('Instant Redeem')}
      </Button>
      <Button
        variant={hyperbeatWithdrawType === 'classic' ? 'secondary' : 'ghost'}
        onClick={(e) => {
          e.preventDefault();
          setHyperbeatWithdrawType('classic');
        }}
        className={cn(
          'flex-1',
          hyperbeatWithdrawType !== 'classic' && 'text-slate-500',
        )}
      >
        {t('Classic Redeem')}
      </Button>
    </div>
  );
};

export default HyperbeatWithdrawTypeSelect;
