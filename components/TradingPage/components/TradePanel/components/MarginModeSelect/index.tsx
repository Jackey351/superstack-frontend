import { useOrderService } from '@/services/OrderService/OrderServiceProvider';
import { LeverageType } from '@/services/OrderService/types';
import { useTranslations } from 'next-intl';
import React, { FC } from 'react';
import MarginModal from './MarginModal';
import { Button } from '@/components/ui/button';
import Tooltip from '@/components/Tooltip';
import { cn } from '@/lib/utils';

const MarginModeSelect: FC<{
  onlyIsolated: boolean;
}> = ({ onlyIsolated }) => {
  const t = useTranslations();
  const { tradingToken } = useOrderService();
  const leverageType = tradingToken.leverageType;

  const trigger = (
    <Button
      variant="secondary"
      size="sm"
      className={cn('flex-1', onlyIsolated && 'cursor-default')}
    >
      <span className="text-[13px] text-slate-400">{t('Margin')}: </span>
      <span className="text-[13px]">
        {leverageType === LeverageType.CROSS ? t('Cross') : t('Isolated')}
      </span>
    </Button>
  );

  if (onlyIsolated) {
    return (
      <Tooltip trigger={trigger} side="bottom">
        {t('Only Isolated margin is available for this asset')}
      </Tooltip>
    );
  }

  return <MarginModal trigger={trigger} onlyIsolated={onlyIsolated} />;
};

export default MarginModeSelect;
