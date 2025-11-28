import { z } from 'zod';

export enum SpotPresetEnum {
  PRESET1 = 'P1',
  PRESET2 = 'P2',
  PRESET3 = 'P3',
  PRESET4 = 'P4',
}
export enum SpotPresetSide {
  BUY = 'Buy',
  SELL = 'Sell',
}
export enum SpotPresetCurrency {
  USD = 'USD',
}

const presetSchema = {
  perpsSlippage: z.string(),
  spotSlippage: z.string(),
  priority: z.string(),
  bribe: z.string(),
  mevReduction: z.boolean(),
};

const presetSideSchema = z.object({
  Buy: z.object(presetSchema),
  Sell: z.object(presetSchema),
});

const quickInputAmountSchema = z.object({
  currency: z.string(),
  fields: z.object({
    one: z.string(),
    two: z.string(),
    three: z.string(),
    four: z.string(),
  }),
});

const percentAmountSchema = z.object({
  one: z.string(),
  two: z.string(),
  three: z.string(),
  four: z.string(),
});

const presetConfigSchema = z.object({
  name: z.string(),
  fields: presetSideSchema,
  buyInputAmount: quickInputAmountSchema,
  sellPercentAmount: percentAmountSchema,
  longInputAmount: quickInputAmountSchema,
  shortInputAmount: quickInputAmountSchema,
  closeLongPercentAmount: percentAmountSchema,
  closeShortPercentAmount: percentAmountSchema,
});

export const spotPresetFormSchema = z.object({
  sellUsePercent: z.boolean(),
  currentPreset: z.enum(SpotPresetEnum),
  P1: presetConfigSchema,
  P2: presetConfigSchema,
  P3: presetConfigSchema,
  P4: presetConfigSchema,
});
