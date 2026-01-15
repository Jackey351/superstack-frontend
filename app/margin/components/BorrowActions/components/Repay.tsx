import React, { useMemo } from 'react';
import RepayAmountInput from './RepayAmountInput';
import { Info } from 'lucide-react';
import { useTranslations } from 'next-intl';
import numbro from 'numbro';
import { cn } from '@/lib/utils';
import { useBorrowActionsContext } from '../context';
import { Button } from '@/components/ui/button';
import { DefaultSkeleton } from '@/components/Skeleton/DefaultSkeleton';
import { isAxiosError } from 'axios';
import BigNumber from 'bignumber.js';
import RepayBalance from './RepayBalance';
import { Separator } from '@/components/ui/separator';

const Repay = () => {
  const t = useTranslations();
  const { buttonStatus, handlers, isLoadingGeneralInfo, calculator, form } =
    useBorrowActionsContext();
  const repayAmount = form.watch('core.pay.amountInNative');

  const rows = useMemo<
    Array<{
      label: string;
      value: number | string;
      valueClassName?: string;
      valuePrefix?: string;
      valueSuffix?: string;
      errorMessage?: string;
      isLoading?: boolean;
    }>
  >(() => {
    const totalDebt = BigNumber(calculator.repayQuote?.redeem_amount ?? 0);
    const remainingDebt = BigNumber.max(totalDebt.minus(repayAmount || 0), 0);
    return [
      {
        label: t('Total Debt'),
        value:
          numbro(totalDebt.toNumber()).format({
            thousandSeparated: true,
          }) + ' USDC',
      },
      {
        label: t('Remaining Debt'),
        value:
          numbro(remainingDebt.toNumber()).format({
            thousandSeparated: true,
          }) + ' USDC',
      },
    ];
  }, [calculator.repayQuote?.redeem_amount, repayAmount, t]);

  return (
    <div className="flex flex-col gap-4 p-4">
      <div className="flex flex-col gap-2">
        <RepayAmountInput />
      </div>
      <div className="flex flex-col gap-3">
        {rows.map((row) => (
          <div key={row.label} className="flex flex-col gap-2">
            <div className="flex justify-between">
              <span className="text-sm text-slate-500">{row.label}</span>
              {isLoadingGeneralInfo || row.isLoading ? (
                <DefaultSkeleton className="w-10" />
              ) : (
                <span className={cn(row.valueClassName, 'text-sm')}>
                  {row.valuePrefix}
                  {row.value}
                  {row.valueSuffix}
                </span>
              )}
            </div>
            {row.errorMessage && (
              <div className="flex items-center gap-1">
                <Info className="size-3 flex-shrink-0 flex-grow-0 text-red-500" />
                <span className="text-xs text-red-500">{row.errorMessage}</span>
              </div>
            )}
          </div>
        ))}
      </div>
      <Separator />
      <RepayBalance />
      {isAxiosError<{ error: string; message?: string }>(
        calculator.repayQuoteError,
      ) &&
        (calculator.repayQuoteError.response?.data?.error ||
          calculator.repayQuoteError.response?.data?.message) && (
          <div className="flex items-center gap-1">
            <Info className="size-3 flex-shrink-0 flex-grow-0 text-red-500" />
            <span className="text-xs text-red-500">
              {calculator.repayQuoteError.response?.data?.message ||
                calculator.repayQuoteError.response?.data?.error}
            </span>
          </div>
        )}
      <Button
        variant="default"
        disabled={buttonStatus.disabled || handlers.isLoading}
        className="w-full rounded-full"
        size="lg"
        onClick={(e) => {
          e.stopPropagation();
          e.preventDefault();
          handlers.handleRepay();
        }}
      >
        {buttonStatus.buttonText}
      </Button>
    </div>
  );
};

export default Repay;
