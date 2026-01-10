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
import { useCrossMargin } from '@/context/crossMargin';
import { useQueryAccountByIds } from '@/app/margin/hooks/useQueryAccountByIds';
import { useActiveWallet } from '@/context/wallet';

const Borrow = () => {
  const t = useTranslations();
  const { wallet } = useActiveWallet();
  const {
    buttonStatus,
    handlers,
    generalInfo,
    isLoadingGeneralInfo,
    calculator,
  } = useBorrowActionsContext();
  const { borrowQuote, isFetchingBorrowQuote } = useCrossMargin();
  const { data: accountData, isLoading: isLoadingAccount } =
    useQueryAccountByIds({
      accountIds: wallet?.ethereumAddress ? [wallet.ethereumAddress] : [],
      enabled: !!wallet?.ethereumAddress,
    });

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
          numbro(accountData?.accounts?.[0]?.borrowed_usdc ?? 0).format({
            mantissa: 2,
            thousandSeparated: true,
          }) + ' USDC',
        isLoading: isLoadingAccount,
      },
      {
        label: t('Available to Borrow'),
        value:
          numbro(borrowQuote?.max_borrowable_amount ?? '0').format({
            mantissa: 2,
            thousandSeparated: true,
          }) + ' USDC',
        isLoading: isFetchingBorrowQuote,
      },
      {
        label: t('Hourly Interest Rate'),
        value: numbro(generalInfo?.interest_rate_hourly ?? 0).format({
          mantissa: 3,
          thousandSeparated: true,
          output: 'percent',
        }),
        isLoading: isLoadingGeneralInfo,
      },
      {
        label: t('Annualized Interest Rate'),
        value: numbro(generalInfo?.interest_rate_annual ?? 0).format({
          mantissa: 3,
          thousandSeparated: true,
          output: 'percent',
        }),
        isLoading: isLoadingGeneralInfo,
      },
    ];
  }, [
    accountData?.accounts,
    borrowQuote?.max_borrowable_amount,
    generalInfo?.interest_rate_annual,
    generalInfo?.interest_rate_hourly,
    isFetchingBorrowQuote,
    isLoadingAccount,
    isLoadingGeneralInfo,
    t,
  ]);

  return (
    <div className="flex flex-col gap-4 p-4">
      <div className="flex flex-col gap-2">
        <BorrowAmountInput />
      </div>
      {/* <div className="flex items-center gap-1">
        <Info className="size-3 flex-shrink-0 flex-grow-0 text-slate-500" />
        <span className="text-xs text-slate-500">
          {t('borrow_beta_note', {
            maxBorrowableAmount:
              generalInfo?.borrowed_info.HypercorePerpsUSDC
                .max_borrowable_amount ?? 100,
          })}
        </span>
      </div> */}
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
      {isAxiosError<{ error?: string; message?: string }>(
        calculator.borrowQuoteError,
      ) &&
        calculator.borrowQuoteError.response?.data?.error && (
          <div className="flex items-center gap-1">
            <Info className="size-3 flex-shrink-0 flex-grow-0 text-red-500" />
            <span className="text-xs text-red-500">
              {calculator.borrowQuoteError.response?.data?.message ||
                calculator.borrowQuoteError.response?.data?.error}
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
