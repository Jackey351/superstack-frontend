import { Button } from '@/components/ui/button';
import { Drawer, DrawerTrigger } from '@/components/ui/drawer';
import { useIsMobile } from '@/hooks/use-mobile';
import { zodResolver } from '@hookform/resolvers/zod';
import { isEqual, reduce } from 'lodash-es';
import { ListFilter } from 'lucide-react';
import { useCallback, useState } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import FilterContent from './FilterContent';
import { defaultValues, filterSchema } from './formSchema';
import { useFilterCustom } from './atoms';

export type FilterType = 'spots' | 'perps' | 'stocks' | 'commodities' | 'forex';

const CustomFilters = ({
  perps,
  stocks,
  commodities,
  forex,
}: {
  perps?: boolean;
  stocks?: boolean;
  commodities?: boolean;
  forex?: boolean;
}) => {
  const [open, setOpen] = useState(false);
  const isMobile = useIsMobile();
  const [filterCustom] = useFilterCustom();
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

  const filterType: FilterType = forex
    ? 'forex'
    : commodities
      ? 'commodities'
      : stocks
        ? 'stocks'
        : perps
          ? 'perps'
          : 'spots';
  const values = filterCustom[filterType];
  const filterDefaultValues = defaultValues[filterType];
  const diff = reduce(
    values,
    (result, value, key) => {
      if (key === 'chains') return result;
      return isEqual(
        value,
        filterDefaultValues[key as keyof typeof filterDefaultValues],
      )
        ? result
        : result.concat(key);
    },
    [] as string[],
  );
  const diffLength = diff.length;

  return (
    <>
      <Drawer
        open={open}
        onOpenChange={handleOpenChange}
        direction={isMobile ? 'bottom' : 'right'}
      >
        <DrawerTrigger asChild>
          <Button
            variant="secondary"
            className="flex h-8 items-center justify-center gap-2 rounded-lg px-2! text-xs"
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
          filterType={filterType}
        />
      </Drawer>
    </>
  );
};

export default CustomFilters;
