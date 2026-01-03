import AmountInput from '@/components/AmountInput';
import React from 'react';
import { useBorrowActionsContext } from '../context';
import { useTranslations } from 'next-intl';
import WalletIcon from '@/public/wallet.svg';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

const CollateralAmountInput = () => {
  const { form, calculator, selectedCollateralToken, buttonStatus, handlers } =
    useBorrowActionsContext();
  const t = useTranslations();

  return (
    <div className="flex w-full flex-col items-center justify-start gap-2.5">
      <AmountInput
        title={t('Collateral Amount')}
        className={cn(
          'rounded-md border border-white/5 bg-black/40',
          buttonStatus.payInputHasError &&
            !handlers.isLoading &&
            'border-red-500',
        )}
        shouldRestoreInvalidValueOnBlur={false}
        footer={null}
        subtitle={
          <div className="flex flex-row items-center gap-2">
            <WalletIcon className="-mr-1 size-3" />
            {selectedCollateralToken?.withdrawableBalanceInNative}
            <Button
              variant="text"
              size="sm"
              className="text-xs"
              onClick={(e) => {
                e.stopPropagation();
                e.preventDefault();
                calculator.handleBorrowCollateralAmountInNativeChange(
                  selectedCollateralToken?.withdrawableBalanceInNative ?? '0',
                );
              }}
            >
              {t('Max')}
            </Button>
          </div>
        }
        form={form}
        onChange={calculator.handleBorrowCollateralAmountInNativeChange}
        name="core.pay.amountInNative"
        key="core.pay.amountInNative"
        suffix={
          <div className="flex items-center gap-1">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={selectedCollateralToken?.imageUrl}
              alt={selectedCollateralToken?.displaySymbol}
              className="size-4"
            />
            <span>{selectedCollateralToken?.displaySymbol}</span>
          </div>
        }
        inputClassName="text-base"
        placeholder="0.0"
        animated={false}
      />
    </div>
  );
};

export default CollateralAmountInput;
