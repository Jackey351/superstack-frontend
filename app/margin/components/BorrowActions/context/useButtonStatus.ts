import { UseFormReturn } from 'react-hook-form';
import { BorrowActionsType } from './types';
import { z } from 'zod';
import { borrowActionsSchema } from '../schema';
import { isEmptyNumber, isValidNumber } from '@/lib/isValidNumber';
import BigNumber from 'bignumber.js';
import { useMemo } from 'react';
import { useTranslations } from 'next-intl';
import { MIN_BORROW_AMOUNT } from '.';
import { useCrossMargin } from '@/context/crossMargin';

export const useButtonStatus = ({
  form,
  type,
}: {
  form: UseFormReturn<z.infer<typeof borrowActionsSchema>>;
  type: BorrowActionsType;
}) => {
  const { borrowQuote } = useCrossMargin();
  const t = useTranslations();
  const payAmountInUSD = form.watch('core.pay.amountInUSD');
  const receiveAmountInNative = form.watch('core.receive.amountInNative');

  return useMemo(() => {
    let disabled = false;
    let buttonText = '';
    let payInputHasError = false;
    let receiveInputHasError = false;
    switch (type) {
      case BorrowActionsType.Borrow: {
        buttonText = t('Borrow');
        if (BigNumber(payAmountInUSD).isLessThan(MIN_BORROW_AMOUNT)) {
          disabled = true;
          buttonText = t('minimum_borrow_amount', {
            minBorrowAmount: MIN_BORROW_AMOUNT,
          });
          payInputHasError = true;
        } else if (!borrowQuote) {
          disabled = true;
        } else if (
          isEmptyNumber(receiveAmountInNative) ||
          !isValidNumber(receiveAmountInNative)
        ) {
          disabled = true;
        } else if (BigNumber(receiveAmountInNative).isLessThanOrEqualTo(0)) {
          disabled = true;
        } else if (
          BigNumber(receiveAmountInNative).isGreaterThan(
            borrowQuote.max_borrowed_amount,
          )
        ) {
          disabled = true;
          receiveInputHasError = true;
          buttonText = t('Exceeds Max Borrowable Amount');
        }
        break;
      }
      case BorrowActionsType.Repay: {
        buttonText = t('Repay');
        // if (!repayQuote) {
        //   disabled = true;
        // } else if (
        //   BigNumber(
        //     currentPosition?.borrowed_amount ?? '0',
        //   ).isLessThanOrEqualTo(0)
        // ) {
        //   disabled = true;
        // } else if (false) {
        //   disabled = true;
        //   buttonText = t('Amount Exceeds Loan');
        //   payInputHasError = true;
        // }
        break;
      }
      default: {
        break;
      }
    }
    return {
      disabled,
      buttonText,
      payInputHasError,
      receiveInputHasError,
    };
  }, [type, t, payAmountInUSD, borrowQuote, receiveAmountInNative]);
};
