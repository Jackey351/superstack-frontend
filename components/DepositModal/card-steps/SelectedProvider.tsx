import React, { FC } from 'react';
import { ChevronRight } from 'lucide-react';
import { useDepositStep, DepositStep } from '../store';
import { CardProvider } from './SelectProvider';
import { IS_SIT_ENV } from '@/constants';
import { cn } from '@/lib/utils';
// import { useTranslations } from 'next-intl';
// import { useDeposit } from '../use-deposit';

const SelectedProvider: FC<{
  selectedProvider: CardProvider;
  showBestPrice: boolean;
}> = ({ selectedProvider, showBestPrice }) => {
  const [, setDepositStep] = useDepositStep();
  // const { depositAmount } = useDeposit();
  // const t = useTranslations();
  const handleClick = () => {
    // if (
    //   !depositAmount ||
    //   Number(depositAmount) < 2 ||
    //   Number(depositAmount) > 30000
    // ) {
    //   return;
    // }
    if (IS_SIT_ENV) {
      setDepositStep(DepositStep.SELECT_PROVIDER);
    }
  };

  return (
    <div onClick={handleClick}>
      <div
        className={cn(
          'w-fill bg-white-100-gradient border-white-100 hover:bg-white-200 flex items-center gap-3 rounded-lg border px-3 py-2.5 backdrop-blur-[50px] transition-all duration-200',
          IS_SIT_ENV && 'cursor-pointer',
        )}
      >
        {selectedProvider?.icon}
        <div className="flex h-full flex-col justify-between">
          <span className={`text-sm ${!showBestPrice && 'leading-4'}`}>
            {selectedProvider?.name}
          </span>
          {/* {showBestPrice && (
            <span className="flex items-center gap-1 text-[10px] text-green-100">
              {t('Best Price')}
            </span>
          )} */}
        </div>
        {IS_SIT_ENV && (
          <ChevronRight className="ml-auto size-4 text-slate-500" />
        )}
      </div>
    </div>
  );
};

export default SelectedProvider;
