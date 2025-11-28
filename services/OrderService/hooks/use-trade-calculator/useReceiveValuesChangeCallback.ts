import BigNumber from 'bignumber.js';
import { useCallback } from 'react';
import { useGetValues } from './useGetValues';
import { usePrices } from './usePrices';
import { UseTradeCalculatorParams } from '.';
import { setValues } from './useSetValues';

export function useReceiveValuesChangeCallback(
  params: UseTradeCalculatorParams,
) {
  const { getReceivePriceInUSD } = usePrices(params);
  const { getValuesByReceiveAmountInUSD, reCalculate } = useGetValues(params);
  const { form } = params;

  const handleReceiveAmountInNativeChange = useCallback(
    ({ value }: { value: string }) => {
      form.setValue('core.receive.amountInNative', value);
      const values = getValuesByReceiveAmountInUSD({
        receiveAmountInNative: value,
        trigger: 'handleReceiveAmountInNativeChange',
        triggerValue: value,
      });
      setValues(form, values, 'core.receive.amountInNative');
    },
    [form, getValuesByReceiveAmountInUSD],
  );
  const handleReceiveAmountInUSDChange = useCallback(
    ({ value }: { value: string }) => {
      form.setValue('core.receive.amountInUSD', value);
      const receiveAmountInNative = new BigNumber(value)
        .div(getReceivePriceInUSD())
        .toString();
      const values = getValuesByReceiveAmountInUSD({
        receiveAmountInNative,
        trigger: 'handleReceiveAmountInUSDChange',
        triggerValue: value,
      });
      setValues(form, values, 'core.receive.amountInUSD');
    },
    [form, getValuesByReceiveAmountInUSD, getReceivePriceInUSD],
  );
  const handleReceiveAmountInPercentageOfBalanceChange = useCallback(
    ({ value }: { value: string }) => {
      form.setValue('core.receive.amountInPercentageOfBalance', value);
      const values = getValuesByReceiveAmountInUSD({
        receiveAmountInNative: new BigNumber(
          params.receiveBalanceAmountInNative,
        )
          .times(value)
          .div(100)
          .toString(),
        trigger: 'handleReceiveAmountInPercentageOfBalanceChange',
        triggerValue: value,
      });
      setValues(form, values, 'core.receive.amountInPercentageOfBalance');
    },
    [form, getValuesByReceiveAmountInUSD, params.receiveBalanceAmountInNative],
  );
  const handleReceivePriceInUSDChange = useCallback(
    ({
      value,
      basedBy = 'payAmountInPercentageOfBalance',
    }: {
      value: string;
      basedBy?:
        | 'payAmountInPercentageOfBalance'
        | 'payAmountInUSD'
        | 'receiveAmountInNative';
    }) => {
      form.setValue('core.receive.priceInUSD', value);
      reCalculate({
        basedBy,
        trigger: 'handleReceivePriceInUSDChange',
        triggerValue: value,
      });
    },
    [form, reCalculate],
  );
  const handleReceiveMarketCapInUSDChange = useCallback(
    ({ value }: { value: string }) => {
      form.setValue('core.receive.marketCapInUSD', value);
      const receivePriceInUSD = new BigNumber(value)
        .div(params.receiveMarketMarketCapInUSD ?? 1)
        .times(params.receiveMarketPriceInUSD)
        .toString();
      form.setValue('core.receive.priceInUSD', receivePriceInUSD);
      reCalculate({
        basedBy: 'payAmountInPercentageOfBalance',
        trigger: 'handleReceiveMarketCapInUSDChange',
        triggerValue: value,
      });
    },
    [
      form,
      params.receiveMarketMarketCapInUSD,
      params.receiveMarketPriceInUSD,
      reCalculate,
    ],
  );
  const handleReceivePriceInPercentageOfPremiumInputChange = useCallback(
    ({ value }: { value: string }) => {
      form.setValue('core.receive.priceInPercentageOfPremiumInput', value);
      const receivePriceInUSD = new BigNumber(value)
        .div(100)
        .plus(1)
        .times(params.receiveMarketPriceInUSD)
        .toString();
      form.setValue('core.receive.priceInUSD', receivePriceInUSD);
      reCalculate({
        basedBy: 'payAmountInPercentageOfBalance',
        trigger: 'handleReceivePriceInPercentageOfPremiumInputChange',
        triggerValue: value,
      });
    },
    [form, params.receiveMarketPriceInUSD, reCalculate],
  );
  const handleReceivePriceInPercentageOfPremiumSliderChange = useCallback(
    ({ value }: { value: string }) => {
      form.setValue('core.receive.priceInPercentageOfPremiumSlider', value);
      const receivePriceInUSD = new BigNumber(value)
        .div(100)
        .plus(1)
        .times(params.receiveMarketPriceInUSD)
        .toString();
      form.setValue('core.receive.priceInUSD', receivePriceInUSD);
      reCalculate({
        basedBy: 'payAmountInPercentageOfBalance',
        trigger: 'handleReceivePriceInPercentageOfPremiumSliderChange',
        triggerValue: value,
      });
    },
    [form, params.receiveMarketPriceInUSD, reCalculate],
  );

  return {
    handleReceiveAmountInNativeChange,
    handleReceiveAmountInPercentageOfBalanceChange,
    handleReceivePriceInUSDChange,
    handleReceiveMarketCapInUSDChange,
    handleReceivePriceInPercentageOfPremiumInputChange,
    handleReceivePriceInPercentageOfPremiumSliderChange,
    handleReceiveAmountInUSDChange,
  };
}
