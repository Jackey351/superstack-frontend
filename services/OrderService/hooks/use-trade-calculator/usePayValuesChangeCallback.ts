import BigNumber from 'bignumber.js';
import { useCallback } from 'react';
import { useGetValues } from './useGetValues';
import { UseTradeCalculatorParams } from '.';
import { usePrices } from './usePrices';
import { setValues } from './useSetValues';

export function usePayValuesChangeCallback(params: UseTradeCalculatorParams) {
  const { getValuesByPayAmountInUSD, reCalculate } = useGetValues(params);
  const { getPayPriceInUSD } = usePrices(params);
  const form = params.form;

  const handlePayAmountInUSDChange = useCallback(
    ({ value }: { value: string }) => {
      form.setValue('core.pay.amountInUSD', value);

      if (value === '' || Number(value) === 0) {
        form.setValue('core.pay.amountInPercentageOfBalance', '0');
        form.setValue('core.pay.marginInPercentageOfBalance', '0');
        return;
      }

      const payAmountInNative = new BigNumber(value)
        .div(getPayPriceInUSD())
        .toString();
      const values = getValuesByPayAmountInUSD({
        payAmountInNative: payAmountInNative.toString(),
        trigger: 'handlePayAmountInUSDChange',
        triggerValue: value,
      });
      setValues(form, values, 'core.pay.amountInUSD');
    },
    [form, getValuesByPayAmountInUSD, getPayPriceInUSD],
  );
  const handlePayAmountInNativeChange = useCallback(
    ({ value }: { value: string }) => {
      form.setValue('core.pay.amountInNative', value);

      if (value === '' || Number(value) === 0) {
        form.setValue('core.pay.amountInPercentageOfBalance', '0');
        form.setValue('core.pay.marginInPercentageOfBalance', '0');
        return;
      }

      const values = getValuesByPayAmountInUSD({
        payAmountInNative: value,
        trigger: 'handlePayAmountInNativeChange',
        triggerValue: value,
      });
      setValues(form, values, 'core.pay.amountInNative');
    },
    [form, getValuesByPayAmountInUSD],
  );
  const handlePayMarginInNativeChange = useCallback(
    ({ value }: { value: string }) => {
      form.setValue('core.pay.marginInNative', value);

      if (value === '' || Number(value) === 0) {
        form.setValue('core.pay.amountInPercentageOfBalance', '0');
        form.setValue('core.pay.marginInPercentageOfBalance', '0');
        return;
      }
      
      const values = getValuesByPayAmountInUSD({
        payAmountInNative: BigNumber(value).times(params.leverage).toString(),
        trigger: 'handlePayMarginInNativeChange',
        triggerValue: value,
      });
      setValues(form, values, 'core.pay.marginInNative');
    },
    [form, getValuesByPayAmountInUSD, params.leverage],
  );
  const handlePayMarginInUSDChange = useCallback(
    ({ value }: { value: string }) => {
      form.setValue('core.pay.marginInUSD', value);
      const values = getValuesByPayAmountInUSD({
        payAmountInNative: BigNumber(value)
          .times(params.leverage)
          .div(getPayPriceInUSD())
          .toString(),
        trigger: 'handlePayMarginInUSDChange',
        triggerValue: value,
      });
      setValues(form, values, 'core.pay.marginInUSD');
    },
    [form, getValuesByPayAmountInUSD, params.leverage, getPayPriceInUSD],
  );
  const handlePayAmountInPercentageOfBalanceChange = useCallback(
    ({ value }: { value: string }) => {
      form.setValue('core.pay.amountInPercentageOfBalance', value);
      const payAmountInNative = new BigNumber(value)
        .div(100)
        .times(params.payBalanceAmountInNative)
        .toString();
      const values = getValuesByPayAmountInUSD({
        payAmountInNative,
        trigger: 'handlePayAmountInPercentageOfBalanceChange',
        triggerValue: value,
      });
      setValues(form, values, 'core.pay.amountInPercentageOfBalance');
    },
    [form, getValuesByPayAmountInUSD, params.payBalanceAmountInNative],
  );
  const handlePayMarginInPercentageOfBalanceChange = useCallback(
    ({ value }: { value: string }) => {
      form.setValue('core.pay.marginInPercentageOfBalance', value);

      // TODO: remove this
      if (value === '0' || value === '' || Number(value) === 0) {
        form.setValue('core.pay.amountInUSD', '');
        form.setValue('core.receive.amountInNative', '');
        return;
      }

      const payAmountInNative = new BigNumber(value)
        .div(100)
        .times(params.payBalanceAmountInNative)
        .times(params.leverage)
        .toString();
      const values = getValuesByPayAmountInUSD({
        payAmountInNative,
        trigger: 'handlePayMarginInPercentageOfBalanceChange',
        triggerValue: value,
      });
      setValues(form, values, 'core.pay.marginInPercentageOfBalance');
    },
    [
      form,
      getValuesByPayAmountInUSD,
      params.payBalanceAmountInNative,
      params.leverage,
    ],
  );
  const handlePayPriceInUSDChange = useCallback(
    ({ value }: { value: string }) => {
      form.setValue('core.pay.priceInUSD', value);
      const values = getValuesByPayAmountInUSD({
        payAmountInNative: new BigNumber(params.payBalanceAmountInNative)
          .times(form.getValues('core.pay.amountInPercentageOfBalance'))
          .div(100)
          .toString(),
        trigger: 'handlePayPriceInUSDChange',
        triggerValue: value,
      });
      setValues(form, values, 'core.pay.priceInUSD');
    },
    [form, getValuesByPayAmountInUSD, params.payBalanceAmountInNative],
  );
  const handlePayMarketCapInUSDChange = useCallback(
    ({ value }: { value: string }) => {
      form.setValue('core.pay.marketCapInUSD', value);
      const payPriceInUSD = new BigNumber(value)
        .div(params.payMarketMarketCapInUSD ?? 1)
        .times(params.payMarketPriceInUSD)
        .toString();
      form.setValue('core.pay.priceInUSD', payPriceInUSD);
      const payAmountInNative = new BigNumber(params.payBalanceAmountInNative)
        .times(form.getValues('core.pay.amountInPercentageOfBalance'))
        .div(100)
        .toString();
      const values = getValuesByPayAmountInUSD({
        payAmountInNative,
        trigger: 'handlePayMarketCapInUSDChange',
        triggerValue: value,
      });
      setValues(form, values, 'core.pay.marketCapInUSD');
    },
    [
      form,
      getValuesByPayAmountInUSD,
      params.payBalanceAmountInNative,
      params.payMarketMarketCapInUSD,
      params.payMarketPriceInUSD,
    ],
  );
  const handlePayPriceInPercentageOfPremiumInputChange = useCallback(
    ({ value }: { value: string }) => {
      form.setValue('core.pay.priceInPercentageOfPremiumInput', value);
      const payPriceInUSD = new BigNumber(value)
        .div(100)
        .plus(1)
        .times(params.payMarketPriceInUSD)
        .toString();
      form.setValue('core.pay.priceInUSD', payPriceInUSD);
      const payAmountInNative = new BigNumber(params.payBalanceAmountInNative)
        .times(form.getValues('core.pay.amountInPercentageOfBalance'))
        .div(100)
        .toString();
      const values = getValuesByPayAmountInUSD({
        payAmountInNative,
        trigger: 'handlePayPriceInPercentageOfPremiumInputChange',
        triggerValue: value,
      });
      setValues(form, values, 'core.pay.priceInPercentageOfPremiumInput');
    },
    [
      form,
      getValuesByPayAmountInUSD,
      params.payBalanceAmountInNative,
      params.payMarketPriceInUSD,
    ],
  );
  const handlePayPriceInPercentageOfPremiumSliderChange = useCallback(
    ({ value }: { value: string }) => {
      form.setValue('core.pay.priceInPercentageOfPremiumSlider', value);
      const payPriceInUSD = new BigNumber(value)
        .div(100)
        .plus(1)
        .times(params.payMarketPriceInUSD)
        .toString();
      form.setValue('core.pay.priceInUSD', payPriceInUSD);
      const payAmountInNative = new BigNumber(params.payBalanceAmountInNative)
        .times(form.getValues('core.pay.amountInPercentageOfBalance'))
        .div(100)
        .toString();
      const values = getValuesByPayAmountInUSD({
        payAmountInNative,
        trigger: 'handlePayPriceInPercentageOfPremiumSliderChange',
        triggerValue: value,
      });
      setValues(form, values, 'core.pay.priceInPercentageOfPremiumSlider');
    },
    [
      form,
      getValuesByPayAmountInUSD,
      params.payBalanceAmountInNative,
      params.payMarketPriceInUSD,
    ],
  );

  return {
    handlePayMarginInNativeChange,
    handlePayMarginInUSDChange,
    handlePayAmountInUSDChange,
    handlePayAmountInNativeChange,
    handlePayAmountInPercentageOfBalanceChange,
    handlePayMarginInPercentageOfBalanceChange,
    handlePayPriceInUSDChange,
    handlePayMarketCapInUSDChange,
    handlePayPriceInPercentageOfPremiumInputChange,
    handlePayPriceInPercentageOfPremiumSliderChange,
    reCalculate,
  };
}
