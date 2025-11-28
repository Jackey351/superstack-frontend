import { useOrderService } from '@/services/OrderService/OrderServiceProvider';
import { useTranslations } from 'next-intl';
import React, { FC } from 'react';
import LeverageModal from './LeverageModal';
import { Button } from '@/components/ui/button';

const LeverageSelect: FC = () => {
  const t = useTranslations();
  const { tradingToken } = useOrderService();

  return (
    <LeverageModal
      trigger={
        <Button variant="secondary" size="sm" className="flex-1 rounded-md">
          <span className="text-[13px] text-slate-400">{t('Leverage')}: </span>
          <span className="text-[13px]">{tradingToken.leverage}x</span>
        </Button>
      }
    />
  );
};

export default LeverageSelect;
