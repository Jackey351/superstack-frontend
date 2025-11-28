import { useEffect } from 'react';
import { TokenChain, TokenView, TradeAction, TradeIntent } from '../../types';
import { IOrderServiceContext } from '../../types';
import { usePrevious } from 'react-use';
import { isValidNumber } from '@/lib/isValidNumber';

export function useMonitorPerpsLevarageChange(
  payToken: TokenView,
  receiveToken: TokenView,
  tradeAction: TradeAction,
  calculator: IOrderServiceContext['calculator'],
  form: IOrderServiceContext['form'],
) {
  const token = payToken.isBaseToken ? receiveToken : payToken;
  const leverage = token.leverage;
  const prevLeverage = usePrevious(leverage);
  const payAmountInNative = form.watch('core.pay.amountInNative');

  useEffect(() => {
    if (
      payToken.chain !== TokenChain.HyperPerps ||
      receiveToken.chain !== TokenChain.HyperPerps
    ) {
      return;
    }
    if (token.maxLeverage < 1 || token.leverage < 1) {
      return;
    }
    if (leverage !== prevLeverage && isValidNumber(payAmountInNative)) {
      if (tradeAction.intent === TradeIntent.Open) {
        calculator.reCalculate({ basedBy: 'payAmountInUSD' });
      } else {
        calculator.reCalculate({ basedBy: 'payAmountInPercentageOfBalance' });
      }
      calculator.reCalculate();
    }
  }, [
    calculator,
    leverage,
    payToken.chain,
    prevLeverage,
    receiveToken.chain,
    token,
    tradeAction.intent,
    payAmountInNative,
  ]);
}
