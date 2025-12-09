import BigNumber from 'bignumber.js';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { UseFormReturn } from 'react-hook-form';
import { TradeCalculatorFormFieldValues } from './schema';
import { usePayValuesChangeCallback } from './usePayValuesChangeCallback';
import { useReceiveValuesChangeCallback } from './useReceiveValuesChangeCallback';
import { Paths } from 'type-fest';
import { OrderType } from '@/services/OrderService/types';

export interface UseTradeCalculatorParams<
  T extends TradeCalculatorFormFieldValues = TradeCalculatorFormFieldValues,
> {
  tokenId: string;
  source: string;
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

export interface ReduceOnlyMode {
  enabled: boolean;
  capInUSD: BigNumber | null;
  hasOppositePosition: boolean;
}

export function useTradeCalculator<
  T extends TradeCalculatorFormFieldValues = TradeCalculatorFormFieldValues,
>(params: UseTradeCalculatorParams<T>) {
  // Internal state for reduce-only mode
  const [reduceOnlyMode, setReduceOnlyMode] = useState<ReduceOnlyMode>({
    enabled: false,
    capInUSD: null,
    hasOppositePosition: false,
  });

  // Calculate effective balance based on reduce-only mode
  const effectivePayBalanceInNative = useMemo(() => {
    console.log('reduceOnlyMode: ', reduceOnlyMode, params);
    if (reduceOnlyMode.enabled) {
      if (reduceOnlyMode.hasOppositePosition && reduceOnlyMode.capInUSD) {
        // Has opposite position: use cap as effective balance
        // Cap is position size in USD, need to convert to margin (collateral)
        // effectiveMargin = cap / price / leverage
        const effectiveMargin = reduceOnlyMode.capInUSD
          .div(params.payMarketPriceInUSD)
          .div(params.leverage)
          .toString();
        return effectiveMargin;
      } else {
        // No opposite position: use very small balance so any input maxes out slider
        return '0.000001';
      }
    }
    return params.payBalanceAmountInNative;
  }, [
    reduceOnlyMode,
    params.payBalanceAmountInNative,
    params.payMarketPriceInUSD,
    params.leverage,
    params,
  ]);

  // Create params with effective balance
  const effectiveParams = useMemo(() => {
    const effective = {
      ...params,
      payBalanceAmountInNative: effectivePayBalanceInNative,
    };
    return effective;
  }, [params, effectivePayBalanceInNative]);

  const payValuesChangeCallback = usePayValuesChangeCallback(
    effectiveParams as UseTradeCalculatorParams,
  );
  const recalculateFromFieldValue = useReceiveValuesChangeCallback(
    effectiveParams as UseTradeCalculatorParams,
  );

  // Handler to update reduce-only mode
  const updateReduceOnlyMode = useCallback(
    ({
      enabled,
      capInUSD,
      hasOppositePosition,
    }: {
      enabled: boolean;
      capInUSD: BigNumber | null;
      hasOppositePosition: boolean;
    }) => {
      const prevMode = reduceOnlyMode;
      setReduceOnlyMode({ enabled, capInUSD, hasOppositePosition });

      const form = params.form as UseFormReturn<TradeCalculatorFormFieldValues>;

      // Only update when turning ON reduce-only (not on subsequent updates)
      if (enabled && !prevMode.enabled) {
        if (!hasOppositePosition) {
          // No opposite position: reset to 0 and recalculate all fields
          payValuesChangeCallback.handlePayAmountInUSDChange?.({ value: '0' });
        } else if (capInUSD) {
          // Has opposite position: clamp if needed
          const currentPayAmountInUSD = new BigNumber(
            (form.getValues('core.pay.amountInUSD') as string) || '0',
          );

          if (currentPayAmountInUSD.gt(capInUSD)) {
            // Clamp to cap and recalculate all fields
            payValuesChangeCallback.handlePayAmountInUSDChange?.({
              value: capInUSD.toString(),
            });
          }
          // If value is already under cap, useEffect will handle recalculation
        }
      }
    },
    [params.form, payValuesChangeCallback, reduceOnlyMode],
  );

  // Recalculate whenever reduce-only mode changes (after state update)
  const prevReduceOnlyEnabledRef = useRef(reduceOnlyMode.enabled);
  useEffect(() => {
    const changed = prevReduceOnlyEnabledRef.current !== reduceOnlyMode.enabled;
    prevReduceOnlyEnabledRef.current = reduceOnlyMode.enabled;

    if (changed) {
      // Recalculate to adjust slider and percentages based on new effective balance
      payValuesChangeCallback.reCalculate?.({
        basedBy: 'payAmountInUSD',
      });
    }
  }, [reduceOnlyMode.enabled, payValuesChangeCallback]);

  return {
    ...payValuesChangeCallback,
    ...recalculateFromFieldValue,
    updateReduceOnlyMode,
  };
}
