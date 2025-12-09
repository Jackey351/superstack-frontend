import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { defaultValues, orderSchema } from '../formSchema';
import { useTradeCalculator } from './useTradeCalculator';
import { TokenView, TradeAction, OrderType } from '../types';

export function useFormAndCalculator({
  source,
  payToken,
  receiveToken,
  tradeAction,
  orderType,
  tpsl,
}: {
  source: string;
  payToken: TokenView;
  receiveToken: TokenView;
  tradeAction: TradeAction;
  orderType: OrderType;
  tpsl?: {
    entryPriceInUSD?: string;
    positionAmountInUSD?: string;
  };
}) {
  const form = useForm<z.infer<typeof orderSchema>>({
    resolver: zodResolver(orderSchema),
    defaultValues: defaultValues,
  });
  // const isDefaultPriceSetRef = useRef(false);
  // const isDefaultTPSLPriceSetRef = useRef(false);

  const calculator = useTradeCalculator({
    source,
    orderType,
    tradeAction,
    payToken,
    receiveToken,
    form,
    tpsl,
  });

  // useEffect(() => {
  //   const values = form.getValues();
  //   if (buyType === TradeDirection.BUY) {
  //     if (shouldSwitchPriceFieldNameWhenSell) {
  //       form.reset({
  //         ...defaultValues,
  //         buyType: TradeDirection.BUY,
  //         orderType: values.orderType,
  //         usePercentage: false,
  //         receivePriceInUSD: values.payPriceInUSD,
  //         receiveMarketCapInUSD: values.payMarketCapInUSD,
  //         receivePriceInPercentOfPremiumInput:
  //           values.payPriceInPercentOfPremiumInput,
  //         receivePriceInPercentOfPremiumSlider:
  //           values.payPriceInPercentOfPremiumSlider,
  //       });
  //     } else {
  //       form.reset({
  //         ...values,
  //         ...DEFAULT_TRADE_TPSL_VALUES,
  //       });
  //     }
  //   } else {
  //     if (shouldSwitchPriceFieldNameWhenSell) {
  //       form.reset({
  //         ...defaultValues,
  //         buyType: TradeDirection.SELL,
  //         orderType: values.orderType,
  //         usePercentage: true,
  //         payMethod: 'native',
  //         payPriceInUSD: values.receivePriceInUSD,
  //         payMarketCapInUSD: values.receiveMarketCapInUSD,
  //         payPriceInPercentOfPremiumInput:
  //           values.receivePriceInPercentOfPremiumInput,
  //         payPriceInPercentOfPremiumSlider:
  //           values.receivePriceInPercentOfPremiumSlider,
  //       });
  //     } else {
  //       form.reset({
  //         ...values,
  //         ...DEFAULT_TRADE_TPSL_VALUES,
  //       });
  //     }
  //   }
  // }, [buyType, form, shouldSwitchPriceFieldNameWhenSell]);
  // useEffect(() => {
  //   if (buyType === TradeDirection.BUY) {
  //     form.setValue('payPriceInUSD', payToken.currentPriceInUSD);
  //     if (
  //       isValidNumber(payToken.currentPriceInUSD) &&
  //       isValidNumber(receiveToken.currentPriceInUSD) &&
  //       BigNumber(payToken.currentPriceInUSD).isGreaterThan(0) &&
  //       BigNumber(receiveToken.currentPriceInUSD).isGreaterThan(0) &&
  //       !isDefaultPriceSetRef.current
  //     ) {
  //       isDefaultPriceSetRef.current = true;
  //       form.setValue('receivePriceInUSD', receiveToken.currentPriceInUSD);
  //       form.setValue(
  //         'receiveMarketCapInUSD',
  //         receiveToken.currentMarketCapInUSD,
  //       );
  //     }
  //   } else {
  //     if (shouldSwitchPriceFieldNameWhenSell) {
  //       form.setValue('receivePriceInUSD', receiveToken.currentPriceInUSD);
  //       form.setValue(
  //         'receiveMarketCapInUSD',
  //         receiveToken.currentMarketCapInUSD,
  //       );
  //     } else {
  //       form.setValue('payPriceInUSD', payToken.currentPriceInUSD);
  //       form.setValue('payMarketCapInUSD', payToken.currentMarketCapInUSD);
  //     }
  //   }
  // }, [
  //   buyType,
  //   form,
  //   payToken.currentMarketCapInUSD,
  //   payToken.currentPriceInUSD,
  //   receiveToken.currentMarketCapInUSD,
  //   receiveToken.currentPriceInUSD,
  //   shouldSwitchPriceFieldNameWhenSell,
  // ]);
  // useEffect(() => {
  //   const receivePriceInUSD = form.getValues('receivePriceInUSD');
  //   if (isDefaultTPSLPriceSetRef.current || !isValidNumber(receivePriceInUSD)) {
  //     return;
  //   }
  //   isDefaultTPSLPriceSetRef.current = true;
  //   calculator.handleGainPricePercentChange('0');
  //   calculator.handleTakeProfitPriceChange(receivePriceInUSD);
  //   calculator.handleLossPricePercentChange('0');
  //   calculator.handleStopLossPriceChange(receivePriceInUSD);
  // }, [calculator, form]);

  return {
    form,
    calculator,
  };
}
