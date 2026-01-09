import React, { FC, ReactNode } from 'react';
import { UseFormReturn } from 'react-hook-form';
import { z } from 'zod';
import {
  TokenChain,
  OrderType,
  PricingMethod,
} from '@/services/OrderService/types';
import { orderSchema } from '@/services/OrderService/formSchema';
import SpotPayAmountInput from './components/PayAmountInput/SpotPayAmountInput';
import PriceInput from './components/PriceInput';
import { useOrderService } from '@/services/OrderService/OrderServiceProvider';
import { useSendPriceChangeEventToTV } from '@/components/TradingView/hooks/useSendPriceChangeEventToTV';
import { useReceivePriceChangeEventFromTV } from '@/components/TradingView/hooks/useReceivePriceChangeEventFromTV';
import TPSL from './components/TPSL';
import TPSLTriggerPriceInput from './components/PriceInput/TPSLTriggerPriceInput';
import TPSLPriceInput from './components/PriceInput/TPSLPriceInput';
import ReduceOnly from './components/ReduceOnly';
import HyperScale from './components/HyperScale';
import HyperTWAP from './components/HyperTWAP';
import TIFSelect from './components/TIFSelect';
import PerpsPayAmountInput from './components/PayAmountInput/PerpsPayAmountInput';
import BasePayTokenSelect from './components/BasePayTokenSelect';
import CrossMarginControl from './components/CrossMarginControl';

