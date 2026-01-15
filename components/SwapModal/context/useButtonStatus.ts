import BigNumber from 'bignumber.js';
import { UseFormReturn } from 'react-hook-form';
import { useTranslations } from 'next-intl';
import { isEmptyNumber, isValidNumber } from '@/lib/isValidNumber';
import { swapSchema } from './schema';
import { z } from 'zod';
import { TransferableToken } from './useTokenList';
import { TokenChain } from '@/services/OrderService/types';
import { useQuery } from '@tanstack/react-query';
import { fetchHyperliquidWithdrawAllowance } from '@/api/crossMargin';
import { AccountMode } from 'superstack-wallet-sdk';
import { useCrossMargin } from '@/context/crossMargin';
import { useActiveWallet } from '@/context/wallet';

export function useButtonStatus({
  form,
  selectedToken,
  sourceChain,
  selectedFromAccountAddress,
  selectedToAccountAddress,
  targetChain,
  isLoading,
}: {
  form: UseFormReturn<z.infer<typeof swapSchema>>;
  selectedToken: TransferableToken | null;
  sourceChain: TokenChain;
  selectedFromAccountAddress: string | undefined;
  selectedToAccountAddress: string | undefined;
  targetChain: TokenChain;
  isLoading: boolean;
}) {
  const t = useTranslations();
  const { accountMode } = useCrossMargin();
  const { wallet } = useActiveWallet();

  const payAmountInNative = form.watch('core.pay.amountInNative');

  let disabled = false;
  let payInputHasError = false;
  let buttonText = t('Transfer');

  const { data: hyperliquidWithdrawAllowance } = useQuery({
    queryKey: [
      'cross-margin-hyperliquid-withdraw-allowance',
      {
        userId: wallet?.userId ?? '',
        address: wallet?.ethereumAddress ?? '',
        asset:
          selectedToken?.universeName?.replace('@', '') ??
          (selectedToken?.symbol === 'USDC' ? '0' : ''),
        is_spot:
          selectedToken?.symbol === 'USDC'
            ? selectedToken.id === 'hyper-perps-usdc'
              ? false
              : true
            : true,
      },
    ],
    queryFn: ({ queryKey: [, params] }) =>
      fetchHyperliquidWithdrawAllowance(params),
    enabled:
      accountMode === AccountMode.Unified &&
      !!wallet?.userId &&
      !!wallet?.ethereumAddress &&
      !!(
        selectedToken?.universeName?.replace('@', '') ??
        (selectedToken?.symbol === 'USDC' ? '0' : '')
      ),
  });

  if (isEmptyNumber(payAmountInNative)) {
    payInputHasError = false;
    disabled = true;
  } else if (!isValidNumber(payAmountInNative)) {
    payInputHasError = false;
    disabled = true;
  } else if (
    BigNumber(payAmountInNative).isGreaterThan(
      new BigNumber(selectedToken?.amountInNative ?? '0'),
    )
  ) {
    disabled = true;
    payInputHasError = true;
    buttonText = t('Insufficient balance');
  } else if (
    !selectedToken ||
    !selectedFromAccountAddress ||
    !selectedToAccountAddress ||
    !sourceChain ||
    !targetChain ||
    (selectedFromAccountAddress === selectedToAccountAddress &&
      sourceChain === targetChain)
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
  } else if (
    hyperliquidWithdrawAllowance?.allowance &&
    BigNumber(payAmountInNative).isGreaterThan(
      hyperliquidWithdrawAllowance?.allowance,
    )
  ) {
    disabled = true;
    buttonText = t('Exceed Maximum Limit');
  }

  return {
    disabled,
    payInputHasError,
    buttonText,
  };
}
