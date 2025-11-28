import { useMemo } from 'react';
import BigNumber from 'bignumber.js';
import { isEmptyNumber } from '@/lib/isValidNumber';
import { isValidNumber } from '@/lib/isValidNumber';
import { IOrderServiceContext } from '@/services/OrderService/types';
import { useTranslations } from 'next-intl';

export interface UseTradeButtonParams {
  form: IOrderServiceContext['form'];
  defaultButtonText: string;
  loadingText?: string;
  loading: boolean;
  payBalanceAmount: string;
  isSell: boolean;
  leverage: number;
  isDeposit?: boolean;
}
export function useTradeButton({
  form,
  defaultButtonText,
  loadingText,
  loading,
  payBalanceAmount,
  isSell,
  leverage,
  isDeposit,
}: UseTradeButtonParams) {
  const payAmountInNative = form.watch('core.pay.amountInNative');
  const receiveAmountInNative = form.watch('core.receive.amountInNative');
  const finalPayAmountInNative = BigNumber(payAmountInNative).div(leverage);
  const t = useTranslations();

  const status = useMemo(() => {
    let disabled = false;
    let buttonText = defaultButtonText;
    let payErrorMessage = '';
    let receiveErrorMessage = '';

    if (loading) {
      disabled = true;
      buttonText = loadingText || defaultButtonText;
      payErrorMessage = '';
      receiveErrorMessage = '';
    } else if (isEmptyNumber(payAmountInNative)) {
      disabled = true;
      payErrorMessage = '';
      buttonText = defaultButtonText;
    } else if (isEmptyNumber(receiveAmountInNative)) {
      disabled = true;
      receiveErrorMessage = '';
      buttonText = defaultButtonText;
    } else if (!isValidNumber(payAmountInNative)) {
      disabled = true;
      payErrorMessage = t('Invalid Amount');
      buttonText = defaultButtonText;
    } else if (!isValidNumber(receiveAmountInNative)) {
      disabled = true;
      receiveErrorMessage = t('Invalid Amount');
      buttonText = defaultButtonText;
    } else if (
      finalPayAmountInNative.isGreaterThan(new BigNumber(payBalanceAmount))
    ) {
      disabled = true;
      payErrorMessage = isSell ? t('No Position') : t('Insufficient balance');
      buttonText = isSell ? t('No Position') : t('Insufficient balance');
    } else if (finalPayAmountInNative.isZero()) {
      disabled = true;
      payErrorMessage = t('Amount Too Small');
      buttonText = t('Amount Too Small');
    } else if (!isDeposit && BigNumber(receiveAmountInNative).isZero()) {
      disabled = true;
      receiveErrorMessage = t('Amount Too Small');
      buttonText = t('Amount Too Small');
    }

    return {
      disabled,
      buttonText,
      payErrorMessage,
      receiveErrorMessage,
      errorMessage: payErrorMessage || receiveErrorMessage,
    };
  }, [
    defaultButtonText,
    finalPayAmountInNative,
    isDeposit,
    isSell,
    loading,
    loadingText,
    payAmountInNative,
    payBalanceAmount,
    receiveAmountInNative,
    t,
  ]);

  return status;
}
