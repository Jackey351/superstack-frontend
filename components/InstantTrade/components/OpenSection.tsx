import React, { FC, MouseEvent, useCallback } from 'react';
import TradeSection from './TradeSection';
import { SpotPresetSide } from '@/components/SpotPreset/formSchema';
import {
  TokenChain,
  TradeIntent,
  TradeSide,
} from '@/services/OrderService/types';
import { useOrderService } from '@/services/OrderService/OrderServiceProvider';
import SpotPresetSelector from '@/components/SpotPreset/SpotPresetSelector';
import { useQuickInputs } from '../hooks/useQuickInputs';
import { useTranslations } from 'next-intl';
import { cn } from '@/lib/utils';
import { useOpenPosition } from '../hooks/useOpenPosition';
import { useInstantTrade } from '../context';
import { Form } from '@/components/ui/form';

const OpenSection: FC<{
  isInstantTradeMinimized: boolean;
  showPresetSelector: boolean;
}> = ({ isInstantTradeMinimized, showPresetSelector }) => {
  const { setOpenSectionTradeAction } = useInstantTrade();
  const { handleOpenPosition, openPositionLoading } = useOpenPosition();
  const { openPositionInputs } = useQuickInputs();
  const { tradingToken, isLongOrder, form } = useOrderService();
  const isPerps = tradingToken.chain === TokenChain.HyperPerps;
  const t = useTranslations();

  const handleSwitchLongShort = useCallback(
    (isLong: boolean) => (e: MouseEvent) => {
      e.preventDefault();
      e.stopPropagation();
      setOpenSectionTradeAction({
        side: isLong ? TradeSide.Long : TradeSide.Short,
        intent: TradeIntent.Open,
      });
    },
    [setOpenSectionTradeAction],
  );

  return (
    <Form {...form}>
      <form className="flex flex-col px-3">
        <TradeSection
          inputVariant={isLongOrder ? 'buy' : 'sell'}
          titleClassName="mt-3"
          title={
            isPerps ? (
              <div className="flex items-center gap-2 text-sm">
                <button
                  className={cn('cursor-pointer hover:text-slate-50', {
                    'text-slate-50': isLongOrder,
                    'text-slate-500': !isLongOrder,
                  })}
                  onClick={handleSwitchLongShort(true)}
                >
                  {t('Long')}
                </button>
                <button
                  className={cn('cursor-pointer hover:text-slate-50', {
                    'text-slate-50': !isLongOrder,
                    'text-slate-500': isLongOrder,
                  })}
                  onClick={handleSwitchLongShort(false)}
                >
                  {t('Short')}
                </button>
              </div>
            ) : (
              t('Buy')
            )
          }
          subFooter={
            showPresetSelector && (
              <SpotPresetSelector
                side={SpotPresetSide.BUY}
                defaultTab={
                  tradingToken.chain === TokenChain.HyperPerps
                    ? 'perps'
                    : 'spot'
                }
              />
            )
          }
          isInstantTradeMinimized={isInstantTradeMinimized}
          buttons={openPositionInputs}
          onQuickInputClick={(amount) =>
            handleOpenPosition({ amountInUSD: amount })
          }
          loading={openPositionLoading}
          className="mb-2"
          showHeaderControls={true}
        />
      </form>
    </Form>
  );
};

export default OpenSection;
