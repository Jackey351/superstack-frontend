import { UseFormReturn } from 'react-hook-form';
import { BorrowActionsType } from './types';
import { z } from 'zod';
import { borrowActionsSchema } from '../schema';
import { isEmptyNumber, isValidNumber } from '@/lib/isValidNumber';
import BigNumber from 'bignumber.js';
import { useMemo } from 'react';
import { TokenView } from '@/services/OrderService/types';
import { useTranslations } from 'next-intl';
import {
  CrossMarginGeneralInfoResponse,
  CrossMarginRepayQuoteResponse,
  CrossMarginBorrowQuoteResponse,
  UserOpenPositionsResponse,
} from 'superstack-wallet-sdk';
import { usePriceInfo } from './usePriceInfo';
import { MIN_BORROW_AMOUNT } from '.';

export const useButtonStatus = ({
  form,
  type,
  selectedCollateralToken,
  currentPosition,
  priceInfo,
  generalInfo,
  borrowQuote,
  repayQuote,
}: {
  form: UseFormReturn<z.infer<typeof borrowActionsSchema>>;
  type: BorrowActionsType;
  selectedCollateralToken: TokenView | null;
  currentPosition: UserOpenPositionsResponse['positions'][number] | undefined;
  priceInfo: ReturnType<typeof usePriceInfo>;
  generalInfo: CrossMarginGeneralInfoResponse | undefined;
  borrowQuote: CrossMarginBorrowQuoteResponse | undefined;
  repayQuote: CrossMarginRepayQuoteResponse | undefined;
}) => {
  const t = useTranslations();
  const payAmountInNative = form.watch('core.pay.amountInNative');
  const payAmountInUSD = form.watch('core.pay.amountInUSD');
  const receiveAmountInNative = form.watch('core.receive.amountInNative');
  const adjustDirection = form.watch('adjustDirection');

  return useMemo(() => {
    let disabled = false;
    let buttonText = '';
    let payInputHasError = false;
    let receiveInputHasError = false;
    let isCreditUnavailable = false;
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
          isEmptyNumber(payAmountInNative) ||
          !isValidNumber(payAmountInNative) ||
          isEmptyNumber(receiveAmountInNative) ||
          !isValidNumber(receiveAmountInNative)
        ) {
          disabled = true;
        } else if (
          BigNumber(payAmountInNative).isLessThanOrEqualTo(0) ||
          BigNumber(receiveAmountInNative).isLessThanOrEqualTo(0)
        ) {
          disabled = true;
        } else if (
          BigNumber(payAmountInNative).isGreaterThan(
            selectedCollateralToken?.withdrawableBalanceInNative ?? 0,
          )
        ) {
          disabled = true;
          buttonText = t('Insufficient Balance');
          payInputHasError = true;
        } else if (
          typeof generalInfo?.borrowed_info.HypercorePerpsUSDC
            .max_borrowable_amount === 'number' &&
          BigNumber(receiveAmountInNative).isGreaterThan(
            generalInfo?.borrowed_info.HypercorePerpsUSDC.max_borrowable_amount,
          )
        ) {
          disabled = true;
          receiveInputHasError = true;
        } else if (priceInfo.isCurrentLtvTooLarge) {
          disabled = true;
          buttonText = t('current_ltv_too_large');
          payInputHasError = true;
        } else if (
          typeof generalInfo?.borrowed_info.HypercorePerpsUSDC
            .available_amount === 'number' &&
          BigNumber(receiveAmountInNative).isGreaterThan(
            generalInfo?.borrowed_info.HypercorePerpsUSDC.available_amount,
          )
        ) {
          disabled = true;
          buttonText = t('Credit Unavailable');
          isCreditUnavailable = true;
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
        if (!repayQuote) {
          disabled = true;
        } else if (
          BigNumber(
            currentPosition?.borrowed_amount ?? '0',
          ).isLessThanOrEqualTo(0)
        ) {
          disabled = true;
        } else if (false) {
          disabled = true;
          buttonText = t('Amount Exceeds Loan');
          payInputHasError = true;
        }
        break;
      }
      case BorrowActionsType.Adjust: {
        buttonText = t('Add Margin');
        if (adjustDirection === 'add') {
          if (
            isEmptyNumber(payAmountInNative) ||
            !isValidNumber(payAmountInNative) ||
            BigNumber(payAmountInNative).isLessThanOrEqualTo(0)
          ) {
            disabled = true;
          } else if (
            BigNumber(payAmountInNative).isGreaterThan(
              selectedCollateralToken?.withdrawableBalanceInNative ?? 0,
            )
          ) {
            disabled = true;
            buttonText = t('Insufficient Balance');
            payInputHasError = true;
          }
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
      isCreditUnavailable,
    };
  }, [
    type,
    t,
    payAmountInUSD,
    borrowQuote,
    payAmountInNative,
    receiveAmountInNative,
    selectedCollateralToken?.withdrawableBalanceInNative,
    generalInfo?.borrowed_info.HypercorePerpsUSDC.max_borrowable_amount,
    generalInfo?.borrowed_info.HypercorePerpsUSDC.available_amount,
    priceInfo.isCurrentLtvTooLarge,
    repayQuote,
    currentPosition?.borrowed_amount,
    adjustDirection,
  ]);
};
