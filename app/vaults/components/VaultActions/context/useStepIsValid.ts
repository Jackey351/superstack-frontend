import { UseFormReturn } from 'react-hook-form';
import { VaultActionsStep, VaultActionsType } from './types';
import { z } from 'zod';
import { vaultActionsSchema } from '../schema';
import { isValidNumber } from '@/lib/isValidNumber';
import BigNumber from 'bignumber.js';
import { useMemo } from 'react';
import { useVault } from '@/hooks/use-vault';
import { VaultActionsToken } from './useTokenList';

export const useStepIsValid = ({
  form,
  type,
  currentStep,
  selectedVaultAddress,
  selectedValidatorAddress,
  selectedToken,
}: {
  form: UseFormReturn<z.infer<typeof vaultActionsSchema>>;
  type: VaultActionsType;
  currentStep: VaultActionsStep;
  selectedVaultAddress: string | null;
  selectedValidatorAddress: string | null;
  selectedToken: VaultActionsToken | null;
}) => {
  const {
    vault: { userVaultEquities },
    stake: { validatorsList },
  } = useVault();
  const payAmountInUSD = form.watch('core.pay.amountInUSD');
  const payAmountInNative = form.watch('core.pay.amountInNative');
  const name = form.watch('info.name');
  const description = form.watch('info.description');

  const stepIsValid = useMemo(() => {
    const vaultEquity = userVaultEquities.find(
      (vault) => vault.vaultAddress === selectedVaultAddress,
    );
    const validator = validatorsList.data.find(
      (validator) => validator.validator === selectedValidatorAddress,
    );
    const isInsufficientBalance =
      isValidNumber(payAmountInNative) &&
      BigNumber(payAmountInNative).isGreaterThan(
        selectedToken?.amountNative ?? 0,
      );
    switch (type) {
      case VaultActionsType.Create: {
        if (currentStep === VaultActionsStep.Start) {
          return (
            isValidNumber(payAmountInUSD) &&
            !isInsufficientBalance &&
            BigNumber(payAmountInUSD).isGreaterThanOrEqualTo(100) &&
            BigNumber(selectedToken?.amountUSD ?? 0).isGreaterThanOrEqualTo(200)
          );
        }
        if (currentStep === VaultActionsStep.EditDescription) {
          return name.length > 0 && description.length >= 10;
        }
        return true;
      }
      case VaultActionsType.Deposit: {
        if (currentStep === VaultActionsStep.Start) {
          return (
            isValidNumber(payAmountInUSD) &&
            BigNumber(payAmountInUSD).isGreaterThan(0) &&
            !!selectedVaultAddress &&
            !isInsufficientBalance
          );
        }
        return true;
      }
      case VaultActionsType.Withdraw: {
        if (currentStep === VaultActionsStep.Start) {
          return (
            isValidNumber(payAmountInUSD) &&
            BigNumber(payAmountInUSD).isGreaterThan(0) &&
            Date.now() > (vaultEquity?.lockedUntilTimestamp ?? 0) &&
            !isInsufficientBalance
          );
        }
        return true;
      }
      case VaultActionsType.Stake: {
        if (currentStep === VaultActionsStep.Start) {
          return (
            isValidNumber(payAmountInUSD) &&
            BigNumber(payAmountInUSD).isGreaterThan(0) &&
            !!selectedValidatorAddress &&
            !isInsufficientBalance
          );
        }
        return true;
      }
      case VaultActionsType.Unstake: {
        if (currentStep === VaultActionsStep.Start) {
          return (
            isValidNumber(payAmountInUSD) &&
            BigNumber(payAmountInUSD).isGreaterThan(0) &&
            !!selectedValidatorAddress &&
            Date.now() > (validator?.lockedUntilTimestamp ?? 0) &&
            !isInsufficientBalance
          );
        }
        return true;
      }
      case VaultActionsType.WithdrawToSpot: {
        if (currentStep === VaultActionsStep.Start) {
          return (
            isValidNumber(payAmountInUSD) &&
            BigNumber(payAmountInUSD).isGreaterThan(0) &&
            !isInsufficientBalance
          );
        }
        return true;
      }
      case VaultActionsType.HyperbeatDeposit: {
        if (currentStep === VaultActionsStep.Start) {
          if (
            typeof selectedToken?.hyperbeat?.capacity?.current === 'number' &&
            BigNumber(payAmountInNative).isGreaterThan(
              selectedToken?.hyperbeat?.capacity?.current,
            ) &&
            selectedToken?.hyperbeat?.capacity?.tokenSymbol ===
              selectedToken?.symbol
          ) {
            return false;
          }
          return (
            isValidNumber(payAmountInUSD) &&
            BigNumber(payAmountInUSD).isGreaterThan(0) &&
            !isInsufficientBalance
          );
        }
        return true;
      }
      case VaultActionsType.HyperbeatWithdraw: {
        if (currentStep === VaultActionsStep.Start) {
          return (
            isValidNumber(payAmountInUSD) &&
            BigNumber(payAmountInUSD).isGreaterThan(0) &&
            !isInsufficientBalance
          );
        }
        return true;
      }
    }
  }, [
    userVaultEquities,
    validatorsList.data,
    payAmountInNative,
    selectedToken?.amountNative,
    selectedToken?.amountUSD,
    selectedToken?.hyperbeat?.capacity,
    selectedToken?.symbol,
    type,
    selectedVaultAddress,
    selectedValidatorAddress,
    currentStep,
    payAmountInUSD,
    name.length,
    description.length,
  ]);

  return stepIsValid;
};
