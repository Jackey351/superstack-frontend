/* eslint-disable @typescript-eslint/no-explicit-any */
import { UseFormReturn } from 'react-hook-form';
import { borrowActionsSchema } from '../schema';
import { z } from 'zod';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useActiveWallet } from 'superstack-wallet-sdk';
import { BorrowActionsType } from './types';
import { isValidNumber } from '@/lib/isValidNumber';
import BigNumber from 'bignumber.js';
import { USD_DECIMALS } from '@/constants';
import { TokenView } from '@/services/OrderService/types';
import { MIN_BORROW_AMOUNT } from '.';
import { NEVER, Subject } from 'rxjs';
import { filter, tap, switchMap } from 'rxjs/operators';

export function useCalculator({
  form,
  type,
  currentPosition,
  selectedCollateralToken,
  isOpen,
}: {
  form: UseFormReturn<z.infer<typeof borrowActionsSchema>>;
  type: BorrowActionsType;
  currentPosition: any | undefined;
  selectedCollateralToken: TokenView | null;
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
  const selectedCollateralTokenPrice = useRef(
    selectedCollateralToken?.currentPriceInUSD ?? 0,
  );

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

  const handleBorrowCollateralAmountInUSDChange = useCallback(
    (value: string) => {
      form.setValue('core.pay.amountInUSD', value);
      form.setValue(
        'core.pay.amountInNative',
        BigNumber(value)
          .div(selectedCollateralToken?.currentPriceInUSD ?? 1)
          .dp(
            selectedCollateralToken?.hyperevmDecimals ?? 6,
            BigNumber.ROUND_DOWN,
          )
          .toString(),
      );
    },
    [form, selectedCollateralToken],
  );
  const handleBorrowCollateralAmountInNativeChange = useCallback(
    (value: string) => {
      form.setValue('core.pay.amountInNative', value);
      form.setValue(
        'core.pay.amountInUSD',
        BigNumber(value)
          .times(selectedCollateralToken?.currentPriceInUSD ?? 1)
          .dp(USD_DECIMALS, BigNumber.ROUND_DOWN)
          .toString(),
      );
    },
    [form, selectedCollateralToken],
  );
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
  const handleAdjustCollateralAmountInNativeChange = useCallback(
    (value: string) => {
      form.setValue('core.pay.amountInNative', value);
      form.setValue(
        'core.pay.amountInUSD',
        BigNumber(value)
          .times(selectedCollateralToken?.currentPriceInUSD ?? 1)
          .dp(USD_DECIMALS, BigNumber.ROUND_DOWN)
          .toString(),
      );
    },
    [form, selectedCollateralToken?.currentPriceInUSD],
  );
  const handleAdjustCollateralAmountInUSDChange = useCallback(
    (value: string) => {
      form.setValue('core.pay.amountInUSD', value);
      form.setValue(
        'core.pay.amountInNative',
        BigNumber(value)
          .div(selectedCollateralToken?.currentPriceInUSD ?? 1)
          .dp(
            selectedCollateralToken?.hyperevmDecimals ?? 6,
            BigNumber.ROUND_DOWN,
          )
          .toString(),
      );
    },
    [form, selectedCollateralToken],
  );

  useEffect(() => {
    selectedCollateralTokenPrice.current =
      selectedCollateralToken?.currentPriceInUSD ?? 0;
  }, [selectedCollateralToken]);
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
              .times(selectedCollateralTokenPrice.current)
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
      handleBorrowCollateralAmountInUSDChange,
      handleBorrowCollateralAmountInNativeChange,
      handleRepayAmountInNativeChange,
      handleAdjustCollateralAmountInNativeChange,
      handleAdjustCollateralAmountInUSDChange,
      handleBorrowBorrowAmountInNativeChange,
      borrowQuote: borrowQuote?.quote,
      repayQuote,
      isFetchingRepayQuote,
      isFetchingBorrowQuote: !!borrowQuote?.isFetching,
      borrowQuoteError: borrowQuote?.error,
      repayQuoteError,
    };
  }, [
    handleBorrowCollateralAmountInUSDChange,
    handleBorrowCollateralAmountInNativeChange,
    handleRepayAmountInNativeChange,
    handleAdjustCollateralAmountInNativeChange,
    handleAdjustCollateralAmountInUSDChange,
    handleBorrowBorrowAmountInNativeChange,
    borrowQuote,
    repayQuote,
    isFetchingRepayQuote,
    repayQuoteError,
  ]);
}
