import { useCallback, useEffect, useRef } from 'react';
import { UseTradeCalculatorParams } from '.';
import BigNumber from 'bignumber.js';
import { OrderType } from '@/services/OrderService/types';

export function usePrices({
  isOpenPosition,
  orderType,
  form,
  payMarketPriceInUSD,
  payMarketMarketCapInUSD,
  receiveMarketPriceInUSD,
  receiveMarketMarketCapInUSD,
}: UseTradeCalculatorParams) {
  const formRef = useRef(form);
  const isOpenPositionRef = useRef(isOpenPosition);
  const orderTypeRef = useRef(orderType);
  const payMarketPriceInUSDRef = useRef(payMarketPriceInUSD);
  const payMarketMarketCapInUSDRef = useRef(payMarketMarketCapInUSD);
  const receiveMarketPriceInUSDRef = useRef(receiveMarketPriceInUSD);
  const receiveMarketMarketCapInUSDRef = useRef(receiveMarketMarketCapInUSD);

  useEffect(() => {
    formRef.current = form;
    isOpenPositionRef.current = isOpenPosition;
    orderTypeRef.current = orderType;
    payMarketPriceInUSDRef.current = payMarketPriceInUSD;
    payMarketMarketCapInUSDRef.current = payMarketMarketCapInUSD;
    receiveMarketPriceInUSDRef.current = receiveMarketPriceInUSD;
    receiveMarketMarketCapInUSDRef.current = receiveMarketMarketCapInUSD;
  }, [
    form,
    isOpenPosition,
    orderType,
    payMarketMarketCapInUSD,
    payMarketPriceInUSD,
    receiveMarketMarketCapInUSD,
    receiveMarketPriceInUSD,
  ]);

  const getPayPriceInUSD = useCallback(() => {
    return new BigNumber(
      orderTypeRef.current === OrderType.LIMIT && !isOpenPositionRef.current
        ? formRef.current.getValues('core.pay.priceInUSD')
        : payMarketPriceInUSDRef.current,
    );
  }, []);
  const getPayMarketCapInUSD = useCallback(() => {
    return new BigNumber(
      orderTypeRef.current === OrderType.LIMIT && !isOpenPositionRef.current
        ? formRef.current.getValues('core.pay.marketCapInUSD')
        : payMarketMarketCapInUSDRef.current || '1',
    );
  }, []);
  const getReceivePriceInUSD = useCallback(() => {
    return new BigNumber(
      orderTypeRef.current === OrderType.LIMIT && isOpenPositionRef.current
        ? formRef.current.getValues('core.receive.priceInUSD')
        : receiveMarketPriceInUSDRef.current,
    );
  }, []);
  const getReceiveMarketCapInUSD = useCallback(() => {
    return new BigNumber(
      orderTypeRef.current === OrderType.LIMIT && isOpenPositionRef.current
        ? formRef.current.getValues('core.receive.marketCapInUSD')
        : receiveMarketMarketCapInUSDRef.current || '1',
    );
  }, []);

  return {
    getPayPriceInUSD,
    getPayMarketCapInUSD,
    getReceivePriceInUSD,
    getReceiveMarketCapInUSD,
  };
}
