import React, { FC, useCallback, useEffect, useRef, useState } from 'react';
import { NumberFormatValues, SourceInfo } from 'react-number-format';
import { FieldPath, UseFormReturn } from 'react-hook-form';
import { orderSchema } from '@/services/OrderService/formSchema';
import { z } from 'zod';
import {
  TradingViewChartMakingAmountInputTypeChangedEvent,
  TradingViewChartSettingsChangedEvent,
} from '@/components/TradingView/TVChart/utils/events';
import BasePriceInput from './BasePriceInput';
import { useTranslations } from 'next-intl';
import { useOrderService } from '@/services/OrderService/OrderServiceProvider';
import { ITradingViewChartSettings } from '@/components/TradingView/TVChart/types';
import { WebSocketSubscription } from '@nktkas/hyperliquid';
import { hyperliquidService } from '@/services/hyperliquid';
import { TokenChain } from '@/services/OrderService/types';

const PriceInput: FC<{
  form: UseFormReturn<z.infer<typeof orderSchema>>;
  showSlider: boolean;
  supportMarketCap: boolean;
  validator?: (value: string) => boolean;
}> = ({ form, showSlider, supportMarketCap, validator }) => {
  const { tradingToken, isOpenPosition, calculator } = useOrderService();
  const t = useTranslations();
  const [inputType, setInputType] = useState<'price' | 'mcap'>('price');
  const midPriceRef = useRef<string>(tradingToken.currentPriceInUSD);

  const handleInputTypeChange = useCallback(() => {
    if (inputType === 'price') {
      dispatchEvent(
        new CustomEvent(
          TradingViewChartMakingAmountInputTypeChangedEvent.type,
          {
            detail: new TradingViewChartMakingAmountInputTypeChangedEvent(
              'mcap',
            ),
          },
        ),
      );
    } else {
      dispatchEvent(
        new CustomEvent(
          TradingViewChartMakingAmountInputTypeChangedEvent.type,
          {
            detail: new TradingViewChartMakingAmountInputTypeChangedEvent(
              'price',
            ),
          },
        ),
      );
    }
    setInputType(inputType === 'price' ? 'mcap' : 'price');
  }, [inputType]);
  const processInputChange = useCallback(
    (priceOrMarketCap: string) => {
      if (inputType === 'price') {
        if (isOpenPosition) {
          calculator.handleReceivePriceInUSDChange({
            value: priceOrMarketCap,
          });
        } else {
          calculator.handlePayPriceInUSDChange({
            value: priceOrMarketCap,
          });
        }
      } else {
        if (isOpenPosition) {
          calculator.handleReceiveMarketCapInUSDChange?.({
            value: priceOrMarketCap,
          });
        } else {
          calculator.handlePayMarketCapInUSDChange?.({
            value: priceOrMarketCap,
          });
        }
      }
    },
    [calculator, inputType, isOpenPosition],
  );
  const handleInputChange = useCallback(
    (value: NumberFormatValues, source: SourceInfo) => {
      if (source.source === 'prop') {
        return;
      }
      processInputChange(value.value);
    },
    [processInputChange],
  );
  const handleResetToMidPrice = useCallback(
    (e: React.MouseEvent) => {
      e.preventDefault();
      e.stopPropagation();
      if (inputType === 'price') {
        processInputChange(midPriceRef.current);
      } else {
        processInputChange(tradingToken.currentMarketCapInUSD);
      }
    },
    [inputType, processInputChange, tradingToken.currentMarketCapInUSD],
  );
  const handleSliderChange = useCallback(
    (value: string) => {
      if (isOpenPosition) {
        calculator.handleReceivePriceInPercentageOfPremiumSliderChange?.({
          value,
        });
      } else {
        calculator.handlePayPriceInPercentageOfPremiumSliderChange?.({
          value,
        });
      }
    },
    [calculator, isOpenPosition],
  );
  const handleSliderInputChange = useCallback(
    (values: NumberFormatValues, source: SourceInfo) => {
      if (source.source === 'prop') {
        return;
      }
      if (isOpenPosition) {
        calculator.handleReceivePriceInPercentageOfPremiumInputChange?.({
          value: values.value,
        });
      } else {
        calculator.handlePayPriceInPercentageOfPremiumInputChange?.({
          value: values.value,
        });
      }
    },
    [calculator, isOpenPosition],
  );

  useEffect(() => {
    const listener = (
      event: CustomEvent<{
        settings: ITradingViewChartSettings;
      }>,
    ) => {
      setInputType(event.detail.settings.type === 'price' ? 'price' : 'mcap');
    };
    window.addEventListener(
      TradingViewChartSettingsChangedEvent.type,
      listener as EventListener,
    );
    return () => {
      window.removeEventListener(
        TradingViewChartSettingsChangedEvent.type,
        listener as EventListener,
      );
    };
  }, []);
  useEffect(() => {
    let cancelled = false;
    let unsub: WebSocketSubscription | null = null;
    switch (tradingToken.chain) {
      case TokenChain.HyperCore: {
        hyperliquidService.subscriptionClient
          .activeSpotAssetCtx({ coin: tradingToken.universeName }, (data) => {
            midPriceRef.current = data.ctx.midPx ?? data.ctx.markPx ?? '0';
          })
          .then((sub) => {
            if (cancelled) {
              sub.unsubscribe();
            } else {
              unsub = sub;
            }
          });
        break;
      }
      case TokenChain.HyperPerps: {
        hyperliquidService.subscriptionClient
          .activeAssetCtx({ coin: tradingToken.symbol }, (data) => {
            midPriceRef.current = data.ctx.midPx ?? data.ctx.markPx ?? '0';
          })
          .then((sub) => {
            if (cancelled) {
              sub.unsubscribe();
            } else {
              unsub = sub;
            }
          });
        break;
      }
    }

    return () => {
      cancelled = true;
      unsub?.unsubscribe();
    };
  }, [tradingToken.chain, tradingToken.symbol, tradingToken.universeName]);

  let name: FieldPath<z.infer<typeof orderSchema>>;
  let sliderName: FieldPath<z.infer<typeof orderSchema>>;
  let sliderInputName: FieldPath<z.infer<typeof orderSchema>>;
  if (inputType === 'price') {
    if (isOpenPosition) {
      name = 'core.receive.priceInUSD';
      sliderName = 'core.receive.priceInPercentageOfPremiumSlider';
      sliderInputName = 'core.receive.priceInPercentageOfPremiumInput';
    } else {
      name = 'core.pay.priceInUSD';
      sliderName = 'core.pay.priceInPercentageOfPremiumSlider';
      sliderInputName = 'core.pay.priceInPercentageOfPremiumInput';
    }
  } else {
    if (isOpenPosition) {
      name = 'core.receive.marketCapInUSD';
      sliderName = 'core.receive.priceInPercentageOfPremiumSlider';
      sliderInputName = 'core.receive.priceInPercentageOfPremiumInput';
    } else {
      name = 'core.pay.marketCapInUSD';
      sliderName = 'core.pay.priceInPercentageOfPremiumSlider';
      sliderInputName = 'core.pay.priceInPercentageOfPremiumInput';
    }
  }

  return (
    <BasePriceInput
      title={inputType === 'price' ? t('Price') : t('Market Cap')}
      name={name}
      sliderName={sliderName}
      sliderInputName={sliderInputName}
      form={form}
      showSlider={showSlider}
      supportMarketCap={supportMarketCap}
      onClickMid={handleResetToMidPrice}
      validator={validator}
      onInputTypeChange={handleInputTypeChange}
      onInputChange={handleInputChange}
      onSliderChange={handleSliderChange}
      onSliderInputChange={handleSliderInputChange}
    />
  );
};

export default PriceInput;
