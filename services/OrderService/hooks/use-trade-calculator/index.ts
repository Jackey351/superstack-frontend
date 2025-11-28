import BigNumber from 'bignumber.js';
import { UseFormReturn } from 'react-hook-form';
import { TradeCalculatorFormFieldValues } from './schema';
import { usePayValuesChangeCallback } from './usePayValuesChangeCallback';
import { useReceiveValuesChangeCallback } from './useReceiveValuesChangeCallback';
import { Paths } from 'type-fest';
import { OrderType } from '@/services/OrderService/types';

export interface UseTradeCalculatorParams<
  T extends TradeCalculatorFormFieldValues = TradeCalculatorFormFieldValues,
> {
  isOpenPosition: boolean;
  orderType: OrderType;
  form: UseFormReturn<T>;
  leverage: string | number;
  payDecimals: number;
  payBalanceAmountInNative: string;
  payMarketPriceInUSD: string | number;
  payMarketMarketCapInUSD?: string | number;
  receiveDecimals: number;
  receiveBalanceAmountInNative: string;
  receiveMarketPriceInUSD: string | number;
  receiveMarketMarketCapInUSD?: string | number;
  customFormatter: {
    [key in Paths<TradeCalculatorFormFieldValues>]?: (
      value: BigNumber,
    ) => string;
  };
}
export function useTradeCalculator<
  T extends TradeCalculatorFormFieldValues = TradeCalculatorFormFieldValues,
>(params: UseTradeCalculatorParams<T>) {
  const payValuesChangeCallback = usePayValuesChangeCallback(
    params as UseTradeCalculatorParams,
  );
  const recalculateFromFieldValue = useReceiveValuesChangeCallback(
    params as UseTradeCalculatorParams,
  );

  return {
    ...payValuesChangeCallback,
    ...recalculateFromFieldValue,
  };
}
