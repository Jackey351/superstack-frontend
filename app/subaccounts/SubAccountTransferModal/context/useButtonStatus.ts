import { UseFormReturn } from 'react-hook-form';
import { SubAccountTransferType } from './types';
import { z } from 'zod';
import { subAccountTransferSchema } from '../schema';
import { isEmptyNumber, isValidNumber } from '@/lib/isValidNumber';
import BigNumber from 'bignumber.js';
import { SubAccountTransferToken } from './useTokenList';
import { useTranslations } from 'next-intl';

export const useButtonStatus = ({
  type,
  form,
  selectedToken,
}: {
  type: SubAccountTransferType;
  form: UseFormReturn<z.infer<typeof subAccountTransferSchema>>;
  selectedToken: SubAccountTransferToken | null;
}) => {
  const t = useTranslations();
  const payAmountInNative = form.watch('core.pay.amountInNative');
  const isInsufficientBalance =
    isValidNumber(payAmountInNative) &&
    BigNumber(payAmountInNative).isGreaterThan(
      selectedToken?.amountNative ?? 0,
    );

  const defaultButtonText =
    type === SubAccountTransferType.Deposit ? t('Deposit') : t('Withdraw');
  let disabled = false;
  let buttonText = defaultButtonText;

  if (isInsufficientBalance) {
    disabled = true;
    buttonText = t('Insufficient balance');
  } else if (isEmptyNumber(payAmountInNative) || payAmountInNative === '0') {
    disabled = true;
    buttonText = defaultButtonText;
  } else {
    disabled = false;
    buttonText = defaultButtonText;
  }

  return {
    disabled,
    buttonText,
  };
};
