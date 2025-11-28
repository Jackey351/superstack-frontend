import React from 'react';
import { useTranslations } from 'next-intl';
import { useOrderService } from '@/services/OrderService/OrderServiceProvider';

const Balance = () => {
  const { payToken } = useOrderService();
  const t = useTranslations();

  return (
    <div className="-mb-0.5 flex items-center justify-between">
      <span className="text-xs text-slate-500">{t('Balance')}</span>
      <span className="text-xs">
        {payToken.balanceInNative} {payToken.displaySymbol}
      </span>
    </div>
  );
};

export default Balance;
