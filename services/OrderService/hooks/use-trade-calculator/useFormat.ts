import { useCallback } from 'react';
import { USD_DECIMALS } from '@/constants';
import { TradeCalculatorFormFieldValues } from './schema';
import BigNumber from 'bignumber.js';
import { Paths } from 'type-fest';

interface FormatValuesParams {
  payMarginInNative: string;
  payMarginInUSD: string;
  payAmountInUSD: string;
  payAmountInNative: string;
  payAmountInNativeDecimals: string;
  payAmountInPercentOfBalance: string;
  payMarginInPercentOfBalance: string;
  payPriceInUSD: string;
  payMarketCapInUSD: string;
  payPriceInPercentOfPremiumInput: string;
  payPriceInPercentOfPremiumSlider: string;
  receiveAmountInUSD: string;
  receiveAmountInNative: string;
  receiveAmountInPercentOfBalance: string;
  receiveAmountInNativeDecimals: string;
  receivePriceInUSD: string;
  receiveMarketCapInUSD: string;
  receivePriceInPercentOfPremiumInput: string;
  receivePriceInPercentOfPremiumSlider: string;
}

export function useFormat({
  payDecimals,
  receiveDecimals,
  customFormatter,
}: {
  payDecimals: number;
  receiveDecimals: number;
  customFormatter: {
    [key in Paths<TradeCalculatorFormFieldValues>]?: (
      value: BigNumber,
    ) => string;
  };
}) {
  const formatValues = useCallback(
    (values: { [key in keyof FormatValuesParams]: BigNumber }) => {
      const {
        payMarginInNative,
        payMarginInUSD,
        payAmountInUSD,
        payAmountInNative,
        payAmountInNativeDecimals,
        payAmountInPercentOfBalance,
        payMarginInPercentOfBalance,
        payPriceInUSD,
        payMarketCapInUSD,
        payPriceInPercentOfPremiumInput,
        payPriceInPercentOfPremiumSlider,
        receiveAmountInUSD,
        receiveAmountInNative,
        receiveAmountInNativeDecimals,
        receivePriceInUSD,
        receiveMarketCapInUSD,
        receivePriceInPercentOfPremiumInput,
        receivePriceInPercentOfPremiumSlider,
        receiveAmountInPercentOfBalance,
      } = values;

      return {
        payMarginInNative: customFormatter?.['core.pay.marginInNative']
          ? customFormatter['core.pay.marginInNative'](payMarginInNative)
          : payMarginInNative
              .decimalPlaces(payDecimals, BigNumber.ROUND_DOWN)
              .toString(),
        payMarginInUSD: customFormatter?.['core.pay.marginInUSD']
          ? customFormatter['core.pay.marginInUSD'](payMarginInUSD)
          : payMarginInUSD
              .decimalPlaces(USD_DECIMALS, BigNumber.ROUND_DOWN)
              .toString(),
        payAmountInUSD: customFormatter?.['core.pay.amountInUSD']
          ? customFormatter['core.pay.amountInUSD'](payAmountInUSD)
          : payAmountInUSD
              .decimalPlaces(USD_DECIMALS, BigNumber.ROUND_DOWN)
              .toString(),
        payAmountInNative: customFormatter?.['core.pay.amountInNative']
          ? customFormatter['core.pay.amountInNative'](payAmountInNative)
          : payAmountInNative
              .decimalPlaces(payDecimals, BigNumber.ROUND_DOWN)
              .toString(),
        payAmountInNativeDecimals: customFormatter?.[
          'core.pay.amountInNativeDecimals'
        ]
          ? customFormatter['core.pay.amountInNativeDecimals'](
              payAmountInNativeDecimals,
            )
          : payAmountInNativeDecimals.decimalPlaces(0).toString(),
        payAmountInPercentOfBalance: customFormatter?.[
          'core.pay.amountInPercentageOfBalance'
        ]
          ? customFormatter['core.pay.amountInPercentageOfBalance'](
              payAmountInPercentOfBalance,
            )
          : payAmountInPercentOfBalance.toString(),
        payMarginInPercentOfBalance: customFormatter?.[
          'core.pay.marginInPercentageOfBalance'
        ]
          ? customFormatter['core.pay.marginInPercentageOfBalance'](
              payMarginInPercentOfBalance,
            )
          : payMarginInPercentOfBalance.toString(),
        payPriceInUSD: customFormatter?.['core.pay.priceInUSD']
          ? customFormatter['core.pay.priceInUSD'](payPriceInUSD)
          : payPriceInUSD.decimalPlaces(USD_DECIMALS).toString(),
        payMarketCapInUSD: customFormatter?.['core.pay.marketCapInUSD']
          ? customFormatter['core.pay.marketCapInUSD'](payMarketCapInUSD)
          : payMarketCapInUSD.decimalPlaces(USD_DECIMALS).toString(),
        payPriceInPercentOfPremiumInput: customFormatter?.[
          'core.pay.priceInPercentageOfPremiumInput'
        ]
          ? customFormatter['core.pay.priceInPercentageOfPremiumInput'](
              payPriceInPercentOfPremiumInput,
            )
          : payPriceInPercentOfPremiumInput.decimalPlaces(0).toString(),
        payPriceInPercentOfPremiumSlider: customFormatter?.[
          'core.pay.priceInPercentageOfPremiumSlider'
        ]
          ? customFormatter['core.pay.priceInPercentageOfPremiumSlider'](
              payPriceInPercentOfPremiumSlider,
            )
          : payPriceInPercentOfPremiumSlider.decimalPlaces(0).toString(),
        receiveAmountInUSD: customFormatter?.['core.receive.amountInUSD']
          ? customFormatter['core.receive.amountInUSD'](receiveAmountInUSD)
          : receiveAmountInUSD.decimalPlaces(USD_DECIMALS).toString(),
        receiveAmountInNative: customFormatter?.['core.receive.amountInNative']
          ? customFormatter['core.receive.amountInNative'](
              receiveAmountInNative,
            )
          : receiveAmountInNative.decimalPlaces(receiveDecimals).toString(),
        receiveAmountInNativeDecimals: customFormatter?.[
          'core.receive.amountInNativeDecimals'
        ]
          ? customFormatter['core.receive.amountInNativeDecimals'](
              receiveAmountInNativeDecimals,
            )
          : receiveAmountInNativeDecimals.decimalPlaces(0).toString(),
        receivePriceInUSD: customFormatter?.['core.receive.priceInUSD']
          ? customFormatter['core.receive.priceInUSD'](receivePriceInUSD)
          : receivePriceInUSD.decimalPlaces(USD_DECIMALS).toString(),
        receiveMarketCapInUSD: customFormatter?.['core.receive.marketCapInUSD']
          ? customFormatter['core.receive.marketCapInUSD'](
              receiveMarketCapInUSD,
            )
          : receiveMarketCapInUSD.decimalPlaces(USD_DECIMALS).toString(),
        receivePriceInPercentOfPremiumInput: customFormatter?.[
          'core.receive.priceInPercentageOfPremiumInput'
        ]
          ? customFormatter['core.receive.priceInPercentageOfPremiumInput'](
              receivePriceInPercentOfPremiumInput,
            )
          : receivePriceInPercentOfPremiumInput.decimalPlaces(0).toString(),
        receivePriceInPercentOfPremiumSlider: customFormatter?.[
          'core.receive.priceInPercentageOfPremiumSlider'
        ]
          ? customFormatter['core.receive.priceInPercentageOfPremiumSlider'](
              receivePriceInPercentOfPremiumSlider,
            )
          : receivePriceInPercentOfPremiumSlider.decimalPlaces(0).toString(),
        receiveAmountInPercentOfBalance: customFormatter?.[
          'core.receive.amountInPercentageOfBalance'
        ]
          ? customFormatter['core.receive.amountInPercentageOfBalance'](
              receiveAmountInPercentOfBalance,
            )
          : receiveAmountInPercentOfBalance.toString(),
      };
    },
    [customFormatter, payDecimals, receiveDecimals],
  );

  return { formatValues };
}
