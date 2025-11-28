import { z } from 'zod';

export enum TrenchModeTab {
  NewPairs = 'New Pairs',
  FinalStretch = 'Final Stretch',
  Migrated = 'Migrated',
}

export enum TrenchModeCategory {
  Audit = 'Audit',
  Metrics = 'Metrics',
  Socials = 'Socials',
}

const filterSchemaItem = z.object({
  // top10Holders: z.boolean(),
  dexPaid: z.boolean(),
  withAtLeast1Social: z.boolean(),
  hasTwitter: z.boolean(),
  hasTelegram: z.boolean(),
  hasWebsite: z.boolean(),
  ageFromNow: z.object({
    min: z.string().optional(),
    max: z.string().optional(),
  }),
  creationTime: z.object({
    min: z.number().optional(),
    max: z.number().optional(),
  }),
  top10Holders: z.object({
    min: z.string().optional(),
    max: z.string().optional(),
  }),
  boundingCurve: z.object({
    min: z.string().optional(),
    max: z.string().optional(),
  }),
  devHoldingPercent: z.object({
    min: z.string().optional(),
    max: z.string().optional(),
  }),
  holders: z.object({
    min: z.string().optional(),
    max: z.string().optional(),
  }),
  insiderWalletsSupply: z.object({
    min: z.string().optional(),
    max: z.string().optional(),
  }),
  sniperWallets: z.object({
    min: z.string().optional(),
    max: z.string().optional(),
  }),
  botUsers: z.object({
    min: z.string().optional(),
    max: z.string().optional(),
  }),
  mcap: z.object({
    min: z.string().optional(),
    max: z.string().optional(),
  }),
  fdv: z.object({
    min: z.string().optional(),
    max: z.string().optional(),
  }),
  liquidity: z.object({
    min: z.string().optional(),
    max: z.string().optional(),
  }),
  volume: z.object({
    min: z.string().optional(),
    max: z.string().optional(),
  }),
  txns: z.object({
    min: z.string().optional(),
    max: z.string().optional(),
  }),
  buys: z.object({
    min: z.string().optional(),
    max: z.string().optional(),
  }),
  sells: z.object({
    min: z.string().optional(),
    max: z.string().optional(),
  }),
  changePercent: z.object({
    min: z.string().optional(),
    max: z.string().optional(),
  }),
});
export const filterSchema = z.object({
  [TrenchModeTab.NewPairs]: filterSchemaItem,
  [TrenchModeTab.FinalStretch]: filterSchemaItem,
  [TrenchModeTab.Migrated]: filterSchemaItem,
});

const defaultValuesItem: z.infer<typeof filterSchemaItem> = {
  dexPaid: false,
  top10Holders: {
    min: '',
    max: '',
  },
  hasTwitter: false,
  hasTelegram: false,
  hasWebsite: false,
  ageFromNow: {
    min: '',
    max: '',
  },
  creationTime: {
    min: undefined,
    max: undefined,
  },
  withAtLeast1Social: false,
  boundingCurve: {
    min: '',
    max: '',
  },
  devHoldingPercent: {
    min: '',
    max: '',
  },
  holders: {
    min: '',
    max: '',
  },
  insiderWalletsSupply: {
    min: '',
    max: '',
  },
  sniperWallets: {
    min: '',
    max: '',
  },
  botUsers: {
    min: '',
    max: '',
  },
  mcap: {
    min: '',
    max: '',
  },
  fdv: {
    min: '',
    max: '',
  },
  liquidity: {
    min: '',
    max: '',
  },
  volume: {
    min: '',
    max: '',
  },
  txns: {
    min: '',
    max: '',
  },
  buys: {
    min: '',
    max: '',
  },
  sells: {
    min: '',
    max: '',
  },
  changePercent: {
    min: '',
    max: '',
  },
};
export const defaultValues: z.infer<typeof filterSchema> = {
  [TrenchModeTab.NewPairs]: defaultValuesItem,
  [TrenchModeTab.FinalStretch]: defaultValuesItem,
  [TrenchModeTab.Migrated]: defaultValuesItem,
};
