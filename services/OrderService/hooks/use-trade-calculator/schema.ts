import { z } from 'zod';

export type TradeCalculatorFormFieldValues = z.infer<
  typeof DEFAULT_TRADE_SCHEMA
>;

export const DEFAULT_TRADE_SCHEMA = z.object({
  core: z.object({
    pay: z.object({
      marginInNative: z.string(),
      marginInUSD: z.string(),
      marginInPercentageOfBalance: z.string(),
      amountInNative: z.string(),
      amountInNativeDecimals: z.string(),
      amountInUSD: z.string(),
      amountInPercentageOfBalance: z.string(),
      priceInUSD: z.string(),
      marketCapInUSD: z.string(),
      priceInPercentageOfPremiumInput: z.string(),
      priceInPercentageOfPremiumSlider: z.string(),
    }),
    receive: z.object({
      amountInNative: z.string(),
      amountInNativeDecimals: z.string(),
      amountInUSD: z.string(),
      amountInPercentageOfBalance: z.string(),
      priceInUSD: z.string(),
      marketCapInUSD: z.string(),
      priceInPercentageOfPremiumInput: z.string(),
      priceInPercentageOfPremiumSlider: z.string(),
    }),
  }),
});

export const DEFAULT_TRADE_VALUES: z.infer<typeof DEFAULT_TRADE_SCHEMA> = {
  core: {
    pay: {
      marginInNative: '',
      marginInUSD: '',
      marginInPercentageOfBalance: '0',
      amountInNative: '',
      amountInNativeDecimals: '',
      amountInUSD: '',
      amountInPercentageOfBalance: '0',
      priceInUSD: '',
      marketCapInUSD: '',
      priceInPercentageOfPremiumInput: '0',
      priceInPercentageOfPremiumSlider: '0',
    },
    receive: {
      amountInNative: '',
      amountInNativeDecimals: '',
      amountInUSD: '',
      amountInPercentageOfBalance: '0',
      priceInUSD: '',
      marketCapInUSD: '',
      priceInPercentageOfPremiumInput: '0',
      priceInPercentageOfPremiumSlider: '0',
    },
  },
};
