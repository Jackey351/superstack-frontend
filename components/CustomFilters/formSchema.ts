import { z } from 'zod';

export const filterSchema = z.object({
  spots: z.object({
    chains: z.string().array(),
    category: z.string(),
    isBoosted: z.boolean(),
    isAds: z.boolean(),
    isNew: z.boolean(),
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
    makers: z.object({
      min: z.string().optional(),
      max: z.string().optional(),
    }),
    changePercent: z.object({
      min: z.string().optional(),
      max: z.string().optional(),
    }),
  }),
  perps: z.object({
    chains: z.string().array(),
    category: z.string(),
    deployer: z.string(),
    volumePercent: z.object({
      min: z.string().optional(),
      max: z.string().optional(),
    }),
    funding: z.object({
      min: z.string().optional(),
      max: z.string().optional(),
    }),
    openInterestUsd: z.object({
      min: z.string().optional(),
      max: z.string().optional(),
    }),
    changePercent: z.object({
      min: z.string().optional(),
      max: z.string().optional(),
    }),
  }),
  stocks: z.object({
    chains: z.string().array(),
    category: z.string(),
    deployer: z.string(),
    volumePercent: z.object({
      min: z.string().optional(),
      max: z.string().optional(),
    }),
    funding: z.object({
      min: z.string().optional(),
      max: z.string().optional(),
    }),
    openInterestUsd: z.object({
      min: z.string().optional(),
      max: z.string().optional(),
    }),
    changePercent: z.object({
      min: z.string().optional(),
      max: z.string().optional(),
    }),
  }),
  commodities: z.object({
    chains: z.string().array(),
    category: z.string(),
    deployer: z.string(),
    volumePercent: z.object({
      min: z.string().optional(),
      max: z.string().optional(),
    }),
    funding: z.object({
      min: z.string().optional(),
      max: z.string().optional(),
    }),
    openInterestUsd: z.object({
      min: z.string().optional(),
      max: z.string().optional(),
    }),
    changePercent: z.object({
      min: z.string().optional(),
      max: z.string().optional(),
    }),
  }),
  forex: z.object({
    chains: z.string().array(),
    category: z.string(),
    deployer: z.string(),
    volumePercent: z.object({
      min: z.string().optional(),
      max: z.string().optional(),
    }),
    funding: z.object({
      min: z.string().optional(),
      max: z.string().optional(),
    }),
    openInterestUsd: z.object({
      min: z.string().optional(),
      max: z.string().optional(),
    }),
    changePercent: z.object({
      min: z.string().optional(),
      max: z.string().optional(),
    }),
  }),
});

export const defaultValues: z.infer<typeof filterSchema> = {
  spots: {
    chains: ['hypercore'],
    category: 'all',
    isBoosted: false,
    isAds: false,
    isNew: false,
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
    makers: {
      min: '',
      max: '',
    },
    changePercent: {
      min: '',
      max: '',
    },
  },
  perps: {
    chains: ['hypercore'],
    category: 'all',
    deployer: 'all',
    volumePercent: {
      min: '',
      max: '',
    },
    funding: {
      min: '',
      max: '',
    },
    openInterestUsd: {
      min: '',
      max: '',
    },
    changePercent: {
      min: '',
      max: '',
    },
  },
  stocks: {
    chains: ['hypercore'],
    category: 'all',
    deployer: 'all',
    volumePercent: {
      min: '',
      max: '',
    },
    funding: {
      min: '',
      max: '',
    },
    openInterestUsd: {
      min: '',
      max: '',
    },
    changePercent: {
      min: '',
      max: '',
    },
  },
  commodities: {
    chains: ['hypercore'],
    category: 'all',
    deployer: 'all',
    volumePercent: {
      min: '',
      max: '',
    },
    funding: {
      min: '',
      max: '',
    },
    openInterestUsd: {
      min: '',
      max: '',
    },
    changePercent: {
      min: '',
      max: '',
    },
  },
  forex: {
    chains: ['hypercore'],
    category: 'all',
    deployer: 'all',
    volumePercent: {
      min: '',
      max: '',
    },
    funding: {
      min: '',
      max: '',
    },
    openInterestUsd: {
      min: '',
      max: '',
    },
    changePercent: {
      min: '',
      max: '',
    },
  },
};
