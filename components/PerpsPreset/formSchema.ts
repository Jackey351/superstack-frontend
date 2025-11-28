import { z } from 'zod';

export enum PerpsPresetCurrency {
  USD = 'USD',
}

export const perpsPresetFormSchema = z.object({
  quickInputAmount: z.object({
    currency: z.string(),
    fields: z.object({
      one: z.string(),
      two: z.string(),
      three: z.string(),
      four: z.string(),
    }),
  }),
});
