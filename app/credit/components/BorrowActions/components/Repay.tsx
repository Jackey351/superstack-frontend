import React, { useEffect, useMemo } from 'react';
import { Info } from 'lucide-react';
import { useTranslations } from 'next-intl';
import numbro from 'numbro';
import { cn } from '@/lib/utils';
import { useBorrowActionsContext } from '../context';
import { Button } from '@/components/ui/button';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
} from '@/components/ui/select';
import { useAtomValue } from 'jotai';
import { tokenListAtom } from '@/components/ActiveWallet/atoms';
import BigNumber from 'bignumber.js';
import { CollateralAsset } from 'superstack-wallet-sdk';
import { DefaultSkeleton } from '@/components/Skeleton/DefaultSkeleton';
import { isAxiosError } from 'axios';

const Repay = () => {
  const t = useTranslations();
  const {
    buttonStatus,
    handlers,
    calculator,
    currentPosition,
    repaySelectedToken,
    setRepaySelectedTokenId,
    selectedCollateralToken,
  } = useBorrowActionsContext();
  const tokenList = useAtomValue(tokenListAtom);

  const availableTokens = useMemo(() => {
    return tokenList
      .filter((token) => token.isHyperPerpsUSDC || token.isHyperSpotUSDC)
      .toSorted((a, b) => {
        return a.name.localeCompare(b.name);
      });
  }, [tokenList]);
  const rows = useMemo<
    Array<{
      label: string;
      value: number | string;
      valueClassName?: string;
      valuePrefix?: string;
      valueSuffix?: string;
      errorMessage?: string;
    }>
  >(() => {
    return [
      {
        label: t('Total Debt'),
        value: numbro(
          BigNumber(calculator.repayQuote?.repay_amount ?? '0').toString(),
        ).format({
          mantissa: 2,
          thousandSeparated: true,
        }),
        valueSuffix: ' USDC',
        valueClassName: 'text-slate-50',
      },
      {
        label: t('Returned Collateral Amount'),
        value: numbro(
          BigNumber(
            currentPosition?.collateral_assets?.[
              CollateralAsset.HypercoreSpotBTC
            ]?.amount ?? '0',
          ).toString(),
        ).format({
          mantissa: selectedCollateralToken?.hyperevmDecimals ?? 10,
          thousandSeparated: true,
        }),
        valueClassName: 'text-slate-50',
        valueSuffix: ' BTC',
      },
    ];
  }, [
    calculator.repayQuote?.repay_amount,
    currentPosition?.collateral_assets,
    t,
    selectedCollateralToken?.hyperevmDecimals,
  ]);

  useEffect(() => {
    if (availableTokens.length > 0 && !repaySelectedToken) {
      setRepaySelectedTokenId(availableTokens[0].id);
    }
  }, [availableTokens, repaySelectedToken, setRepaySelectedTokenId]);

  return (
    <div className="flex flex-col gap-4 p-4">
      <div className="flex justify-between">
        <span className="text-sm text-slate-500">{t('Available Balance')}</span>
        <Select
          onValueChange={(value) => {
            if (value) {
              setRepaySelectedTokenId(
                availableTokens.find((token) => token.name === value)?.id ??
                  null,
              );
            }
          }}
          value={repaySelectedToken?.name}
        >
          <SelectTrigger className="h-auto! border-none bg-transparent! p-0! focus-visible:ring-0 focus-visible:outline-none">
            <span className="text-sm">
              {repaySelectedToken?.withdrawable} {repaySelectedToken?.name}
            </span>
          </SelectTrigger>
          <SelectContent align="end">
            {availableTokens.map((token) => (
              <SelectItem key={token.name} value={token.name!}>
                {token.withdrawable} {token.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
      <div className="flex flex-col gap-4">
        {rows.map((row) => (
          <div key={row.label} className="flex flex-col gap-2">
            <div className="flex justify-between">
              <span className="text-sm text-slate-500">{row.label}</span>

              {calculator.isFetchingRepayQuote ? (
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
              <div className="flex items-center gap-2">
                <Info className="size-3 text-red-500" />
                <span className="text-sm text-red-500">{row.errorMessage}</span>
              </div>
            )}
          </div>
        ))}
      </div>
      {isAxiosError<{ error: string }>(calculator.repayQuoteError) &&
        calculator.repayQuoteError.response?.data?.error && (
          <div className="flex items-center gap-1">
            <Info className="size-3 flex-shrink-0 flex-grow-0 text-red-500" />
            <span className="text-xs text-red-500">
              {calculator.repayQuoteError.response?.data?.error}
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
