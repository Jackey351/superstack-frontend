import AmountInput from '@/components/AmountInput';
import React from 'react';
import { useBorrowActionsContext } from '../context';
import { useTranslations } from 'next-intl';

const RepayAmountInput = () => {
  const { form, calculator, selectedBorrowToken } = useBorrowActionsContext();
  const t = useTranslations();

  return (
    <div className="flex w-full flex-col items-center justify-start gap-2.5">
      <AmountInput
        title={t('Repayment Amount')}
        className="rounded-md border border-white/5 bg-black/40"
        shouldRestoreInvalidValueOnBlur={false}
        footer={null}
        form={form}
        disabled={true}
        onChange={calculator.handleRepayAmountInNativeChange}
        name="core.pay.amountInNative"
        key="core.pay.amountInNative"
        suffix={<span>{selectedBorrowToken?.displaySymbol}</span>}
        inputClassName="text-base"
        placeholder="0.0"
        animated={false}
      />
    </div>
  );
};

export default RepayAmountInput;
