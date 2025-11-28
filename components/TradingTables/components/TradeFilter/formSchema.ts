import { z } from 'zod';

export enum TradeType {
  ALL = '',
  DEV = 'dev',
  SNIPERS = 'snipers',
}

export const tradeFilterFormSchema = z
  .object({
    type: z.enum(TradeType),
    minUsdAmount: z.string().refine((val) => {
      if (val === '') return true;
      const num = parseFloat(val);
      return !isNaN(num) && num >= 0;
    }, 'Min amount must be a positive number'),
    maxUsdAmount: z.string().refine((val) => {
      if (val === '') return true;
      const num = parseFloat(val);
      return !isNaN(num) && num >= 0;
    }, 'Max amount must be a positive number'),
    minNotional: z.string().refine((val) => {
      if (val === '') return true;
      const num = parseFloat(val);
      return !isNaN(num) && num >= 0;
    }, 'Min amount must be a positive number'),
    maxNotional: z.string().refine((val) => {
      if (val === '') return true;
      const num = parseFloat(val);
      return !isNaN(num) && num >= 0;
    }, 'Max amount must be a positive number'),
    maxEntryPrice: z.string().refine((val) => {
      if (val === '') return true;
      const num = parseFloat(val);
      return !isNaN(num) && num >= 0;
    }, 'Max amount must be a positive number'),
    minEntryPrice: z.string().refine((val) => {
      if (val === '') return true;
      const num = parseFloat(val);
      return !isNaN(num) && num >= 0;
    }, 'Min amount must be a positive number'),
    makerAddress: z.string().optional(),
    takerAddress: z.string().optional(),
    traderAddress: z.string().optional(),
    holderAddress: z.string().optional(),
  })
  .refine(
    (data) => {
      if (data.minUsdAmount === '' || data.maxUsdAmount === '') return true;
      const min = parseFloat(data.minUsdAmount);
      const max = parseFloat(data.maxUsdAmount);
      return max >= min;
    },
    {
      path: ['maxUsdAmount'],
      error: 'Max amount must be greater than or equal to min amount',
    },
  );

export type TradeFilterFormData = z.infer<typeof tradeFilterFormSchema>;

export const tradeFilterDefaultValues: TradeFilterFormData = {
  type: TradeType.ALL,
  minUsdAmount: '',
  maxUsdAmount: '',
  minNotional: '',
  maxNotional: '',
  minEntryPrice: '',
  maxEntryPrice: '',
  makerAddress: '',
  takerAddress: '',
  traderAddress: '',
  holderAddress: '',
};
