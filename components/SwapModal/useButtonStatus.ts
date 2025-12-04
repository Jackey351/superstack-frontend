import BigNumber from 'bignumber.js';
import { AccountToken } from '../ActiveWallet/context/useAccountTokenList';
import { UseFormReturn } from 'react-hook-form';
import { useTranslations } from 'next-intl';
import { isEmptyNumber, isValidNumber } from '@/lib/isValidNumber';
import { TradeCalculatorFormFieldValues } from '@/services/OrderService/hooks/use-trade-calculator/schema';

export function useButtonStatus({
  form,
  selectedPayToken,
  selectedReceiveToken,
  isLoading,
}: {
  form: UseFormReturn<TradeCalculatorFormFieldValues>;
  selectedPayToken: AccountToken | null;
  selectedReceiveToken: AccountToken | null;
  isLoading: boolean;
}) {
  const t = useTranslations();

  const payAmountInNative = form.watch('core.pay.amountInNative');
  const receiveAmountInNative = form.watch('core.receive.amountInNative');

  let disabled = false;
  let payInputHasError = false;
  let receiveInputHasError = false;
  let buttonText = t('Transfer');

  if (isEmptyNumber(payAmountInNative)) {
    payInputHasError = false;
    disabled = true;
  } else if (isEmptyNumber(receiveAmountInNative)) {
    receiveInputHasError = false;
    disabled = true;
  } else if (!isValidNumber(payAmountInNative)) {
    payInputHasError = false;
    disabled = true;
  } else if (!isValidNumber(receiveAmountInNative)) {
    receiveInputHasError = false;
    disabled = true;
  } else if (
    BigNumber(payAmountInNative).isGreaterThan(
      new BigNumber(selectedPayToken?.displayAmount ?? '0'),
    )
  ) {
    disabled = true;
    payInputHasError = true;
    buttonText = t('Insufficient balance');
  } else if (selectedPayToken?.id === selectedReceiveToken?.id) {
    disabled = true;
    payInputHasError = true;
    receiveInputHasError = true;
  } else if (isLoading) {
    disabled = true;
    buttonText = t('Transferring');
  }

  return {
    disabled,
    payInputHasError,
    receiveInputHasError,
    buttonText,
  };
}
