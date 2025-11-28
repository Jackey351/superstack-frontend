import { z } from 'zod';

export type TradeTPSLCalculatorFormFieldValues = z.infer<
  typeof DEFAULT_TRADE_TPSL_SCHEMA
>;

export const DEFAULT_TRADE_TPSL_SCHEMA = z.object({
  tpsl: z.object({
    tp: z.object({
      triggerPriceInUSD: z.string(),
      priceInUSD: z.string(),
      gainInUSD: z.string(),
      gainInPercentage: z.string(),
      valueType: z.enum(['price', 'percent']),
    }),
    sl: z.object({
      triggerPriceInUSD: z.string(),
      priceInUSD: z.string(),
      lossInUSD: z.string(),
      lossInPercentage: z.string(),
      valueType: z.enum(['price', 'percent']),
    }),
  }),
});

export const DEFAULT_TRADE_TPSL_VALUES: z.infer<
  typeof DEFAULT_TRADE_TPSL_SCHEMA
> = {
  tpsl: {
    tp: {
      triggerPriceInUSD: '',
      priceInUSD: '',
      gainInUSD: '',
      gainInPercentage: '',
      valueType: 'percent',
    },
    sl: {
      triggerPriceInUSD: '',
      priceInUSD: '',
      lossInUSD: '',
      lossInPercentage: '',
      valueType: 'percent',
    },
  },
};
