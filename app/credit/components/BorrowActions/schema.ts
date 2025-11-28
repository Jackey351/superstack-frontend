import {
  DEFAULT_TRADE_SCHEMA,
  DEFAULT_TRADE_VALUES,
} from '@/services/OrderService/hooks/use-trade-calculator/schema';
import z from 'zod';

export const borrowActionsSchema = z.object({
  ...DEFAULT_TRADE_SCHEMA.shape,
  adjustDirection: z.enum(['add', 'remove']),
});

export const defaultValues: z.infer<typeof borrowActionsSchema> = {
  ...DEFAULT_TRADE_VALUES,
  adjustDirection: 'add',
};
