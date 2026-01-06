import { useEffect, useRef } from 'react';
import { TVLineKind, TVLineMovedEvent } from '../TVChart/utils/events';
import { OrderType } from '@/services/OrderService/types';
import { useOrderService } from '@/services/OrderService/OrderServiceProvider';
import BigNumber from 'bignumber.js';

export function useReceivePriceChangeEventFromTV() {
  const { calculator, form, orderType, isOpenPosition } = useOrderService();
  const enableTPSL = form.watch('enableTPSL');
  const sizeType = form.watch('sizeType');

  const handlePayPriceInUSDChangeRef = useRef(
    calculator.handlePayPriceInUSDChange,
  );
  const handlePayMarketCapInUSDChangeRef = useRef(
    calculator.handlePayMarketCapInUSDChange,
  );
  const handleReceiveMarketCapInUSDChangeRef = useRef(
    calculator.handleReceiveMarketCapInUSDChange,
  );
  const handleReceivePriceInUSDChangeRef = useRef(
    calculator.handleReceivePriceInUSDChange,
  );
  const handleStopLossTriggerPriceInUSDChangeRef = useRef(
    calculator.handleStopLossTriggerPriceChange,
  );
  const handleStopLossPriceInUSDChangeRef = useRef(
    calculator.handleStopLossPriceChange,
  );
  const handleTakeProfitTriggerPriceInUSDChangeRef = useRef(
    calculator.handleTakeProfitTriggerPriceChange,
  );
  const handleTakeProfitPriceInUSDChangeRef = useRef(
    calculator.handleTakeProfitPriceChange,
  );
  useEffect(() => {
    handlePayPriceInUSDChangeRef.current = calculator.handlePayPriceInUSDChange;
    handlePayMarketCapInUSDChangeRef.current =
      calculator.handlePayMarketCapInUSDChange;
    handleReceiveMarketCapInUSDChangeRef.current =
      calculator.handleReceiveMarketCapInUSDChange;
    handleReceivePriceInUSDChangeRef.current =
      calculator.handleReceivePriceInUSDChange;
    handleStopLossTriggerPriceInUSDChangeRef.current =
      calculator.handleStopLossTriggerPriceChange;
    handleStopLossPriceInUSDChangeRef.current =
      calculator.handleStopLossPriceChange;
    handleTakeProfitTriggerPriceInUSDChangeRef.current =
      calculator.handleTakeProfitTriggerPriceChange;
    handleTakeProfitPriceInUSDChangeRef.current =
      calculator.handleTakeProfitPriceChange;
  }, [
    calculator.handlePayMarketCapInUSDChange,
    calculator.handlePayPriceInUSDChange,
    calculator.handleReceiveMarketCapInUSDChange,
    calculator.handleReceivePriceInUSDChange,
    calculator.handleStopLossPriceChange,
    calculator.handleStopLossTriggerPriceChange,
    calculator.handleTakeProfitTriggerPriceChange,
    calculator.handleTakeProfitPriceChange,
  ]);

  useEffect(() => {
    const listener = (event: CustomEvent<TVLineMovedEvent>) => {
      if (event.detail.priceUSD) {
        const newValue = event.detail.priceUSD.toString();
        if (isOpenPosition) {
          if (
            orderType === OrderType.LIMIT &&
            event.detail.kind === TVLineKind.Limit
          ) {
            const receivePriceInUSD = form.getValues('core.receive.priceInUSD');
            if (newValue !== receivePriceInUSD) {
              handleReceivePriceInUSDChangeRef.current({
                value:
                  calculator.receivePriceInUSDFormatter?.(
                    BigNumber(newValue),
                  ) ?? newValue,
                basedBy:
                  sizeType === 'token'
                    ? 'receiveAmountInNative'
                    : 'payAmountInUSD',
              });
            }
          } else if (
            ([OrderType.STOP_LIMIT, OrderType.STOP_MARKET].includes(
              orderType,
            ) ||
              ([OrderType.MARKET, OrderType.LIMIT].includes(orderType) &&
                enableTPSL)) &&
            event.detail.kind === TVLineKind.SLTrigger
          ) {
            const stopLossTriggerPriceInUSD = form.getValues(
              'tpsl.sl.triggerPriceInUSD',
            );
            if (newValue !== stopLossTriggerPriceInUSD) {
              handleStopLossTriggerPriceInUSDChangeRef.current(
                calculator.receivePriceInUSDFormatter?.(BigNumber(newValue)) ??
                  newValue,
              );
            }
          } else if (
            orderType === OrderType.STOP_LIMIT &&
            event.detail.kind === TVLineKind.SLPrice
          ) {
            const stopLossPriceInUSD = form.getValues('tpsl.sl.lossInUSD');
            if (newValue !== stopLossPriceInUSD) {
              handleStopLossPriceInUSDChangeRef.current(
                calculator.receivePriceInUSDFormatter?.(BigNumber(newValue)) ??
                  newValue,
              );
            }
          } else if (
            ([
              OrderType.TAKE_PROFIT_LIMIT,
              OrderType.TAKE_PROFIT_MARKET,
            ].includes(orderType) ||
              ([OrderType.MARKET, OrderType.LIMIT].includes(orderType) &&
                enableTPSL)) &&
            event.detail.kind === TVLineKind.TPTrigger
          ) {
            const takeProfitTriggerPriceInUSD = form.getValues(
              'tpsl.tp.triggerPriceInUSD',
            );
            if (newValue !== takeProfitTriggerPriceInUSD) {
              handleTakeProfitTriggerPriceInUSDChangeRef.current(
                calculator.receivePriceInUSDFormatter?.(BigNumber(newValue)) ??
                  newValue,
              );
            }
          } else if (
            orderType === OrderType.TAKE_PROFIT_LIMIT &&
            event.detail.kind === TVLineKind.TPPrice
          ) {
            const takeProfitPriceInUSD = form.getValues('tpsl.tp.priceInUSD');
            if (newValue !== takeProfitPriceInUSD) {
              handleTakeProfitPriceInUSDChangeRef.current(
                calculator.receivePriceInUSDFormatter?.(BigNumber(newValue)) ??
                  newValue,
              );
            }
          }
        } else {
          const payPriceInUSD = form.getValues('core.pay.priceInUSD');
          if (newValue !== payPriceInUSD) {
            handlePayPriceInUSDChangeRef.current({
              value:
                calculator.payPriceInUSDFormatter?.(BigNumber(newValue)) ??
                newValue,
            });
          }
        }
      } else if (event.detail.mcapUSD) {
        const newValue = event.detail.mcapUSD.toString();
        if (isOpenPosition) {
          const receiveMarketCapInUSD = form.getValues(
            'core.receive.marketCapInUSD',
          );
          if (newValue !== receiveMarketCapInUSD) {
            handleReceiveMarketCapInUSDChangeRef.current({
              value: newValue,
            });
          }
        } else {
          const payMarketCapInUSD = form.getValues('core.pay.marketCapInUSD');
          if (newValue !== payMarketCapInUSD) {
            handlePayMarketCapInUSDChangeRef.current({
              value: newValue,
            });
          }
        }
      }
    };
    window.addEventListener(TVLineMovedEvent.type, listener as EventListener);
    return () => {
      window.removeEventListener(
        TVLineMovedEvent.type,
        listener as EventListener,
      );
    };
  }, [calculator, enableTPSL, form, isOpenPosition, orderType, sizeType]);
}
