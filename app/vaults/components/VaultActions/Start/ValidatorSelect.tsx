import React, { FC, useCallback, useMemo } from 'react';
import { ChevronRight } from 'lucide-react';
import { useVaultActionsContext } from '../context';
import { VaultActionsStep, VaultActionsType } from '../context/types';
import ValidatorIcon from '@/public/validator.svg';
import { useVault } from '@/hooks/use-vault';

const ValidatorSelect: FC = () => {
  const { setCurrentStep, selectedValidatorAddress, calculator, type } =
    useVaultActionsContext();
  const {
    stake: { validatorsList },
  } = useVault();

  const selectedValidator = useMemo(() => {
    return validatorsList.data.find(
      (validator) =>
        validator.validator.toLowerCase() ===
        selectedValidatorAddress?.toLowerCase(),
    );
  }, [validatorsList, selectedValidatorAddress]);

  const handleClick = useCallback(
    (e: React.MouseEvent) => {
      e.preventDefault();
      e.stopPropagation();
      setCurrentStep(VaultActionsStep.SelectValidator);
      calculator.handlePayAmountInNativeChange({ value: '' });
    },
    [calculator, setCurrentStep],
  );

  if (![VaultActionsType.Stake, VaultActionsType.Unstake].includes(type)) {
    return null;
  }

  return (
    <div className="mt-4" onClick={handleClick}>
      <div className="w-fill bg-white-100-gradient border-white-100 hover:bg-white-200 flex cursor-pointer items-center gap-3 rounded-lg border px-3 py-2.5 backdrop-blur-[50px] transition-all duration-200">
        <div className="flex size-7 items-center justify-center rounded-full bg-white/10">
          <ValidatorIcon className="size-4" />
        </div>
        <span className="text-sm">{selectedValidator?.name}</span>
        <ChevronRight className="ml-auto size-4 text-slate-500" />
      </div>
    </div>
  );
};

export default ValidatorSelect;
