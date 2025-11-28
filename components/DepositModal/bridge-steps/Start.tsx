import React, { FC } from 'react';
import KYCIcon from '@/public/kyc_icon.svg';
import { Button } from '@/components/ui/button';
import { useTranslations } from 'next-intl';

const Start: FC<{
  onContinue: () => void;
}> = ({ onContinue }) => {
  const t = useTranslations();

  return (
    <div className="flex flex-1 flex-col items-center gap-3">
      <div className="flex h-[200px] flex-col items-center justify-center gap-2">
        <div className="mb-3">
          <KYCIcon />
        </div>
        <h3 className="h-7 text-lg">{t('Verify Identity')}</h3>
        <p className="h-5 px-11.5 text-center text-sm text-slate-500">
          {t('KYC_start_message')}
        </p>
      </div>
      <div className="mt-4 flex w-full gap-2 px-4.5 pb-4.5">
        <Button onClick={onContinue} className="h-10 flex-1 rounded-full">
          {t('Continue')}
        </Button>
      </div>
    </div>
  );
};

export default Start;
