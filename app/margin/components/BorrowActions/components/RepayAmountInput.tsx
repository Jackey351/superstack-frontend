import AmountInput from '@/components/AmountInput';
import React from 'react';
import { useBorrowActionsContext } from '../context';
import { useTranslations } from 'next-intl';
import { Button } from '@/components/ui/button';
import BigNumber from 'bignumber.js';
import USDCIcon from '@/components/USDCIcon';

const RepayAmountInput = () => {
  const { form, calculator } = useBorrowActionsContext();
  const t = useTranslations();

  return (
    <div className="flex w-full flex-col items-center justify-start gap-2.5">
      <AmountInput
        title={t('Repay Amount')}
        className="rounded-lg border border-white/5 bg-black/40"
        shouldRestoreInvalidValueOnBlur={false}
        footer={null}
        form={form}
        onChange={calculator.handleRepayAmountInNativeChange}
        name="core.pay.amountInNative"
        key="core.pay.amountInNative"
        suffix={
          <span className="flex items-center justify-end gap-1 text-lg">
            <USDCIcon className="size-4" />
            USDC
          </span>
        }
        inputClassName="text-base"
        placeholder="0.0"
        animated={false}
      />
      <div className="flex w-full flex-row items-center gap-2">
        {[25, 50, 75, 100].map((percentage) => (
          <Button
            key={percentage}
            variant="secondary"
            size="sm"
            className="flex-1 text-sm"
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              calculator.handleRepayAmountInNativeChange(
                BigNumber(calculator.repayQuote?.redeem_amount ?? '0')
                  .times(percentage / 100)
                  .toString(),
              );
            }}
          >
            {percentage}%
          </Button>
        ))}
      </div>
    </div>
  );
};

export default RepayAmountInput;
