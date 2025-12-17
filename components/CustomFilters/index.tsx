import { selectedTimeframeAtom } from '@/app/perps/components/Filters/TimeframeSelector';
import { Button } from '@/components/ui/button';
import { Drawer, DrawerTrigger } from '@/components/ui/drawer';
import { useIsMobile } from '@/hooks/use-mobile';
import { zodResolver } from '@hookform/resolvers/zod';
import { useAtomValue } from 'jotai';
import { cloneDeep, isEqual, reduce } from 'lodash-es';
import { ListFilter, X } from 'lucide-react';
import { useTranslations } from 'next-intl';
import numbro from 'numbro';
import { useCallback, useState } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import FilterContent from './FilterContent';
import { defaultValues, filterSchema } from './formSchema';
import { useFilterCustom } from './atoms';
import { spotTimeframeAtom } from '@/app/markets/hooks/useSpotTableData';

const getDiffTextMap = (
  t: ReturnType<typeof useTranslations>,
  timeframe: string,
) => {
  return {
    // perps
    changePercent: {
      text: `${timeframe} ${t('price_change')}`,
      type: 'percentage',
    },
    volumePercent: {
      text: `${timeframe} ${t('Volume')}`,
      type: 'currency',
    },
    funding: {
      text: t('8h Funding'),
      type: 'percentage',
    },
    openInterestUsd: {
      text: t('Open Interest'),
      type: 'currency',
    },
    // spots
    mcap: {
      text: `${t('Market Cap')}`,
      type: 'currency',
    },
    volume: {
      text: `${timeframe} ${t('Volume')}`,
      type: 'currency',
    },
    fdv: {
      text: `FDV`,
      type: 'currency',
    },
    liquidity: {
      text: t('Liquidity'),
      type: 'currency',
    },
    txns: {
      text: t('Txns'),
      type: 'number',
    },
    buys: {
      text: t('Buys'),
      type: 'number',
    },
    sells: {
      text: t('Sells'),
      type: 'number',
    },
    makers: {
      text: t('Makers'),
      type: 'number',
    },
  };
};

const formatValue = (value: number | string, type = 'number') => {
  if (value === undefined || value === null || value === '') return value;
  if (type === 'currency' || type === 'number') {
    console.log('value', value);
    return (
      (type === 'currency' ? '$' : '') +
      `${numbro(value).format({
        thousandSeparated: true,
        average: true,
        optionalMantissa: false,
        mantissa: 2,
        trimMantissa: true,
      })}`
    );
  }
  if (type === 'percentage') {
    return `${value}%`;
  }
  return value;
};

const CustomFilters = ({ perps }: { perps?: boolean }) => {
  const t = useTranslations();
  const timeframe = useAtomValue(selectedTimeframeAtom);
  const spotTimeframe = useAtomValue(spotTimeframeAtom);

  const [open, setOpen] = useState(false);
  const isMobile = useIsMobile();
  const [filterCustom, setFilterCustom] = useFilterCustom();
  const form = useForm<z.infer<typeof filterSchema>>({
    resolver: zodResolver(filterSchema),
    defaultValues: filterCustom,
  });

  const handleOpenChange = useCallback(
    (open: boolean) => {
      form.reset(filterCustom);
      setOpen(open);
    },
    [form, filterCustom],
  );

  const values = filterCustom[!perps ? 'spots' : 'perps'];
  const spotsDefaultValues = defaultValues.spots;
  const perpsDefaultValues = defaultValues.perps;
  const diff = reduce(
    values,
    (result, value, key) => {
      if (key === 'chains') return result;
      return isEqual(
        value,
        !perps
          ? spotsDefaultValues[key as keyof typeof spotsDefaultValues]
          : perpsDefaultValues[key as keyof typeof perpsDefaultValues],
      )
        ? result
        : result.concat(key);
    },
    [] as string[],
  );
  const diffLength = diff.length;

  const handleRemoveFilter = useCallback(
    (key: string) => {
      const newFilterCustom = cloneDeep(filterCustom);
      const targetValues = !perps
        ? newFilterCustom.spots
        : newFilterCustom.perps;
      const defaultTargetValues = !perps
        ? defaultValues.spots
        : defaultValues.perps;

      if (key in defaultTargetValues) {
        /* eslint-disable @typescript-eslint/no-explicit-any */
        (targetValues as any)[key] = (defaultTargetValues as any)[key];
      }

      setFilterCustom(newFilterCustom);
    },
    [filterCustom, setFilterCustom, perps],
  );

  const renderFilterValues = () => {
    if (diff.length === 0) return null;
    const diffTextMap = getDiffTextMap(t, perps ? timeframe : spotTimeframe);
    return diff.map((key) => {
      const value = values[key as keyof typeof values];
      const label = diffTextMap[key as keyof typeof diffTextMap]?.text || key;
      const type =
        diffTextMap[key as keyof typeof diffTextMap]?.type || 'number';
      let displayValue = '';
      if (typeof value === 'object' && value !== null) {
        if ('min' in value || 'max' in value) {
          /* eslint-disable @typescript-eslint/no-explicit-any */
          const min = (value as any).min;
          const minText = formatValue(min, type);
          /* eslint-disable @typescript-eslint/no-explicit-any */
          const max = (value as any).max;

          const maxText = formatValue(max, type);
          if (min && max) {
            displayValue = `${minText} - ${maxText}`;
          } else if (min) {
            displayValue = `>${minText}`;
          } else if (max) {
            displayValue = `<${maxText}`;
          }
        } else {
          displayValue = JSON.stringify(value);
        }
      } else {
        displayValue = String(value);
      }

      return (
        <div
          key={key}
          className="bg-white-300 border-white-100 flex h-8 items-center gap-1 rounded-md border px-3 py-1 text-sm transition-colors duration-200"
        >
          <span className="text-slate-300">{label}:</span>
          <span className="inline-block max-w-[100px] truncate text-slate-50">
            {displayValue}
          </span>
          <button
            onClick={(e) => {
              e.stopPropagation();
              handleRemoveFilter(key);
            }}
            className="ml-1 flex h-4 w-4 cursor-pointer items-center justify-center text-slate-500 transition-all duration-200 hover:text-red-500"
          >
            <X className="h-3 w-3" />
          </button>
        </div>
      );
    });
  };

  return (
    <>
      <Drawer
        open={open}
        onOpenChange={handleOpenChange}
        direction={isMobile ? 'bottom' : 'left'}
      >
        <DrawerTrigger asChild>
          <Button
            variant="secondary"
            className="flex h-8 items-center justify-center gap-2 rounded-md px-2! text-xs"
          >
            <ListFilter className="size-4 flex-shrink-0" />
            {diffLength > 0 && (
              <span className="bg-brand-primary/70 flex size-4 items-center justify-center rounded-sm text-xs">
                {diffLength}
              </span>
            )}
          </Button>
        </DrawerTrigger>
        <FilterContent
          setOpen={setOpen}
          diff={diffLength}
          form={form}
          perps={perps}
        />
      </Drawer>
      {diff.length > 0 && (
        <div className="hidden flex-wrap items-center gap-2 md:flex">
          {renderFilterValues()}
        </div>
      )}
    </>
  );
};

export default CustomFilters;
