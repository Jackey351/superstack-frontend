import React, { useMemo } from 'react';
import { useTranslations } from 'next-intl';
import numbro from 'numbro';
import { cn } from '@/lib/utils';
import { useBorrowActionsContext } from '../context';
import { Button } from '@/components/ui/button';
import AdjustAmountInput from './AdjustAmountInput';
import { CollateralAsset } from 'superstack-wallet-sdk';
import { DefaultSkeleton } from '@/components/Skeleton/DefaultSkeleton';
import BigNumber from 'bignumber.js';

const Adjust = () => {
  const t = useTranslations();
  const {
    buttonStatus,
    handlers,
    currentPosition,
    priceInfo,
    selectedCollateralToken,
  } = useBorrowActionsContext();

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
          BigNumber(currentPosition?.borrowed_amount ?? '0').toString(),
        ).format({
          mantissa: 2,
          thousandSeparated: true,
        }),
        valueSuffix: ' USDC',
        valueClassName: 'text-slate-50',
      },
      {
        label: t('Total Margin'),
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
        valueSuffix: ' USDC',
        valueClassName: 'text-slate-50',
      },
      {
        label: t('Current LTV'),
        value: numbro(
          BigNumber(currentPosition?.current_ltv ?? 0).toNumber(),
        ).format({
          mantissa: 2,
          thousandSeparated: true,
          output: 'percent',
        }),
      },
      {
        label: t('LTV after adjustment'),
        value: priceInfo.currentLtv.isGreaterThan(0)
          ? numbro(priceInfo.currentLtv.toNumber()).format({
              mantissa: 2,
              thousandSeparated: true,
              output: 'percent',
            })
          : '-',
        valueClassName: priceInfo.currentLtv.isGreaterThan(0)
          ? 'text-slate-50'
          : 'text-slate-500',
      },
    ];
  }, [
    currentPosition?.borrowed_amount,
    currentPosition?.collateral_assets,
    currentPosition?.current_ltv,
    priceInfo.currentLtv,
    selectedCollateralToken?.hyperevmDecimals,
    t,
  ]);

  return (
    <div className="flex flex-col gap-4 p-4">
      <AdjustAmountInput />
      <div className="flex flex-col gap-4">
        {rows.map((row) => (
          <div key={row.label} className="flex flex-col gap-2">
            <div className="flex justify-between">
              <span className="text-sm text-slate-500">{row.label}</span>

              {!currentPosition ? (
                <DefaultSkeleton className="w-10" />
              ) : (
                <span className={cn(row.valueClassName, 'text-sm')}>
                  {row.valuePrefix}
                  {row.value}
                  {row.valueSuffix}
                </span>
              )}
            </div>
          </div>
        ))}
      </div>
      <Button
        variant="default"
        disabled={buttonStatus.disabled || handlers.isLoading}
        className="w-full rounded-full"
        size="lg"
        onClick={(e) => {
          e.stopPropagation();
          e.preventDefault();
          handlers.handleAdjust();
        }}
      >
        {buttonStatus.buttonText}
      </Button>
    </div>
  );
};

export default Adjust;
