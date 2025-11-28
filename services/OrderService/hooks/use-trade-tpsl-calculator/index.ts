import BigNumber from 'bignumber.js';
import { UseFormReturn } from 'react-hook-form';
import { TradeTPSLCalculatorFormFieldValues } from './schema';
import { useTPSLValuesChangeCallback } from './useTPSLValuesChangeCallback';
import { Paths } from 'type-fest';

export interface UseTradeTPSLCalculatorParams<
  T extends
    TradeTPSLCalculatorFormFieldValues = TradeTPSLCalculatorFormFieldValues,
> {
  form: UseFormReturn<T>;
  customFormatter: {
    [key in Paths<TradeTPSLCalculatorFormFieldValues>]?: (
      value: BigNumber,
    ) => string;
  };
  tpslConfig: {
    entryPriceInUSD: string;
    payAmountInUSD: string;
    isLongOrder: boolean;
    leverage: number;
  };
}

export function useTradeTPSLCalculator<
  T extends
    TradeTPSLCalculatorFormFieldValues = TradeTPSLCalculatorFormFieldValues,
>({ form, customFormatter, tpslConfig }: UseTradeTPSLCalculatorParams<T>) {
  const handlers = useTPSLValuesChangeCallback({
    form: form as UseFormReturn<TradeTPSLCalculatorFormFieldValues>,
    customFormatter,
    tpslConfig,
  });

  return handlers;
}
