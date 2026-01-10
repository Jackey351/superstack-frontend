import React, { useCallback } from 'react';
import { useTranslations } from 'next-intl';
import { ArrowRight } from 'lucide-react';
import { CreateAccountStep, useAccountSelector } from '../../context';
import { AccountMode } from 'superstack-wallet-sdk';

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
        className="group border-white-200 bg-white-200 relative flex cursor-pointer flex-col gap-1 rounded-xl border px-4 py-3 transition-colors duration-200 hover:bg-white/8"
        onClick={handleSelectMode(AccountMode.Advanced)}
      >
        <div className="flex flex-col gap-2 text-sm">{t('Basic')}</div>
        <div className="flex flex-col gap-2 text-xs text-slate-500">
          {t('basic_account_description')}
        </div>
        <ArrowRight className="text-brand-primary absolute top-1/2 right-4 size-5 translate-x-2 -translate-y-1/2 transform opacity-0 transition-all duration-100 ease-out group-hover:translate-x-0 group-hover:opacity-100" />
      </div>
      <div
        className="group border-white-200 bg-white-200 relative flex cursor-pointer flex-col gap-1 rounded-xl border px-4 py-3 transition-colors duration-200 hover:bg-white/8"
        onClick={handleSelectMode(AccountMode.Unified)}
      >
        <div className="flex flex-col gap-2 text-sm">{t('Unified')}</div>
        <div className="flex flex-col gap-2 text-xs text-slate-500">
          {t('unified_account_description')}
        </div>
        <ArrowRight className="text-brand-primary absolute top-1/2 right-4 size-5 translate-x-2 -translate-y-1/2 transform opacity-0 transition-all duration-100 ease-out group-hover:translate-x-0 group-hover:opacity-100" />
      </div>
    </div>
  );
};

export default SelectMode;