const OrderForm: FC<{
  form: UseFormReturn<z.infer<typeof orderSchema>>;
}> = ({ form }) => {
  const { calculator, formHandlers, tradingToken, orderType, isOpenPosition } =
    useOrderService();

  useSendPriceChangeEventToTV(form);
  useReceivePriceChangeEventFromTV();

  let payAmountInput: ReactNode;
  switch (tradingToken.chain) {
    case TokenChain.Solana:
    case TokenChain.HyperCore:
    case TokenChain.HyperEVM: {
      payAmountInput = <SpotPayAmountInput />;
      break;
    }
    case TokenChain.HyperPerps:
    case TokenChain.LighterPerps: {
      payAmountInput = <PerpsPayAmountInput />;
      break;
    }
    default:
      payAmountInput = null;
      break;
  }
  const limitPriceInput = (
    <PriceInput
      showSlider={false}
      supportMarketCap={tradingToken.availablePricingMethods.includes(
        PricingMethod.MarketCap,
      )}
      form={form}
      validator={tradingToken.validators.price}
    />
  );
  const tpslTriggerPriceInput = (
    <TPSLTriggerPriceInput
      form={form}
      onClickMid={formHandlers.handleResetToMidTPSLTriggerPrice(
        [OrderType.STOP_MARKET, OrderType.STOP_LIMIT].includes(orderType)
          ? 'sl'
          : 'tp',
      )}
      validator={tradingToken.validators.price}
      onTPSLTriggerPriceChange={
        [OrderType.STOP_MARKET, OrderType.STOP_LIMIT].includes(orderType)
          ? calculator.handleStopLossTriggerPriceChange
          : calculator.handleTakeProfitTriggerPriceChange
      }
      mode={
        [OrderType.STOP_MARKET, OrderType.STOP_LIMIT].includes(orderType)
          ? 'sl'
          : 'tp'
      }
    />
  );
  const tpslPriceInput = (
    <TPSLPriceInput
      form={form}
      onClickMid={formHandlers.handleResetToMidTPSLPrice(
        [OrderType.STOP_MARKET, OrderType.STOP_LIMIT].includes(orderType)
          ? 'sl'
          : 'tp',
      )}
      validator={tradingToken.validators.price}
      onTPSLPriceChange={
        [OrderType.STOP_MARKET, OrderType.STOP_LIMIT].includes(orderType)
          ? calculator.handleStopLossPriceChange
          : calculator.handleTakeProfitPriceChange
      }
      mode={
        [OrderType.STOP_MARKET, OrderType.STOP_LIMIT].includes(orderType)
          ? 'sl'
          : 'tp'
      }
    />
  );
  const tpsl = (
    <TPSL
      form={form}
      handleTakeProfitTriggerPriceChange={
        calculator.handleTakeProfitTriggerPriceChange
      }
      handleStopLossTriggerPriceChange={
        calculator.handleStopLossTriggerPriceChange
      }
      handleGainPriceChange={calculator.handleGainPriceChange}
      handleGainPricePercentChange={calculator.handleGainPricePercentChange}
      handleLossPriceChange={calculator.handleLossPriceChange}
      handleLossPricePercentChange={calculator.handleLossPricePercentChange}
      priceValidator={tradingToken.validators.price}
    />
  );
  const tif = <TIFSelect form={form} />;
  const reduceOnly = <ReduceOnly form={form} />;
  const hyperScale = <HyperScale form={form} />;
  const hyperTWAP = <HyperTWAP form={form} />;
  const basePayTokenSelect = <BasePayTokenSelect />;
  const crossMarginControl = <CrossMarginControl />;

  return (
    <div className="flex flex-col gap-3 px-3 pt-3 pb-[41px]">
      {(() => {
        switch (orderType) {
          case OrderType.MARKET: {
            return (
              <>
                <div className="flex flex-col gap-3">
                  {basePayTokenSelect}
                  {crossMarginControl}
                  {payAmountInput}
                </div>
                {tradingToken.reduceOnlyAvailable &&
                  isOpenPosition &&
                  reduceOnly}
                {tradingToken.tpslAvailable && isOpenPosition && tpsl}
              </>
            );
          }
          case OrderType.LIMIT: {
            return (
              <>
                <div className="flex flex-col gap-3">
                  {basePayTokenSelect}
                  {crossMarginControl}
                  {limitPriceInput}
                  {payAmountInput}
                </div>
                <div className="flex h-5 items-center justify-between gap-2">
                  {tradingToken.reduceOnlyAvailable &&
                    isOpenPosition &&
                    reduceOnly}
                  {tradingToken.tifAvailable && tif}
                </div>
                {tradingToken.tpslAvailable && isOpenPosition && tpsl}
              </>
            );
          }
          case OrderType.STOP_MARKET:
          case OrderType.TAKE_PROFIT_MARKET: {
            return (
              <>
                <div className="flex flex-col gap-3">
                  {basePayTokenSelect}
                  {crossMarginControl}
                  {tpslTriggerPriceInput}
                  {payAmountInput}
                </div>
                {/* {token.maxLeverage > 0 && leverage} */}
                {tradingToken.reduceOnlyAvailable && reduceOnly}
              </>
            );
          }
          case OrderType.STOP_LIMIT:
          case OrderType.TAKE_PROFIT_LIMIT: {
            return (
              <>
                <div className="flex flex-col gap-3">
                  {basePayTokenSelect}
                  {crossMarginControl}
                  {tpslTriggerPriceInput}
                  {tpslPriceInput}
                  {payAmountInput}
                </div>
                {/* {token.maxLeverage > 0 && leverage} */}
                {tradingToken.reduceOnlyAvailable && reduceOnly}
              </>
            );
          }
          case OrderType.SCALE: {
            return (
              <>
                <div className="flex flex-col gap-3">
                  {basePayTokenSelect}
                  {crossMarginControl}
                  {payAmountInput}
                </div>
                {hyperScale}
                {/* {token.maxLeverage > 0 && leverage} */}
                <div className="flex items-center justify-between gap-2">
                  {tradingToken.reduceOnlyAvailable && reduceOnly}
                  {tif}
                </div>
              </>
            );
          }
          case OrderType.TWAP: {
            return (
              <>
                <div className="flex flex-col gap-3">
                  {basePayTokenSelect}
                  {crossMarginControl}
                  {payAmountInput}
                </div>
                {hyperTWAP}
                {/* {token.maxLeverage > 0 && leverage} */}
                {tradingToken.reduceOnlyAvailable && reduceOnly}
              </>
            );
          }
        }
      })()}
    </div>
  );
};

export default OrderForm;
