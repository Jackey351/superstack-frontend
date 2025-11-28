import { IntlFunc } from '@/types';
import { VaultActionsType } from '../../context/types';

export function getToastMap(t: IntlFunc, amount: string) {
  const loadingToastMap: Record<string, string> = {
    [VaultActionsType.Create]: t('creatingVaultToast'),
    [VaultActionsType.Deposit]: t('depositingVaultToast', { amount }),
    [VaultActionsType.HyperbeatDeposit]: t('depositingVaultToast', { amount }),
    [VaultActionsType.Withdraw]: t('withdrawingVaultToast', { amount }),
    [VaultActionsType.HyperbeatWithdraw]: t('withdrawingVaultToast', {
      amount,
    }),
    [VaultActionsType.Stake]: t('stakingVaultToast', { amount }),
    [VaultActionsType.Unstake]: t('unstakingVaultToast', { amount }),
    [VaultActionsType.WithdrawToSpot]: t('withdrawingToSpotVaultToast', {
      amount,
    }),
  };
  const successToastMap: Record<string, string> = {
    [VaultActionsType.Deposit]: t('depositVaultSuccessToast', { amount }),
    [VaultActionsType.HyperbeatDeposit]: t('depositVaultSuccessToast', {
      amount,
    }),
    [VaultActionsType.Withdraw]: t('withdrawVaultSuccessToast', { amount }),
    [VaultActionsType.HyperbeatWithdraw]: t('withdrawVaultSuccessToast', {
      amount,
    }),
    [VaultActionsType.Stake]: t('stakingVaultSuccessToast', { amount }),
    [VaultActionsType.Unstake]: t('unstakingVaultSuccessToast', { amount }),
    [VaultActionsType.WithdrawToSpot]: t('withdrawingToSpotVaultSuccessToast', {
      amount,
    }),
  };
  const errorToastMap: Record<string, string> = {
    [VaultActionsType.Deposit]: t('depositVaultFailedToast'),
    [VaultActionsType.HyperbeatDeposit]: t('depositVaultFailedToast'),
    [VaultActionsType.Withdraw]: t('withdrawVaultFailedToast'),
    [VaultActionsType.HyperbeatWithdraw]: t('withdrawVaultFailedToast'),
    [VaultActionsType.Stake]: t('stakingVaultFailedToast'),
    [VaultActionsType.Unstake]: t('unstakingVaultFailedToast'),
    [VaultActionsType.WithdrawToSpot]: t('withdrawingToSpotVaultFailedToast'),
  };
  return {
    loadingToastMap,
    successToastMap,
    errorToastMap,
  };
}
