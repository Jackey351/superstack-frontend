import React, { FC, MouseEvent, useCallback, useEffect, useState } from 'react';
import TradeSection from './TradeSection';
import { SpotPresetSide } from '@/components/SpotPreset/formSchema';
import {
  TokenChain,
  TradeIntent,
  TradeSide,
} from '@/services/OrderService/types';
import { useOrderService } from '@/services/OrderService/OrderServiceProvider';
import { Button } from '@/components/ui/button';
import { Loader2 } from 'lucide-react';
import SpotPresetSelector from '@/components/SpotPreset/SpotPresetSelector';
import { useTranslations } from 'next-intl';
import { useQuickInputs } from '../hooks/useQuickInputs';
import { useClosePosition } from '../hooks/useClosePosition';
import { Form } from '@/components/ui/form';
import { useInstantTrade } from '../context';

const CloseSection: FC<{
  isInstantTradeMinimized: boolean;
  showPresetSelector: boolean;
}> = ({ isInstantTradeMinimized, showPresetSelector }) => {
  const t = useTranslations();
  const { setCloseSectionTradeAction } = useInstantTrade();
  const [sellInitialsLoading, setSellInitialsLoading] = useState(false);
  const { tradingToken, formHandlers, form } = useOrderService();
  const { handleClosePosition, closePositionLoading } = useClosePosition();
  const { closePositionInputs } = useQuickInputs();
  const isPerps = tradingToken.chain === TokenChain.HyperPerps;

  const handleSellInitials = useCallback(
    (e: MouseEvent) => {
      setSellInitialsLoading(true);
      formHandlers.handleSellInitials(e).finally(() => {
        setSellInitialsLoading(false);
      });
    },
    [formHandlers],
  );

  useEffect(() => {
    setCloseSectionTradeAction({
      side:
        tradingToken.positionSide === TradeSide.Long
          ? TradeSide.Short
          : TradeSide.Long,
      intent: TradeIntent.Close,
    });
  }, [tradingToken.positionSide, setCloseSectionTradeAction]);

  return (
    <Form {...form}>
      <form className="flex flex-col px-3">
        <TradeSection
          inputVariant={isPerps ? 'close' : 'sell'}
          title={isPerps ? t('Close') : t('Sell')}
          isInstantTradeMinimized={isInstantTradeMinimized}
          buttons={closePositionInputs}
          loading={closePositionLoading}
          onQuickInputClick={handleClosePosition}
          subFooter={
            <div className="ml-auto flex items-center gap-2">
              {tradingToken.chain === TokenChain.Solana &&
                tradingToken.isTruelyResolved && (
                  <Button
                    variant="text"
                    className="text-red-100"
                    onClick={handleSellInitials}
                    disabled={sellInitialsLoading}
                  >
                    {sellInitialsLoading && (
                      <Loader2 className="size-4 animate-spin" />
                    )}
                    {t('Sell Init')}
                  </Button>
                )}
              {showPresetSelector && (
                <SpotPresetSelector
                  side={SpotPresetSide.SELL}
                  defaultTab={
                    tradingToken.chain === TokenChain.HyperPerps
                      ? 'perps'
                      : 'spot'
                  }
                />
              )}
            </div>
          }
        />
      </form>
    </Form>
  );
};

export default CloseSection;
