import {
  DEFAULT_TRADE_SCHEMA,
  DEFAULT_TRADE_VALUES,
} from '@/services/OrderService/hooks/use-trade-calculator/schema';
import {
  DEFAULT_TRADE_TPSL_SCHEMA,
  DEFAULT_TRADE_TPSL_VALUES,
} from '@/services/OrderService/hooks/use-trade-tpsl-calculator/schema';
import { z } from 'zod';
import { HyperTIF } from './types';
import { omit } from 'lodash-es';
import { FieldPath } from 'react-hook-form';

export const orderSchema = z.object({
  sizeType: z.enum(['usd', 'token']),
  payMethod: z.enum(['usd', 'native']),
  enableTPSL: z.boolean(),
  ...DEFAULT_TRADE_SCHEMA.shape,
  ...DEFAULT_TRADE_TPSL_SCHEMA.shape,
  hyperliquid: z.object({
    reduceOnly: z.boolean(),
    tif: z.enum(HyperTIF),
    scale: z.object({
      startInUSD: z.string(),
      endInUSD: z.string(),
      totalOrders: z.string(),
      sizeSkew: z.string(),
    }),
    twap: z.object({
      hours: z.string(),
      minutes: z.string(),
      randomize: z.boolean(),
    }),
  }),
  positionTPSL: z.object({
    configureAmount: z.boolean(),
    useLimitPrice: z.boolean(),
  }),
});

export const defaultValues: z.infer<typeof orderSchema> = {
  sizeType: 'usd',
  payMethod: 'usd',
  enableTPSL: false,
  ...DEFAULT_TRADE_VALUES,
  ...DEFAULT_TRADE_TPSL_VALUES,
  hyperliquid: {
    reduceOnly: false,
    tif: HyperTIF.GTC,
    scale: {
      startInUSD: '',
      endInUSD: '',
      totalOrders: '',
      sizeSkew: '1.0',
    },
    twap: {
      hours: '',
      minutes: '',
      randomize: false,
    },
  },
  positionTPSL: {
    configureAmount: false,
    useLimitPrice: false,
  },
};

const omitKeys: FieldPath<z.infer<typeof orderSchema>>[] = [
  'payMethod',
  'enableTPSL',
  'tpsl.tp.valueType',
  'tpsl.sl.valueType',
  'core.pay.priceInUSD',
  'core.pay.marketCapInUSD',
  'core.receive.priceInUSD',
  'core.receive.marketCapInUSD',
];
export const resetableDefaultValues = omit(defaultValues, omitKeys);
