import React, { useMemo } from 'react';
import { useTranslations } from 'next-intl';
import { useVaultActionsContext } from '../context';
import { VaultActionsType } from '../context/types';
import { Info } from 'lucide-react';
import { cn } from '@/lib/utils';
import dayjs from 'dayjs';
import { useVault } from '@/hooks/use-vault';
import BigNumber from 'bignumber.js';

const Message = () => {
  const t = useTranslations();
  const {
    vault: { userVaultEquities },
    stake: { validatorsList },
  } = useVault();
  const {
    type,
    selectedVaultAddress,
    selectedValidatorAddress,
    selectedToken,
    form,
    hyperbeatWithdrawType,
  } = useVaultActionsContext();
  const payAmountInNative = form.watch('core.pay.amountInNative');

  const message = useMemo(() => {
    const vaultEquity = userVaultEquities.find(
      (vault) => vault.vaultAddress === selectedVaultAddress,
    );
    const days = Math.round(
      dayjs(vaultEquity?.lockedUntilTimestamp).diff(dayjs(), 'day', true),
    );
    const validator = validatorsList.data.find(
      (validator) => validator.validator === selectedValidatorAddress,
    );
    const messageMap = {
      [VaultActionsType.Create]: {
        content: t('create_vault_info'),
        visible: true,
        color: 'text-slate-500',
      },
      [VaultActionsType.Deposit]: {
        content: t('vault_deposit_info'),
        visible: true,
        color: 'text-slate-500',
      },
      [VaultActionsType.Withdraw]: {
        content: t('vault_withdraw_info', {
          datetime: dayjs(vaultEquity?.lockedUntilTimestamp).format(
            'MM/DD/YYYY HH:mm:ss',
          ),
          days,
        }),
        visible: Date.now() < (vaultEquity?.lockedUntilTimestamp ?? 0),
        color: 'text-red-500',
      },
      [VaultActionsType.Stake]: {
        content: t('stake_info'),
        visible: true,
        color: 'text-slate-500',
      },
      [VaultActionsType.Unstake]: {
        content: t('unstake_info', {
          datetime: dayjs(validator?.lockedUntilTimestamp).format(
            'MM/DD/YYYY HH:mm:ss',
          ),
          days,
        }),
        visible: Date.now() < (validator?.lockedUntilTimestamp ?? 0),
        color: 'text-red-500',
      },
      [VaultActionsType.WithdrawToSpot]: {
        content: t('withdraw_to_spot_info'),
        visible: true,
        color: 'text-slate-500',
      },
      [VaultActionsType.HyperbeatDeposit]: {
        content: t('hyperbeat_dn_capacity'),
        visible: (() => {
          if (
            typeof selectedToken?.hyperbeat?.capacity?.current === 'number' &&
            BigNumber(payAmountInNative).isGreaterThan(
              selectedToken?.hyperbeat?.capacity?.current,
            ) &&
            selectedToken?.hyperbeat?.capacity?.tokenSymbol ===
              selectedToken?.symbol
          ) {
            return true;
          }
          return false;
        })(),
        color: 'text-red-500',
      },
      [VaultActionsType.HyperbeatWithdraw]: {
        content:
          hyperbeatWithdrawType === 'instant'
            ? t('hyperbeat_instant_redeem_tip')
            : t('hyperbeat_classic_redeem_tip'),
        visible: true,
        color: 'text-slate-500',
      },
    };
    return messageMap[type];
  }, [
    userVaultEquities,
    validatorsList.data,
    t,
    type,
    selectedVaultAddress,
    selectedValidatorAddress,
    selectedToken?.hyperbeat?.capacity,
    selectedToken?.symbol,
    payAmountInNative,
    hyperbeatWithdrawType,
  ]);

  if (!message.visible) return null;

  return (
    <div className={cn('mt-4 flex items-center gap-1 text-xs', message.color)}>
      <Info className="size-3 flex-shrink-0" />
      <span>{message.content}</span>
    </div>
  );
};

export default Message;
