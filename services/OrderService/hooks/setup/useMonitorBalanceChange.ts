import { useEffect, useRef } from 'react';
import { IOrderServiceContext, TradeAction, TradeIntent } from '../../types';
import { isValidNumber } from '@/lib/isValidNumber';
import { usePrevious } from 'react-use';

export function useMonitorBalanceChange({
  tradeAction,
  calculator,
  payToken,
  form,
}: {
  tradeAction: TradeAction;
  form: IOrderServiceContext['form'];
  calculator: IOrderServiceContext['calculator'];
  payToken: IOrderServiceContext['payToken'];
}) {
  const payAmountInNative = form.watch('core.pay.amountInNative');
  const payBalanceInNative = payToken.balanceInNative;
  const prevPayBalanceInNative = usePrevious(payBalanceInNative);
  const calculatorRef = useRef(calculator);
  const tradeActionRef = useRef(tradeAction);

  useEffect(() => {
    calculatorRef.current = calculator;
    tradeActionRef.current = tradeAction;
  }, [calculator, tradeAction, payToken]);
  useEffect(() => {
    if (
      payBalanceInNative !== prevPayBalanceInNative &&
      isValidNumber(payBalanceInNative) &&
      isValidNumber(payAmountInNative)
    ) {
      if (tradeActionRef.current.intent === TradeIntent.Open) {
        calculatorRef.current.reCalculate({ basedBy: 'payAmountInUSD' });
      } else {
        calculatorRef.current.reCalculate({
          basedBy: 'payAmountInPercentageOfBalance',
        });
      }
    }
  }, [payBalanceInNative, prevPayBalanceInNative, payAmountInNative]);
}
