import { z } from 'zod';

export const instantTradeFormSchema = z.object({
  leverage: z.string(),
});

export const instantTradeDefaultValues: z.infer<typeof instantTradeFormSchema> =
  {
    leverage: '1',
  };
