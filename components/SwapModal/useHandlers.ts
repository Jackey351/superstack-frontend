import { useCallback, useEffect, useRef, useState } from 'react';
import BigNumber from 'bignumber.js';
import { AccountToken } from '../ActiveWallet/context/useAccountTokenList';
import { useTradeCalculator } from '@/services/OrderService/hooks/use-trade-calculator';

export function useHandlers({
  calculator,
  selectedPayToken,
  selectedReceiveToken,
}: {
  calculator: ReturnType<typeof useTradeCalculator>;
  selectedPayToken: AccountToken | null;
  selectedReceiveToken: AccountToken | null;
}) {
  const [payMethod, setPayMethod] = useState<'usd' | 'native'>('native');
  const [receiveMethod, setReceiveMethod] = useState<'usd' | 'native'>(
    'native',
  );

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
  const handleReceiveInputChange = useCallback(
    (value: string) => {
      if (receiveMethod === 'usd') {
        calculator.handleReceiveAmountInUSDChange({
          value,
        });
      } else {
        calculator.handleReceiveAmountInNativeChange({
          value,
        });
      }
    },
    [calculator, receiveMethod],
  );
  const handleSwitchPayMethod = useCallback(
    (e: React.MouseEvent) => {
      e.preventDefault();
      e.stopPropagation();
      setPayMethod(payMethod === 'usd' ? 'native' : 'usd');
    },
    [payMethod],
  );
  const handleSwitchReceiveMethod = useCallback(
    (e: React.MouseEvent) => {
      e.preventDefault();
      e.stopPropagation();
      setReceiveMethod(receiveMethod === 'usd' ? 'native' : 'usd');
    },
    [receiveMethod],
  );
  const handlePayQuickAmountClick = useCallback(
    (e: React.MouseEvent, amount: 'half' | 'max') => {
      e.preventDefault();
      e.stopPropagation();
      let payAmount =
        selectedPayToken?.withdrawable !== undefined &&
        selectedPayToken?.displayWithdrawableAmount !== undefined
          ? payMethod === 'usd'
            ? (selectedPayToken.withdrawable ?? '0')
            : (selectedPayToken.displayWithdrawableAmount ?? '0')
          : payMethod === 'usd'
            ? (selectedPayToken?.amountUSD ?? '0')
            : (selectedPayToken?.displayAmount ?? '0');
      if (amount === 'half') {
        payAmount = BigNumber(payAmount).div(2).toString();
      }
      handlePayInputChange(payAmount);
    },
    [handlePayInputChange, payMethod, selectedPayToken],
  );
  const handleReceiveQuickAmountClick = useCallback(
    (e: React.MouseEvent, amount: 'half' | 'max') => {
      e.preventDefault();
      e.stopPropagation();
      let receiveAmount =
        receiveMethod === 'usd'
          ? (selectedReceiveToken?.amountUSD ?? '0')
          : (selectedReceiveToken?.displayAmount ?? '0');
      if (amount === 'half') {
        receiveAmount = BigNumber(receiveAmount).div(2).toString();
      }
      handleReceiveInputChange(receiveAmount);
    },
    [handleReceiveInputChange, receiveMethod, selectedReceiveToken],
  );

  useEffect(() => {
    calculatorRef.current = calculator;
  }, [calculator]);

  return {
    payMethod,
    receiveMethod,
    handlePayInputChange,
    handleReceiveInputChange,
    handlePayQuickAmountClick,
    handleReceiveQuickAmountClick,
    handleSwitchPayMethod,
    handleSwitchReceiveMethod,
  };
}
