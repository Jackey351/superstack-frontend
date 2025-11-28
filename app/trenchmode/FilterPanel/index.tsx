import React, { FC, useCallback, useState } from 'react';
import { ListFilter } from 'lucide-react';
import { Drawer, DrawerTrigger } from '@/components/ui/drawer';
import FilterContent from './FilterContent';
import { defaultValues, filterSchema, TrenchModeTab } from './formSchema';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { useFilterCustom } from '../store';
import { z } from 'zod';
import { useIsMobile } from '@/hooks/use-mobile';
import { omit, reduce } from 'lodash-es';
import { isEqual } from 'lodash-es';

const FilterPanel: FC<{
  type: TrenchModeTab;
}> = ({ type }) => {
  const isMobile = useIsMobile();
  const [selectedTab, setSelectedTab] = useState(type);
  const [open, setOpen] = useState(false);
  const [filterCustom] = useFilterCustom();
  const form = useForm<z.infer<typeof filterSchema>>({
    resolver: zodResolver(filterSchema),
    defaultValues: filterCustom,
  });

  const handleOpenChange = useCallback(
    (open: boolean) => {
      if (open) {
        setSelectedTab(type);
      }
      form.reset(filterCustom);
      setOpen(open);
    },
    [form, filterCustom, type],
  );

  const diff = Object.values(TrenchModeTab).reduce(
    (acc, tab) => {
      const changed = reduce(
        omit(filterCustom[tab], ['creationTime']),
        (result, value, key) => {
          const itemsDefaultValues = omit(defaultValues[tab], ['creationTime']);
          return isEqual(
            value,
            itemsDefaultValues[key as keyof typeof itemsDefaultValues],
          )
            ? result
            : result.concat(key);
        },
        [] as string[],
      );
      return {
        ...acc,
        [tab]: changed.length,
      };
    },
    {
      [TrenchModeTab.NewPairs]: 0,
      [TrenchModeTab.FinalStretch]: 0,
      [TrenchModeTab.Migrated]: 0,
    },
  );

  return (
    <Drawer
      open={open}
      onOpenChange={handleOpenChange}
      direction={isMobile ? 'bottom' : 'right'}
    >
      <DrawerTrigger asChild>
        <button className="border-dark-700 bg-dark-800 hover:bg-dark-700 relative flex h-7 cursor-pointer items-center justify-center gap-2 rounded-md border px-1.5 text-xs transition-colors duration-200">
          <ListFilter className="size-4 flex-shrink-0 text-slate-50" />
          {diff[type] > 0 && (
            <span className="bg-brand-primary flex size-4 items-center justify-center rounded-xs text-xs text-slate-50">
              {diff[type]}
            </span>
          )}
        </button>
      </DrawerTrigger>
      <FilterContent
        setOpen={setOpen}
        type={type}
        form={form}
        diff={diff}
        selectedTab={selectedTab}
        setSelectedTab={setSelectedTab}
      />
    </Drawer>
  );
};

export default FilterPanel;
