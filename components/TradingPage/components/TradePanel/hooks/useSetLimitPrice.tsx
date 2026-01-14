import {
  OrderType,
  TradeAction,
  TradeIntent,
  IOrderServiceContext,
} from '@/services/OrderService/types';
import { atom, useAtom } from 'jotai';
import { useEffect, useRef } from 'react';
import { useCrossMargin } from '@/context/crossMargin';
import { AccountMode } from 'superstack-wallet-sdk';

export const limitPriceAtom = atom<string | false>(false);

export const useSetLimitPrice = (
  tradeAction: TradeAction,
  orderType: OrderType,
  setOrderType: (orderType: OrderType) => void,
  calculator: IOrderServiceContext['calculator'],
) => {
  const { accountMode } = useCrossMargin();
  const isUnifiedMode = accountMode === AccountMode.Unified;
  const [limitPrice, setLimitPrice] = useAtom(limitPriceAtom);

  const handleReceivePriceInUSDChangeRef = useRef(
    calculator.handleReceivePriceInUSDChange,
  );
  const handlePayPriceInUSDChangeRef = useRef(
    calculator.handlePayPriceInUSDChange,
  );
  const handleStopLossPriceInUSDChangeRef = useRef(
    calculator.handleStopLossTriggerPriceChange,
  );
  const handleTakeProfitPriceInUSDChangeRef = useRef(
    calculator.handleTakeProfitTriggerPriceChange,
  );

  const orderTypeRef = useRef(orderType);

  useEffect(() => {
    orderTypeRef.current = orderType;
  }, [orderType]);

  useEffect(() => {
    handleReceivePriceInUSDChangeRef.current =
      calculator.handleReceivePriceInUSDChange;
    handlePayPriceInUSDChangeRef.current = calculator.handlePayPriceInUSDChange;
    handleStopLossPriceInUSDChangeRef.current =
      calculator.handleStopLossTriggerPriceChange;
    handleTakeProfitPriceInUSDChangeRef.current =
      calculator.handleTakeProfitTriggerPriceChange;
  }, [
    calculator.handleReceivePriceInUSDChange,
    calculator.handlePayPriceInUSDChange,
    calculator.handleStopLossTriggerPriceChange,
    calculator.handleTakeProfitTriggerPriceChange,
  ]);

  // toggle isSelectedLimitOrder when orderType changes
  useEffect(() => {
    if (orderType !== OrderType.LIMIT) {
      setLimitPrice(false);
    }
  }, [orderType, setLimitPrice]);

  // reset limitPrice when component unmounts
  useEffect(() => {
    return () => {
      setLimitPrice(false);
    };
  }, [setLimitPrice]);

  useEffect(() => {
    if (limitPrice && !isUnifiedMode) {
      if (orderTypeRef.current === OrderType.STOP_MARKET) {
        setOrderType(OrderType.STOP_LIMIT);
      } else if (orderTypeRef.current === OrderType.TAKE_PROFIT_MARKET) {
        setOrderType(OrderType.TAKE_PROFIT_LIMIT);
      } else if (
        orderTypeRef.current !== OrderType.STOP_LIMIT &&
        orderTypeRef.current !== OrderType.TAKE_PROFIT_LIMIT
      ) {
        setOrderType(OrderType.LIMIT);
      }
      requestAnimationFrame(() => {
        if (tradeAction.intent === TradeIntent.Open) {
          if (orderTypeRef.current === OrderType.STOP_LIMIT) {
            handleStopLossPriceInUSDChangeRef.current?.(limitPrice);
          } else if (orderTypeRef.current === OrderType.TAKE_PROFIT_LIMIT) {
            handleTakeProfitPriceInUSDChangeRef.current?.(limitPrice);
          } else {
            handleReceivePriceInUSDChangeRef.current?.({ value: limitPrice });
          }
        }
        if (tradeAction.intent === TradeIntent.Close) {
          handlePayPriceInUSDChangeRef.current?.({ value: limitPrice });
        }
      });
    }
  }, [limitPrice, setOrderType, tradeAction.intent, isUnifiedMode]);
};
