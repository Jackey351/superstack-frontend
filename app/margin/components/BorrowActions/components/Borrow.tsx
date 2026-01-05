import React, { useMemo } from 'react';
import BorrowAmountInput from './BorrowAmountInput';
import { Info } from 'lucide-react';
import { useTranslations } from 'next-intl';
import numbro from 'numbro';
import { cn } from '@/lib/utils';
import { useBorrowActionsContext } from '../context';
import { Button } from '@/components/ui/button';
import { DefaultSkeleton } from '@/components/Skeleton/DefaultSkeleton';
import { isAxiosError } from 'axios';

const Borrow = () => {
  const t = useTranslations();
  const {
    buttonStatus,
    handlers,
    generalInfo,
    isLoadingGeneralInfo,
    priceInfo,
    calculator,
  } = useBorrowActionsContext();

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
    return [
      {
        label: t('Borrowed'),
        value:
          numbro(priceInfo.marginCallLtv.toNumber()).format({
            mantissa: 2,
            thousandSeparated: true,
          }) + ' USDC',
      },
      {
        label: t('Available to Borrow'),
        value:
          numbro(priceInfo.liquidationLtv.toNumber()).format({
            mantissa: 2,
            thousandSeparated: true,
          }) + ' USDC',
      },
      {
        label: t('Hourly Interest Rate'),
        value: numbro(
          generalInfo?.borrowed_info.HypercorePerpsUSDC.interest_rate_annual ??
            0,
        ).format({
          mantissa: 3,
          thousandSeparated: true,
          output: 'percent',
        }),
      },
      {
        label: t('Annualized Interest Rate'),
        value: numbro(
          generalInfo?.borrowed_info.HypercorePerpsUSDC.interest_rate_annual ??
            0,
        ).format({
          mantissa: 3,
          thousandSeparated: true,
          output: 'percent',
        }),
      },
    ];
  }, [
    generalInfo?.borrowed_info.HypercorePerpsUSDC.interest_rate_annual,
    priceInfo,
    t,
  ]);

  return (
    <div className="flex flex-col gap-4 p-4">
      <div className="flex flex-col gap-2">
        <BorrowAmountInput />
      </div>
      <div className="flex items-center gap-1">
        <Info className="size-3 flex-shrink-0 flex-grow-0 text-slate-500" />
        <span className="text-xs text-slate-500">
          {t('borrow_beta_note', {
            maxBorrowableAmount:
              generalInfo?.borrowed_info.HypercorePerpsUSDC
                .max_borrowable_amount ?? 100,
          })}
        </span>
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
      {buttonStatus.isCreditUnavailable && (
        <div className="flex items-center gap-1">
          <Info className="size-3 flex-shrink-0 flex-grow-0 text-red-500" />
          <span className="text-xs text-red-500">
            {t('credit_unavailable_note')}
          </span>
        </div>
      )}
      {isAxiosError<{ error: string }>(calculator.borrowQuoteError) &&
        calculator.borrowQuoteError.response?.data?.error && (
          <div className="flex items-center gap-1">
            <Info className="size-3 flex-shrink-0 flex-grow-0 text-red-500" />
            <span className="text-xs text-red-500">
              {calculator.borrowQuoteError.response?.data?.error}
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
          handlers.handleBorrow();
        }}
      >
        {buttonStatus.buttonText}
      </Button>
    </div>
  );
};

export default Borrow;
