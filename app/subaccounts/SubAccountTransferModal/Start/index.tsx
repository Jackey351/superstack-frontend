import React from 'react';
import TokenSelect from './TokenSelect';
import { Button } from '@/components/ui/button';
import { useSubAccountTransferContext } from '../context';
import { useSubmit } from './useSubmit';
import AccountSelect from './AccountSelect';
import TokenAmountInput from '@/components/TokenAmountInput';

const Start = () => {
  const { form, calculator, selectedToken, buttonStatus } =
    useSubAccountTransferContext();
  const { handleSubmit, isLoading } = useSubmit();

  return (
    <div className="flex w-full flex-1 flex-col gap-9 overflow-hidden px-4 pt-8 pb-5">
      <div className="flex flex-col">
        <TokenAmountInput
          form={form}
          calculator={calculator}
          token={{
            amountInNative: selectedToken?.amountNative ?? '0',
            amountInUSD: selectedToken?.amountUSD ?? '0',
            displaySymbol: selectedToken?.displaySymbol ?? '',
          }}
          disabled={buttonStatus.disabled || isLoading}
          handleSubmit={handleSubmit}
          isLoading={isLoading}
        />
        <TokenSelect />
        <AccountSelect />
        <Button
          disabled={buttonStatus.disabled || isLoading}
          className="mt-4 w-full rounded-full"
          size="lg"
          onClick={handleSubmit}
        >
          {buttonStatus.buttonText}
        </Button>
      </div>
    </div>
  );
};

export default Start;
