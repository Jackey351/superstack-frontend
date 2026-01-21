import { useOrderService } from '@/services/OrderService/OrderServiceProvider';
import React from 'react';
import { useTranslations } from 'next-intl';
import { Switch } from '@/components/ui/switch';
// import { useCrossMargin } from '@/context/crossMargin';
// import { AccountMode } from 'superstack-wallet-sdk';

const CrossMarginControl = () => {
  // const { accountMode } = useCrossMargin();
  const {
    isAutoBorrow,
    setIsAutoBorrow,
    isAutoRepay,
    setIsAutoRepay,
    isOpenPosition,
  } = useOrderService();
  const t = useTranslations();

  // if (accountMode !== AccountMode.Unified) {
  return null;
  // }

  return (
    <div className="flex flex-col gap-2.5">
      <div className="-mb-0.5 flex items-center justify-between">
        <span className="text-xs text-slate-500">
          {isOpenPosition ? t('Borrow Margin') : t('Repay Margin')}
        </span>
        <Switch
          checked={isOpenPosition ? isAutoBorrow : isAutoRepay}
          onCheckedChange={isOpenPosition ? setIsAutoBorrow : setIsAutoRepay}
        />
      </div>
      {(isOpenPosition ? isAutoBorrow : isAutoRepay) && (
        <div className="-mb-0.5 flex items-center justify-between">
          <span className="text-xs text-slate-500">
            {isOpenPosition
              ? t('Available to Borrow')
              : t('Outstanding Borrow')}
          </span>
          <span className="text-xs">100 USDC</span>
        </div>
      )}
    </div>
  );
};

export default CrossMarginControl;
