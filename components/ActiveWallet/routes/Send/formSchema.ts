import {
  DEFAULT_TRADE_SCHEMA,
  DEFAULT_TRADE_VALUES,
} from '@/services/OrderService/hooks/use-trade-calculator/schema';
import { z } from 'zod';

export const sendSchema = z.object({}).extend(DEFAULT_TRADE_SCHEMA.shape);

export const defaultValues: z.infer<typeof sendSchema> = DEFAULT_TRADE_VALUES;
