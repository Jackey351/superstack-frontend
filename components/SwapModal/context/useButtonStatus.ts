import BigNumber from 'bignumber.js';
import { UseFormReturn } from 'react-hook-form';
import { useTranslations } from 'next-intl';
import { isEmptyNumber, isValidNumber } from '@/lib/isValidNumber';
import { swapSchema } from './schema';
import { z } from 'zod';
import { TransferableToken } from './useTokenList';
import { TokenChain } from '@/services/OrderService/types';
import { AccountValue } from './useHandlers';

export function useButtonStatus({
  form,
  selectedToken,
  sourceChain,
  targetChain,
  fromAccount,
  toAccount,
  isLoading,
}: {
  form: UseFormReturn<z.infer<typeof swapSchema>>;
  selectedToken: TransferableToken | null;
  sourceChain: TokenChain;
  targetChain: TokenChain;
  fromAccount: AccountValue | undefined;
  toAccount: AccountValue | undefined;
  isLoading: boolean;
}) {
  const t = useTranslations();

  const payAmountInNative = form.watch('core.pay.amountInNative');

  let disabled = false;
  let payInputHasError = false;
  let buttonText = t('Transfer');

  if (
    isEmptyNumber(payAmountInNative) ||
    !isValidNumber(payAmountInNative) ||
    BigNumber(payAmountInNative).isLessThanOrEqualTo(0)
  ) {
    payInputHasError = false;
    disabled = true;
  } else if (
    BigNumber(payAmountInNative).isGreaterThan(
      new BigNumber(selectedToken?.withdrawableAmountInNative ?? '0'),
    )
  ) {
    disabled = true;
    payInputHasError = true;
    buttonText = t('Insufficient balance');
  } else if (
    !selectedToken ||
    !fromAccount ||
    !toAccount ||
    !sourceChain ||
    !targetChain ||
    (fromAccount.address === toAccount.address && sourceChain === targetChain)
  ) {
    disabled = true;
  } else if (isLoading) {
    disabled = true;
    buttonText = t('Transferring');
  } else if (
    (selectedToken?.isLighterPerpsUSDC ||
      sourceChain === TokenChain.LighterPerps) &&
    BigNumber(payAmountInNative).isLessThan(1)
  ) {
    disabled = true;
    buttonText = t('Amount Too Small');
  }

  return {
    disabled,
    payInputHasError,
    buttonText,
  };
}
