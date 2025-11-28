import { useMemo } from 'react';
import { z } from 'zod';
import { filterSchema, TrenchModeTab } from './formSchema';
import { FieldPath } from 'react-hook-form';

export function useSocialsFormConfig(type: TrenchModeTab) {
  const socialsFields = useMemo<
    Array<{
      label: string;
      name: FieldPath<z.infer<typeof filterSchema>>;
    }>
  >(
    () => [
      {
        label: 'Twitter',
        name: `${type}.hasTwitter`,
      },
      {
        label: 'Telegram',
        name: `${type}.hasTelegram`,
      },
      {
        label: 'Website',
        name: `${type}.hasWebsite`,
      },
      {
        label: 'At least one social',
        name: `${type}.withAtLeast1Social`,
      },
    ],
    [type],
  );

  return { socialsFields };
}
