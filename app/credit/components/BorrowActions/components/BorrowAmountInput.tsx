import AmountInput from '@/components/AmountInput';
import React from 'react';
import { useBorrowActionsContext } from '../context';
import { useTranslations } from 'next-intl';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { CollateralAsset } from 'superstack-wallet-sdk';
import BigNumber from 'bignumber.js';

const BorrowAmountInput = () => {
  const { form, selectedBorrowToken, buttonStatus, calculator, handlers } =
    useBorrowActionsContext();
  const t = useTranslations();

  const collateralAmount = form.watch('core.pay.amountInNative');

  return (
    <div className="flex w-full flex-col items-center justify-start gap-2.5">
      <AmountInput
        title={t('Borrow Amount')}
        className={cn(
          'rounded-md border border-white/5 bg-black/40',
          buttonStatus.receiveInputHasError &&
            !handlers.isLoading &&
            'border-red-500',
        )}
        shouldRestoreInvalidValueOnBlur={false}
        footer={null}
        form={form}
        disabled={calculator.isFetchingBorrowQuote}
        isLoading={calculator.isFetchingBorrowQuote}
        onChange={calculator.handleBorrowBorrowAmountInNativeChange}
        name="core.receive.amountInNative"
        key="core.receive.amountInNative"
        subtitle={
          BigNumber(
            calculator.borrowQuote?.collateral_asset_infos[
              CollateralAsset.HypercoreSpotBTC
            ].amount ?? '0',
          ).isEqualTo(collateralAmount) && (
            <div className="flex flex-row items-center gap-2">
              {calculator.borrowQuote?.max_borrowed_amount}
              <Button
                variant="text"
                size="sm"
                className="text-xs"
                onClick={(e) => {
                  e.stopPropagation();
                  e.preventDefault();
                  calculator.handleBorrowBorrowAmountInNativeChange(
                    calculator.borrowQuote?.max_borrowed_amount ?? '0',
                  );
                }}
              >
                {t('Max')}
              </Button>
            </div>
          )
        }
        suffix={
          <div className="flex items-center gap-1">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={selectedBorrowToken?.imageUrl}
              alt={selectedBorrowToken?.displaySymbol}
              className="size-4"
            />
            <span>{selectedBorrowToken?.symbol}</span>
          </div>
        }
        inputClassName="text-base"
        placeholder="0.0"
        animated={false}
      />
    </div>
  );
};

export default BorrowAmountInput;
