import { useMemo } from 'react';
import { z } from 'zod';
import { filterSchema, TrenchModeTab } from './formSchema';
import { FieldPath } from 'react-hook-form';

export function useMetricsFormConfig(type: TrenchModeTab) {
  const metricsFields = useMemo<
    Array<{
      name: string;
      min: {
        name: FieldPath<z.infer<typeof filterSchema>>;
        suffix: string;
        max: number | undefined;
      };
      max: {
        name: FieldPath<z.infer<typeof filterSchema>>;
        suffix: string;
        max: number | undefined;
      };
    }>
  >(
    () => [
      {
        name: 'Market Cap',
        min: {
          name: `${type}.mcap.min`,
          suffix: '$',
          max: undefined,
        },
        max: {
          name: `${type}.mcap.max`,
          suffix: '$',
          max: undefined,
        },
      },
      {
        name: 'FDV',
        min: {
          name: `${type}.fdv.min`,
          suffix: '$',
          max: undefined,
        },
        max: {
          name: `${type}.fdv.max`,
          suffix: '$',
          max: undefined,
        },
      },
      {
        name: 'Liquidity',
        min: {
          name: `${type}.liquidity.min`,
          suffix: '$',
          max: undefined,
        },
        max: {
          name: `${type}.liquidity.max`,
          suffix: '$',
          max: undefined,
        },
      },
      {
        name: 'Volume',
        min: {
          name: `${type}.volume.min`,
          suffix: '$',
          max: undefined,
        },
        max: {
          name: `${type}.volume.max`,
          suffix: '$',
          max: undefined,
        },
      },
      {
        name: 'Txns',
        min: {
          name: `${type}.txns.min`,
          suffix: '',
          max: undefined,
        },
        max: {
          name: `${type}.txns.max`,
          suffix: '',
          max: undefined,
        },
      },
      {
        name: 'Buys',
        min: {
          name: `${type}.buys.min`,
          suffix: '',
          max: undefined,
        },
        max: {
          name: `${type}.buys.max`,
          suffix: '',
          max: undefined,
        },
      },
      {
        name: 'Sells',
        min: {
          name: `${type}.sells.min`,
          suffix: '',
          max: undefined,
        },
        max: {
          name: `${type}.sells.max`,
          suffix: '',
          max: undefined,
        },
      },
      {
        name: 'Change',
        min: {
          name: `${type}.changePercent.min`,
          suffix: '%',
          max: 100,
          min: -100,
        },
        max: {
          name: `${type}.changePercent.max`,
          suffix: '%',
          max: 100,
          min: -100,
        },
      },
    ],
    [type],
  );

  return { metricsFields };
}
