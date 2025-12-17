import { Dialog } from '@/components/ui/dialog';
import React from 'react';
import { useTranslations } from 'next-intl';
import { CreateAccountStep, useAccountSelector } from '../../context';
import {
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import SelectMode from './SelectMode';
import AccountName from './AccountName';

const CreateAccountDialog = () => {
  const t = useTranslations();
  const { currentStep, createAccountOpen, setCreateAccountOpen } =
    useAccountSelector();

  return (
    <Dialog open={createAccountOpen} onOpenChange={setCreateAccountOpen}>
      <DialogContent className="bg-white-100-gradient border-white-200 top-auto bottom-0 left-0 h-auto max-h-[50vh] w-[400px]! w-full max-w-none! translate-x-0 translate-y-0 gap-0 overflow-y-auto border p-0 backdrop-blur-[50px] sm:top-[50%] sm:bottom-1/2 sm:bottom-auto sm:left-[50%] sm:max-h-none sm:translate-x-[-50%] sm:-translate-y-1/2">
        <DialogHeader className="border-white-200 mt-1 flex h-[48px] w-full justify-center border-b">
          <DialogTitle className="flex w-full items-center justify-center text-base font-normal">
            {currentStep === CreateAccountStep.SELECT_MODE
              ? t('Select Account Mode')
              : t('Set Account Name')}
          </DialogTitle>
        </DialogHeader>
        <div className="flex flex-col gap-2 p-4">
          {currentStep === CreateAccountStep.SELECT_MODE && <SelectMode />}
          {currentStep === CreateAccountStep.SET_ACCOUNT_NAME && (
            <AccountName />
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default CreateAccountDialog;
