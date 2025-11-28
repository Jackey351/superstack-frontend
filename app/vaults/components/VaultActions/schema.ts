import {
  DEFAULT_TRADE_SCHEMA,
  DEFAULT_TRADE_VALUES,
} from '@/services/OrderService/hooks/use-trade-calculator/schema';
import z from 'zod';

export const vaultActionsSchema = z.object({
  ...DEFAULT_TRADE_SCHEMA.shape,
  info: z.object({
    name: z.string().min(1),
    description: z.string().min(10),
  }),
  amountMethod: z.enum(['usd', 'native']),
});

export const defaultValues: z.infer<typeof vaultActionsSchema> = {
  ...DEFAULT_TRADE_VALUES,
  info: {
    name: '',
    description: '',
  },
  amountMethod: 'native',
};
