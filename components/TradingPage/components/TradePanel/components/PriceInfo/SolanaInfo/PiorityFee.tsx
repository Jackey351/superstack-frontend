import { Row } from '@/components/TradingPage/components/DetailsInfo/components/Row';
import { useSettings } from '@/hooks/use-settings';
import { cn } from '@/lib/utils';
import { useOrderService } from '@/services/OrderService/OrderServiceProvider';
import { useTranslations } from 'next-intl';
import React from 'react';

const PiorityFee = () => {
  const t = useTranslations();
  const { isOpenPosition } = useOrderService();
  const { spotSettings } = useSettings();
  const priorityFee =
    spotSettings[spotSettings.currentPreset].fields[
      isOpenPosition ? 'Buy' : 'Sell'
    ].priority;

  return (
    <Row
      label={t('Priority Fee')}
      labelClassName="text-xs"
      valueClassName={cn('text-[11px]')}
      value={`${priorityFee} SOL`}
    />
  );
};

export default PiorityFee;
