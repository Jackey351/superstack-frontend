import React from 'react';
import AmountInput from './AmountInput';
import TokenSelect from './TokenSelect';
import { Button } from '@/components/ui/button';
import { useSubAccountTransferContext } from '../context';
import { useSubmit } from './useSubmit';
import AccountSelect from './AccountSelect';

const Start = () => {
  const { buttonStatus } = useSubAccountTransferContext();
  const { handleSubmit, isLoading } = useSubmit();

  return (
    <div className="flex w-full flex-1 flex-col gap-9 overflow-hidden px-4 pt-8 pb-5">
      <div className="flex flex-col">
        <AmountInput />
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
