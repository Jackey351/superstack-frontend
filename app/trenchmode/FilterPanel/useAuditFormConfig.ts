import { useMemo } from 'react';
import { z } from 'zod';
import { filterSchema, TrenchModeTab } from './formSchema';
import { FieldPath } from 'react-hook-form';

export function useAuditFormConfig(type: TrenchModeTab) {
  const auditFields = useMemo<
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
        name: 'Age (min)',
        min: {
          name: `${type}.ageFromNow.min`,
          suffix: '',
          max: undefined,
        },
        max: {
          name: `${type}.ageFromNow.max`,
          suffix: '',
          max: undefined,
        },
      },
      // {
      //   name: 'Bounding Curve',
      //   min: {
      //     name: `${type}.boundingCurve.min`,
      //     suffix: '',
      //     max: undefined,
      //   },
      //   max: {
      //     name: `${type}.boundingCurve.max`,
      //     suffix: '',
      //     max: undefined,
      //   },
      // },
      {
        name: 'Top 10 Holders %',
        min: {
          name: `${type}.top10Holders.min`,
          suffix: '%',
          max: 100,
          min: 0,
        },
        max: {
          name: `${type}.top10Holders.max`,
          suffix: '%',
          max: 100,
          min: 0,
        },
      },
      {
        name: 'Snipers',
        min: {
          name: `${type}.sniperWallets.min`,
          suffix: '',
          max: undefined,
        },
        max: {
          name: `${type}.sniperWallets.max`,
          suffix: '',
          max: undefined,
        },
      },
      {
        name: 'Insiders',
        min: {
          name: `${type}.insiderWalletsSupply.min`,
          suffix: '',
          max: undefined,
        },
        max: {
          name: `${type}.insiderWalletsSupply.max`,
          suffix: '',
          max: undefined,
        },
      },
      {
        name: 'Holders',
        min: {
          name: `${type}.holders.min`,
          suffix: '',
          max: undefined,
        },
        max: {
          name: `${type}.holders.max`,
          suffix: '',
          max: undefined,
        },
      },
      {
        name: 'Dev Holding %',
        min: {
          name: `${type}.devHoldingPercent.min`,
          suffix: '%',
          max: 100,
          min: -100,
        },
        max: {
          name: `${type}.devHoldingPercent.max`,
          suffix: '%',
          max: 100,
          min: -100,
        },
      },
      {
        name: 'Bot Users',
        min: {
          name: `${type}.botUsers.min`,
          suffix: '',
          max: undefined,
        },
        max: {
          name: `${type}.botUsers.max`,
          suffix: '',
          max: undefined,
        },
      },
    ],
    [type],
  );

  return { auditFields };
}
