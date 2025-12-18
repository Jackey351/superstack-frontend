import React, { useCallback } from 'react';
import { useTranslations } from 'next-intl';
import {
  AccountMode,
  CreateAccountStep,
  useAccountSelector,
} from '../../context';

const SelectMode = () => {
  const t = useTranslations();
  const { setMode, setCurrentStep } = useAccountSelector();

  const handleSelectMode = useCallback(
    (mode: AccountMode) => (e: React.MouseEvent) => {
      e.preventDefault();
      e.stopPropagation();
      setMode(mode);
      setCurrentStep(CreateAccountStep.SET_ACCOUNT_NAME);
    },
    [setMode, setCurrentStep],
  );

  return (
    <div className="flex flex-col gap-3">
      <div
        className="border-white-200 bg-white-200 flex cursor-pointer flex-col gap-1 rounded-xl border px-4 py-3.5"
        onClick={handleSelectMode(AccountMode.BASIC)}
      >
        <div className="flex flex-col gap-2 text-sm">{t('Basic')}</div>
        <div className="flex flex-col gap-2 text-xs text-slate-500">
          {t('basic_account_description')}
        </div>
      </div>
      <div
        className="border-white-200 bg-white-200 flex cursor-pointer flex-col gap-1 rounded-xl border px-4 py-3.5"
        onClick={handleSelectMode(AccountMode.UNIFIED)}
      >
        <div className="flex flex-col gap-2 text-sm">{t('Unified')}</div>
        <div className="flex flex-col gap-2 text-xs text-slate-500">
          {t('unified_account_description')}
        </div>
      </div>
    </div>
  );
};

export default SelectMode;
