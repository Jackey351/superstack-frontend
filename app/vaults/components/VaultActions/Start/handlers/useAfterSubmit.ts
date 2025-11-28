import { useCallback } from 'react';
import { VaultActionsType } from '../../context/types';
import { useVaultActionsContext } from '../../context';
import { useVault } from '@/hooks/use-vault';
import { toast } from 'sonner';
import { getToastMap } from './toastMap';
import { useTranslations } from 'next-intl';

export function useAfterSubmit() {
  const t = useTranslations();
  const { type, selectedVaultAddress, calculator, setIsOpen } =
    useVaultActionsContext();
  const {
    vault: { refetchVaultsData },
    stake: { refetchStakeData },
    hyperbeat: { refetchHyperbeatData },
  } = useVault();

  const handleAfterSubmit = useCallback(
    ({
      loadingToast,
      amount,
    }: {
      loadingToast: string | number | undefined;
      amount: string;
    }) => {
      if (
        [VaultActionsType.Deposit, VaultActionsType.Withdraw].includes(type)
      ) {
        refetchVaultsData();
        dispatchEvent(
          new CustomEvent('refetch-vault-detail', {
            detail: { vaultAddress: selectedVaultAddress },
          }),
        );
      }
      if (
        [
          VaultActionsType.Stake,
          VaultActionsType.Unstake,
          VaultActionsType.WithdrawToSpot,
        ].includes(type)
      ) {
        refetchStakeData();
      }
      if (
        [
          VaultActionsType.HyperbeatDeposit,
          VaultActionsType.HyperbeatWithdraw,
        ].includes(type)
      ) {
        refetchHyperbeatData();
      }
      const { successToastMap } = getToastMap(t, amount);
      if (![VaultActionsType.Create].includes(type)) {
        toast.success(successToastMap[type], {
          id: loadingToast,
        });
        calculator.handlePayAmountInUSDChange({
          value: '',
        });
        setIsOpen(false);
      }
    },
    [
      calculator,
      refetchHyperbeatData,
      refetchStakeData,
      refetchVaultsData,
      selectedVaultAddress,
      setIsOpen,
      t,
      type,
    ],
  );

  return handleAfterSubmit;
}
