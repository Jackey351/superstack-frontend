import { UseFormReturn } from 'react-hook-form';
import { borrowActionsSchema } from '../schema';
import { z } from 'zod';
import { useCallback, useEffect, useMemo, useRef } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useActiveWallet } from '@/context/wallet';
import { BorrowActionsType } from './types';
import { isValidNumber } from '@/lib/isValidNumber';
import BigNumber from 'bignumber.js';
import { USD_DECIMALS } from '@/constants';
import { questBorrowQuote, questRepayQuote } from '@/api/crossMargin';

export function useCalculator({
  form,
  type,
  isOpen,
}: {
  form: UseFormReturn<z.infer<typeof borrowActionsSchema>>;
  type: BorrowActionsType;
  isOpen: boolean;
}) {
  const { wallet } = useActiveWallet();
  const isBorrowAmountTouched = useRef(false);
  const borrowAmount = form.watch('core.receive.amountInNative');

  const {
    data: borrowQuote,
    isFetching: isFetchingBorrowQuote,
    error: borrowQuoteError,
  } = useQuery({
    queryKey: [
      'cross-margin-quest-borrow-quote',
      {
        address: wallet?.ethereumAddress ?? '',
      },
    ],
    queryFn: ({ queryKey: [, params] }) => {
      return questBorrowQuote(params);
    },
    enabled:
      !!wallet?.ethereumAddress && type === BorrowActionsType.Borrow && isOpen,
    refetchInterval: (query) => {
      const expiresAt = query.state.data?.expires_at;
      if (!expiresAt) return 30000;
      const diff = Math.min(Math.max(expiresAt - Date.now() - 5000, 0), 30000);
      return diff;
    },
  });
  const {
    data: repayQuote,
    isFetching: isFetchingRepayQuote,
    error: repayQuoteError,
  } = useQuery({
    queryKey: [
      'cross-margin-quest-repay-quote',
      {
        address: wallet?.ethereumAddress ?? '',
      },
    ],
    queryFn: ({ queryKey: [, params] }) => {
      return questRepayQuote(params);
    },
    enabled:
      !!wallet?.ethereumAddress && type === BorrowActionsType.Repay && isOpen,
    refetchInterval: (query) => {
      const expiresAt = query.state.data?.expires_at;
      if (!expiresAt) return 30000;
      const diff = Math.min(Math.max(expiresAt - Date.now() - 5000, 0), 30000);
      return diff;
    },
  });

  const handleBorrowBorrowAmountInNativeChange = useCallback(
    (value: string) => {
      form.setValue('core.receive.amountInNative', value);
      isBorrowAmountTouched.current = true;
    },
    [form],
  );
  const handleRepayAmountInNativeChange = useCallback(
    (value: string) => {
      form.setValue('core.pay.amountInNative', value);
    },
    [form],
  );

  useEffect(() => {
    if (isValidNumber(borrowAmount)) {
      isBorrowAmountTouched.current = true;
    } else {
      form.setValue('core.receive.amountInNative', '');
    }
  }, [borrowAmount, form]);
  useEffect(() => {
    if (
      borrowQuote?.max_borrowed_amount &&
      !borrowQuoteError &&
      !isBorrowAmountTouched.current
    ) {
      form.setValue(
        'core.receive.amountInNative',
        BigNumber(borrowQuote?.max_borrowed_amount ?? '0')
          .dp(USD_DECIMALS, BigNumber.ROUND_DOWN)
          .toString(),
      );
    }
  }, [borrowQuote?.max_borrowed_amount, borrowQuoteError, form]);

  return useMemo(() => {
    return {
      handleRepayAmountInNativeChange,
      handleBorrowBorrowAmountInNativeChange,
      borrowQuote,
      repayQuote,
      isFetchingRepayQuote,
      isFetchingBorrowQuote,
      borrowQuoteError,
      repayQuoteError,
    };
  }, [
    borrowQuote,
    borrowQuoteError,
    handleBorrowBorrowAmountInNativeChange,
    handleRepayAmountInNativeChange,
    isFetchingBorrowQuote,
    isFetchingRepayQuote,
    repayQuote,
    repayQuoteError,
  ]);
}
