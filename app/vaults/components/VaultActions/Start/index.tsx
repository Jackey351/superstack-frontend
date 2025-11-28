import React, { useMemo } from 'react';
import AmountInput from './AmountInput';
import TokenSelect from './TokenSelect';
import { Button } from '@/components/ui/button';
import { useTranslations } from 'next-intl';
import { useVaultActionsContext } from '../context';
import { VaultActionsType } from '../context/types';
import Message from './Message';
import { useSubmit } from './handlers';
import VaultSelect from './VaultSelect';
import ValidatorSelect from './ValidatorSelect';
import { isValidNumber } from '@/lib/isValidNumber';
import BigNumber from 'bignumber.js';
import HyperbeatVaultSelect from './HyperbeatVaultSelect';
import HyperbeatWithdrawTypeSelect from './HyperbeatWithdrawTypeSelect';
import DestinationTokenSelect from './DestinationTokenSelect';

const Start = () => {
  const { stepIsValid, type, selectedToken, form } = useVaultActionsContext();
  const t = useTranslations();
  const { handleSubmit, isLoading } = useSubmit();
  const payAmountInNative = form.watch('core.pay.amountInNative');

  const buttonText = useMemo(() => {
    if (
      isValidNumber(payAmountInNative) &&
      BigNumber(payAmountInNative).isGreaterThan(
        selectedToken?.amountNative ?? 0,
      )
    ) {
      return t('Insufficient balance');
    }
    switch (type) {
      case VaultActionsType.Create: {
        return t('Next');
      }
      case VaultActionsType.Deposit:
      case VaultActionsType.HyperbeatDeposit: {
        return isLoading ? t('Depositing') : t('Deposit');
      }
      case VaultActionsType.Withdraw:
      case VaultActionsType.HyperbeatWithdraw: {
        return isLoading ? t('Withdrawing') : t('Withdraw');
      }
      case VaultActionsType.Stake: {
        return isLoading ? t('Staking') : t('Stake');
      }
      case VaultActionsType.Unstake: {
        return isLoading ? t('Unstaking') : t('Unstake');
      }
      case VaultActionsType.WithdrawToSpot: {
        return isLoading ? t('Withdrawing') : t('Withdraw');
      }
    }
  }, [type, t, isLoading, payAmountInNative, selectedToken?.amountNative]);

  return (
    <div className="flex w-full flex-1 flex-col gap-9 overflow-hidden px-4 pt-8 pb-5">
      <div className="flex flex-col">
        <AmountInput />
        <TokenSelect />
        <VaultSelect />
        <ValidatorSelect />
        <HyperbeatVaultSelect />
        <DestinationTokenSelect />
        <HyperbeatWithdrawTypeSelect />
        <Message />
        <Button
          disabled={!stepIsValid || isLoading}
          className="mt-4 w-full rounded-full"
          size="lg"
          onClick={handleSubmit}
        >
          {buttonText}
        </Button>
      </div>
    </div>
  );
};

export default Start;
