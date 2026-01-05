import AmountInput from '@/components/AmountInput';
import React from 'react';
import { useBorrowActionsContext } from '../context';
import { useTranslations } from 'next-intl';
import TokenSelect from './TokenSelect';
import WalletIcon from '@/public/wallet.svg';
import { Button } from '@/components/ui/button';
import BigNumber from 'bignumber.js';

const RepayAmountInput = () => {
  const {
    form,
    calculator,
    selectedRepayToken,
    setSelectedRepayTokenId,
    borrowableTokens,
  } = useBorrowActionsContext();
  const t = useTranslations();

  return (
    <div className="flex w-full flex-col items-center justify-start gap-2.5">
      <AmountInput
        title={t('Repay Amount')}
        className="rounded-md border border-white/5 bg-black/40"
        shouldRestoreInvalidValueOnBlur={false}
        footer={null}
        form={form}
        onChange={calculator.handleRepayAmountInNativeChange}
        name="core.pay.amountInNative"
        key="core.pay.amountInNative"
        subtitle={
          <div className="flex flex-row items-center gap-2">
            <WalletIcon className="-mr-1 size-3" />
            {selectedRepayToken?.withdrawable}
          </div>
        }
        suffix={
          <TokenSelect
            availableTokens={borrowableTokens}
            selectedToken={selectedRepayToken}
            setSelectedToken={setSelectedRepayTokenId}
          />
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
            className="flex-1 text-xs"
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              calculator.handleRepayAmountInNativeChange(
                BigNumber(selectedRepayToken?.withdrawable ?? '0')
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
