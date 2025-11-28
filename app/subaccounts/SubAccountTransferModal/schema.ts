import {
  DEFAULT_TRADE_SCHEMA,
  DEFAULT_TRADE_VALUES,
} from '@/services/OrderService/hooks/use-trade-calculator/schema';
import z from 'zod';

export const subAccountTransferSchema = z.object({
  ...DEFAULT_TRADE_SCHEMA.shape,
  amountMethod: z.enum(['usd', 'native']),
});

export const defaultValues: z.infer<typeof subAccountTransferSchema> = {
  ...DEFAULT_TRADE_VALUES,
  amountMethod: 'native',
};
