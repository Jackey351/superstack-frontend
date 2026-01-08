import React, { FC, useCallback, useMemo } from 'react';
import { ChevronRight } from 'lucide-react';
import { useVaultActionsContext } from '../context';
import { VaultActionsStep, VaultActionsType } from '../context/types';
import VaultIcon from '@/public/vault.svg';
import { useVault } from '@/hooks/use-vault';
import { HLP_VAULT_ADDRESS } from '@/constants';

const VaultSelect: FC = () => {
  const { setCurrentStep, selectedVaultAddress, type } =
    useVaultActionsContext();
  const {
    vault: { vaultList },
  } = useVault();

  const selectedVault = useMemo(() => {
    return vaultList.data.find(
      (vault) =>
        vault.summary.vaultAddress.toLowerCase() ===
        selectedVaultAddress?.toLowerCase(),
    );
  }, [vaultList, selectedVaultAddress]);

  const handleClick = useCallback(
    (e: React.MouseEvent) => {
      e.preventDefault();
      e.stopPropagation();
      if (selectedVaultAddress === HLP_VAULT_ADDRESS) {
        return;
      }
      setCurrentStep(VaultActionsStep.SelectVault);
    },
    [selectedVaultAddress, setCurrentStep],
  );

  if (![VaultActionsType.Deposit, VaultActionsType.Withdraw].includes(type)) {
    return null;
  }

  return (
    <div className="mt-4" onClick={handleClick}>
      <div className="w-fill bg-white-100-gradient border-white-100 hover:bg-white-200 flex cursor-pointer items-center gap-3 rounded-xl border px-3 py-2.5 backdrop-blur-[50px] transition-all duration-200">
        <div className="flex size-7 items-center justify-center rounded-full bg-white/10">
          <VaultIcon className="size-4" />
        </div>
        <span className="text-sm">{selectedVault?.summary.name}</span>
        {selectedVaultAddress !== HLP_VAULT_ADDRESS && (
          <ChevronRight className="ml-auto size-4 text-slate-500" />
        )}
      </div>
    </div>
  );
};

export default VaultSelect;
