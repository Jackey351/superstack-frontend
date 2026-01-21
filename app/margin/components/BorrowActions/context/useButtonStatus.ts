import { UseFormReturn } from 'react-hook-form';
import { BorrowActionsType } from './types';
import { z } from 'zod';
import { borrowActionsSchema } from '../schema';
import { isEmptyNumber, isValidNumber } from '@/lib/isValidNumber';
import BigNumber from 'bignumber.js';
import { useMemo } from 'react';
import { useTranslations } from 'next-intl';
import { useCrossMargin } from '@/context/crossMargin';
import { QuestRepayQuoteResponse } from '@/api/crossMargin';
import { AccountToken } from '@/components/ActiveWallet/context/tokenPresets';

export const useButtonStatus = ({
  form,
  type,
  repayQuote,
  collateralsTokens,
}: {
  form: UseFormReturn<z.infer<typeof borrowActionsSchema>>;
  type: BorrowActionsType;
  repayQuote: QuestRepayQuoteResponse | undefined;
  collateralsTokens: AccountToken[];
}) => {
  const { borrowQuote } = useCrossMargin();
  const t = useTranslations();
  const receiveAmountInNative = form.watch('core.receive.amountInNative');
  const repayAmount = form.watch('core.pay.amountInNative');

  return useMemo(() => {
    let disabled = false;
    let buttonText = '';
    let payInputHasError = false;
    let receiveInputHasError = false;
    switch (type) {
      case BorrowActionsType.Borrow: {
        buttonText = t('Borrow');
        if (
          BigNumber(receiveAmountInNative).isLessThan(
            borrowQuote?.min_borrowable_amount ?? '0',
          )
        ) {
          disabled = true;
          buttonText = t('minimum_borrow_amount', {
            minBorrowAmount: borrowQuote?.min_borrowable_amount ?? '0',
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
            borrowQuote.max_borrowable_amount,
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
        if (
          !repayQuote ||
          !isValidNumber(repayAmount) ||
          isEmptyNumber(repayAmount) ||
          BigNumber(repayAmount).isLessThanOrEqualTo(0) ||
          BigNumber(repayQuote.redeem_amount ?? 0).isLessThanOrEqualTo(0)
        ) {
          disabled = true;
        } else if (
          BigNumber(repayAmount).isGreaterThan(
            BigNumber(
              collateralsTokens.reduce(
                (acc, token) => acc + Number(token.amountUSD),
                0,
              ),
            ),
          )
        ) {
          disabled = true;
          buttonText = t('Insufficient funds');
          payInputHasError = true;
        }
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
  }, [
    type,
    t,
    borrowQuote,
    receiveAmountInNative,
    repayQuote,
    repayAmount,
    collateralsTokens,
  ]);
};
