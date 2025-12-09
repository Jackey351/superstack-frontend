import BigNumber from 'bignumber.js';
import { useCallback } from 'react';
import { useFormat } from './useFormat';
import { useSearchParams } from 'next/navigation';
import { UseTradeCalculatorParams } from '.';
import { usePrices } from './usePrices';
import { omit } from 'lodash-es';
import { setValues } from './useSetValues';

export function useGetValues(config: UseTradeCalculatorParams) {
  const searchParams = useSearchParams();
  const isDryRun = !!searchParams.get('dryRun');
  const isDev = process.env.NODE_ENV === 'development';
  const {
    getPayPriceInUSD,
    getReceivePriceInUSD,
    getPayMarketCapInUSD,
    getReceiveMarketCapInUSD,
  } = usePrices(config);
  const {
    leverage: leverageString,
    payBalanceAmountInNative,
    payDecimals,
    payMarketPriceInUSD,
    receiveBalanceAmountInNative,
    receiveMarketPriceInUSD,
    receiveDecimals,
    customFormatter,
    form,
  } = config;
  const { formatValues } = useFormat({
    payDecimals,
    receiveDecimals,
    customFormatter,
  });

  const getValuesByPayAmountInUSD = useCallback(
    (params: {
      payAmountInNative: string;
      trigger: string;
      triggerValue: string;
    }) => {
      const leverage = new BigNumber(leverageString);
      const payAmountInNative = new BigNumber(params.payAmountInNative);
      const payMarginInNative = payAmountInNative.div(leverage);
      const payMarginInUSD = payMarginInNative.times(getPayPriceInUSD());
      const payAmountInUSD = payAmountInNative.times(getPayPriceInUSD());
      const payAmountInNativeDecimals = payAmountInNative.multipliedBy(
        10 ** payDecimals,
      );
      const payAmountInPercentOfBalance = payAmountInNative
        .div(payBalanceAmountInNative)
        .times(100);
      const payMarginInPercentOfBalance =
        payAmountInPercentOfBalance.div(leverage);
      const payPriceInPercentOfPremium = getPayPriceInUSD()
        .minus(payMarketPriceInUSD)
        .div(payMarketPriceInUSD)
        .times(100);

      const receiveAmountInUSD = new BigNumber(payAmountInUSD);
      const receiveAmountInNative = receiveAmountInUSD.div(
        getReceivePriceInUSD(),
      );
      const receiveAmountInNativeDecimals = receiveAmountInNative.multipliedBy(
        10 ** receiveDecimals,
      );
      const receivePriceInPercentOfPremium = getReceivePriceInUSD()
        .minus(receiveMarketPriceInUSD)
        .div(receiveMarketPriceInUSD)
        .times(100);
      const receiveAmountInPercentOfBalance = receiveAmountInNative
        .div(receiveBalanceAmountInNative)
        .times(100);

      const values = formatValues({
        payMarginInNative,
        payMarginInUSD,
        payAmountInUSD,
        payAmountInNative,
        payAmountInNativeDecimals,
        payAmountInPercentOfBalance,
        payMarginInPercentOfBalance,
        payPriceInUSD: getPayPriceInUSD(),
        payMarketCapInUSD: getPayMarketCapInUSD(),
        payPriceInPercentOfPremiumInput: payPriceInPercentOfPremium,
        payPriceInPercentOfPremiumSlider: payPriceInPercentOfPremium,
        receiveAmountInUSD,
        receiveAmountInNative,
        receiveAmountInPercentOfBalance,
        receiveAmountInNativeDecimals,
        receivePriceInUSD: getReceivePriceInUSD(),
        receiveMarketCapInUSD: getReceiveMarketCapInUSD(),
        receivePriceInPercentOfPremiumInput: receivePriceInPercentOfPremium,
        receivePriceInPercentOfPremiumSlider: receivePriceInPercentOfPremium,
      });

      const result = {
        core: {
          pay: {
            marginInNative: values.payMarginInNative,
            marginInUSD: values.payMarginInUSD,
            marginInPercentageOfBalance: values.payMarginInPercentOfBalance,
            amountInNative: values.payAmountInNative,
            amountInNativeDecimals: values.payAmountInNativeDecimals,
            amountInUSD: values.payAmountInUSD,
            amountInPercentageOfBalance: values.payAmountInPercentOfBalance,
            priceInUSD: values.payPriceInUSD,
            marketCapInUSD: values.payMarketCapInUSD,
            priceInPercentageOfPremiumInput:
              values.payPriceInPercentOfPremiumInput,
            priceInPercentageOfPremiumSlider:
              values.payPriceInPercentOfPremiumSlider,
          },
          receive: {
            amountInNative: values.receiveAmountInNative,
            amountInNativeDecimals: values.receiveAmountInNativeDecimals,
            amountInUSD: values.receiveAmountInUSD,
            amountInPercentageOfBalance: values.receiveAmountInPercentOfBalance,
            priceInUSD: values.receivePriceInUSD,
            marketCapInUSD: values.receiveMarketCapInUSD,
            priceInPercentageOfPremiumInput:
              values.receivePriceInPercentOfPremiumInput,
            priceInPercentageOfPremiumSlider:
              values.receivePriceInPercentOfPremiumSlider,
          },
        },
      };

      if (isDev || isDryRun) {
        const styles = 'color: white; background-color: gray; padding: 5px;';
        console.group();
        console.log(`%cConfig [${config.source}] [${config.tokenId}]`, styles);
        console.table(omit(config, ['customFormatter', 'form']));
        console.log(`%cParams [${config.source}] [${config.tokenId}]`, styles);
        console.table(params);
        console.log(`%cPrices [${config.source}] [${config.tokenId}]`, styles);
        console.table({
          getPayPriceInUSD: getPayPriceInUSD().toString(),
          getPayMarketCapInUSD: getPayMarketCapInUSD().toString(),
          getReceivePriceInUSD: getReceivePriceInUSD().toString(),
          getReceiveMarketCapInUSD: getReceiveMarketCapInUSD().toString(),
        });
        console.log(
          `%cPay Values [${config.source}] [${config.tokenId}]`,
          styles,
        );
        console.table(result.core.pay);
        console.log(
          `%cReceive Values [${config.source}] [${config.tokenId}]`,
          styles,
        );
        console.table(result.core.receive);
        console.groupEnd();
      }

      return result;
    },
    [
      formatValues,
      getPayMarketCapInUSD,
      getPayPriceInUSD,
      getReceiveMarketCapInUSD,
      getReceivePriceInUSD,
      isDev,
      isDryRun,
      leverageString,
      config,
      payBalanceAmountInNative,
      payDecimals,
      payMarketPriceInUSD,
      receiveBalanceAmountInNative,
      receiveDecimals,
      receiveMarketPriceInUSD,
    ],
  );

  const getValuesByReceiveAmountInUSD = useCallback(
    (params: {
      receiveAmountInNative: string;
      trigger: string;
      triggerValue: string;
    }) => {
      const receiveAmountInUSD = new BigNumber(
        params.receiveAmountInNative,
      ).times(getReceivePriceInUSD());
      const payAmountInNative = receiveAmountInUSD.div(getPayPriceInUSD());
      return getValuesByPayAmountInUSD({
        payAmountInNative: payAmountInNative.toString(),
        trigger: params.trigger,
        triggerValue: params.triggerValue,
      });
    },
    [getValuesByPayAmountInUSD, getPayPriceInUSD, getReceivePriceInUSD],
  );

  const reCalculate = useCallback(
    (
      {
        basedBy,
        trigger,
        triggerValue,
      }: {
        basedBy:
          | 'payAmountInPercentageOfBalance'
          | 'payAmountInUSD'
          | 'receiveAmountInNative';
        trigger?: string;
        triggerValue?: string;
      } = { basedBy: 'payAmountInPercentageOfBalance' },
    ) => {
      let payAmountInNative = new BigNumber(config.payBalanceAmountInNative)
        .times(form.getValues('core.pay.amountInPercentageOfBalance'))
        .div(100)
        .toString();
      if (basedBy === 'payAmountInUSD') {
        payAmountInNative = new BigNumber(
          form.getValues('core.pay.amountInUSD'),
        )
          .div(getPayPriceInUSD())
          .toString();
      }
      if (basedBy === 'receiveAmountInNative') {
        payAmountInNative = new BigNumber(
          form.getValues('core.receive.amountInNative'),
        )
          .times(getReceivePriceInUSD())
          .div(getPayPriceInUSD())
          .toString();
      }
      const values = getValuesByPayAmountInUSD({
        payAmountInNative,
        trigger: trigger ?? 'reCalculate',
        triggerValue: triggerValue ?? basedBy,
      });
      setValues(form, values, undefined);
    },
    [
      config.payBalanceAmountInNative,
      form,
      getPayPriceInUSD,
      getReceivePriceInUSD,
      getValuesByPayAmountInUSD,
    ],
  );

  return {
    getValuesByPayAmountInUSD,
    getValuesByReceiveAmountInUSD,
    reCalculate,
  };
}
