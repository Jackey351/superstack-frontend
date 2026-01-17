import { useCallback, useEffect, useRef } from 'react';
import BigNumber from 'bignumber.js';
import { useTradeCalculator } from '@/services/OrderService/hooks/use-trade-calculator';
import { TransferableToken } from './useTokenList';
import { UseFormReturn } from 'react-hook-form';
import { swapSchema } from './schema';
import { z } from 'zod';

export function useFormHandlers({
  calculator,
  selectedToken,
  form,
}: {
  calculator: ReturnType<typeof useTradeCalculator>;
  selectedToken: TransferableToken | null;
  form: UseFormReturn<z.infer<typeof swapSchema>>;
}) {
  const payMethod = form.watch('amountMethod');
  const calculatorRef = useRef(calculator);

  const handlePayInputChange = useCallback(
    (value: string) => {
      if (payMethod === 'usd') {
        calculator.handlePayAmountInUSDChange({
          value,
        });
      } else {
        calculator.handlePayAmountInNativeChange({
          value,
        });
      }
    },
    [calculator, payMethod],
  );
  const handleSwitchPayMethod = useCallback(
    (e: React.MouseEvent) => {
      e.preventDefault();
      e.stopPropagation();
      form.setValue('amountMethod', payMethod === 'usd' ? 'native' : 'usd');
    },
    [payMethod, form],
  );
  const handlePayQuickAmountClick = useCallback(
    (e: React.MouseEvent, amount: 'half' | 'max') => {
      e.preventDefault();
      e.stopPropagation();
      let payAmount =
        payMethod === 'usd'
          ? (selectedToken?.withdrawableAmountInUSD ?? '0')
          : (selectedToken?.withdrawableAmountInNative ?? '0');
      if (amount === 'half') {
        payAmount = BigNumber(payAmount).div(2).toString();
      }
      handlePayInputChange(payAmount);
    },
    [handlePayInputChange, payMethod, selectedToken],
  );

  useEffect(() => {
    calculatorRef.current = calculator;
  }, [calculator]);

  return {
    handlePayInputChange,
    handlePayQuickAmountClick,
    handleSwitchPayMethod,
  };
}
