/* eslint-disable @next/next/no-img-element */
import React, { FC, useMemo } from 'react';
import { useVaultActionsContext } from '../context';
import { VaultActionsType } from '../context/types';
import { useVault } from '@/hooks/use-vault';

const HyperbeatVaultSelect: FC = () => {
  const { selectedVaultAddress, type, selectedToken } =
    useVaultActionsContext();
  const {
    hyperbeat: { hyperbeatVaultList },
  } = useVault();

  const selectedVault = useMemo(() => {
    return hyperbeatVaultList.find(
      (vault) =>
        vault.vaultInfo.address.toLowerCase() ===
        selectedVaultAddress?.toLowerCase(),
    );
  }, [hyperbeatVaultList, selectedVaultAddress]);

  if (
    ![
      VaultActionsType.HyperbeatDeposit,
      VaultActionsType.HyperbeatWithdraw,
    ].includes(type)
  ) {
    return null;
  }

  return (
    <div className="mt-4">
      <div className="w-fill bg-white-100-gradient border-white-100 hover:bg-white-200 flex cursor-pointer items-center gap-3 rounded-xl border px-3 py-2.5 backdrop-blur-[50px] transition-all duration-200">
        <div className="flex size-7 items-center justify-center rounded-full bg-white/10">
          <img src={selectedVault?.imageUrl} alt="" className="size-7" />
        </div>
        <div className="flex h-full flex-col justify-between">
          <span className="text-sm">{selectedVault?.vaultInfo.name}</span>
          {type === VaultActionsType.HyperbeatWithdraw && (
            <span className="text-xs text-slate-500">
              {selectedToken?.amountNative} {selectedToken?.name} available
            </span>
          )}
        </div>
      </div>
    </div>
  );
};

export default HyperbeatVaultSelect;
