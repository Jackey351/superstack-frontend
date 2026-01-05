/* eslint-disable @typescript-eslint/no-explicit-any */
import { UseFormReturn } from 'react-hook-form';
import { borrowActionsSchema } from '../schema';
import { z } from 'zod';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useActiveWallet } from '@/context/wallet';
import { BorrowActionsType } from './types';
import { isValidNumber } from '@/lib/isValidNumber';
import BigNumber from 'bignumber.js';
import { USD_DECIMALS } from '@/constants';
import { MIN_BORROW_AMOUNT } from '.';
import { NEVER, Subject } from 'rxjs';
import { filter, tap, switchMap } from 'rxjs/operators';

export function useCalculator({
  form,
  type,
  currentPosition,
  isOpen,
}: {
  form: UseFormReturn<z.infer<typeof borrowActionsSchema>>;
  type: BorrowActionsType;
  currentPosition: any | undefined;
  isOpen: boolean;
}) {
  const { wallet } = useActiveWallet();
  const [borrowQuote, setBorrowQuote] = useState<{
    quote: any | undefined;
    error: Error | undefined;
    isFetching: boolean;
  }>({
    quote: undefined,
    error: undefined,
    isFetching: false,
  });
  const borrowQuoteRefreshTimer = useRef<NodeJS.Timeout | null>(null);
  const collateralAmountSubject = useRef(new Subject<string>());

  const collateralAmount = form.watch('core.pay.amountInNative');
  const isBorrowAmountTouched = useRef(false);

  const {
    data: repayQuote,
    isFetching: isFetchingRepayQuote,
    error: repayQuoteError,
  } = useQuery({
    queryKey: [
      'cross-margin-fetch-repay-qoute',
      {
        position_id: currentPosition?.position_id ?? '',
      },
    ],
    // queryFn: ({ queryKey: [, params] }) => {
    //   return wallet?.getCrossMarginRepayQuote(params);
    // },
    queryFn: () => undefined,
    enabled:
      false &&
      !!wallet &&
      !!currentPosition?.position_id &&
      type === BorrowActionsType.Repay &&
      isOpen,
    // refetchInterval: (query) => {
    //   const expiresAt = query.state.data?.expires_at;
    //   if (!expiresAt) return 30000;
    //   const now = Date.now();
    //   const diff = Math.max(expiresAt - now - 5000, 30000);
    //   return diff;
    // },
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
    if (!isValidNumber(collateralAmount)) {
      isBorrowAmountTouched.current = false;
      form.setValue('core.receive.amountInNative', '');
    } else if (BigNumber(collateralAmount).isLessThanOrEqualTo(0)) {
      isBorrowAmountTouched.current = false;
      form.setValue('core.receive.amountInNative', '0');
    }
  }, [collateralAmount, form]);
  useEffect(() => {
    if (
      borrowQuote?.quote &&
      !borrowQuote?.error &&
      !isBorrowAmountTouched.current
    ) {
      form.setValue(
        'core.receive.amountInNative',
        BigNumber(borrowQuote?.quote?.max_borrowed_amount ?? '0')
          .dp(USD_DECIMALS, BigNumber.ROUND_DOWN)
          .toString(),
      );
    }
  }, [borrowQuote?.quote, borrowQuote?.error, form]);
  useEffect(() => {
    if (isValidNumber(collateralAmount)) {
      collateralAmountSubject.current.next(collateralAmount);
    } else {
      if (borrowQuoteRefreshTimer.current) {
        clearTimeout(borrowQuoteRefreshTimer.current);
      }
      borrowQuoteRefreshTimer.current = null;
    }
  }, [collateralAmount]);
  useEffect(() => {
    const subscription = collateralAmountSubject.current
      .pipe(
        filter((value) => {
          return (
            isValidNumber(value) &&
            BigNumber(value)
              .times(1)
              .isGreaterThanOrEqualTo(MIN_BORROW_AMOUNT) &&
            type === BorrowActionsType.Borrow &&
            isOpen
          );
        }),
        tap(() => {
          setBorrowQuote({
            quote: undefined,
            error: undefined,
            isFetching: true,
          });
        }),
        switchMap(() => {
          if (!wallet) {
            return NEVER;
          }
          return NEVER;
          // return from(
          //   wallet?.getCrossMarginBorrowQuote({
          //     collateral_assets: { [CollateralAsset.HypercoreSpotBTC]: value },
          //   }),
          // );
        }),
      )
      .subscribe({
        next: (result) => {
          if (borrowQuoteRefreshTimer.current) {
            clearTimeout(borrowQuoteRefreshTimer.current);
          }
          // borrowQuoteRefreshTimer.current = setTimeout(
          //   () => {
          //     collateralAmountSubject.current.next(
          //       result.collateral_asset_infos[CollateralAsset.HypercoreSpotBTC]
          //         .amount,
          //     );
          //   },
          //   Math.min(Math.max(result.expires_at - Date.now() - 5000, 0), 30000),
          // );
          setBorrowQuote({
            quote: result,
            error: undefined,
            isFetching: false,
          });
        },
        error: (error) => {
          setBorrowQuote({
            quote: undefined,
            error,
            isFetching: false,
          });
        },
      });
    return () => subscription.unsubscribe();
  }, [isOpen, type, wallet]);

  return useMemo(() => {
    return {
      handleRepayAmountInNativeChange,
      handleBorrowBorrowAmountInNativeChange,
      borrowQuote: borrowQuote?.quote,
      repayQuote,
      isFetchingRepayQuote,
      isFetchingBorrowQuote: !!borrowQuote?.isFetching,
      borrowQuoteError: borrowQuote?.error,
      repayQuoteError,
    };
  }, [
    handleRepayAmountInNativeChange,
    handleBorrowBorrowAmountInNativeChange,
    borrowQuote,
    repayQuote,
    isFetchingRepayQuote,
    repayQuoteError,
  ]);
}
