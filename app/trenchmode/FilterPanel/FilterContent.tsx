import React, { FC, useCallback, useState } from 'react';
import { DrawerContent, DrawerFooter } from '@/components/ui/drawer';
import { Button } from '@/components/ui/button';
import { UseFormReturn } from 'react-hook-form';
import { defaultValues, filterSchema, TrenchModeCategory } from './formSchema';
import { z } from 'zod';
import { Form } from '@/components/ui/form';
import { useFilterCustom } from '../store';
import { TrenchModeTab } from './formSchema';
import { cn } from '@/lib/utils';
import AuditForm from './AuditForm';
import MetricsForm from './MetricsForm';
import SocialsForm from './SocialsForm';
import FilterHeader from './FilterHeader';
import { trim } from 'lodash-es';
import { isNil } from 'lodash-es';
import dayjs from 'dayjs';

const FilterContent: FC<{
  setOpen: (open: boolean) => void;
  type: TrenchModeTab;
  form: UseFormReturn<z.infer<typeof filterSchema>>;
  diff: {
    [key in TrenchModeTab]: number;
  };
  selectedTab: TrenchModeTab;
  setSelectedTab: (tab: TrenchModeTab) => void;
}> = ({ setOpen, form, diff, selectedTab, setSelectedTab }) => {
  const [category, setCategory] = useState(TrenchModeCategory.Audit);
  const [, setFilterCustom] = useFilterCustom();

  const handleApply = useCallback(
    async (e: React.MouseEvent<HTMLButtonElement>) => {
      e.preventDefault();
      const isValid = await form.trigger();
      if (!isValid) return;
      setFilterCustom(() => {
        const values = form.getValues();
        const now = Date.now();
        Object.values(TrenchModeTab).forEach((tab) => {
          const tabValues = values[tab];
          let creationTimeMin: number | undefined;
          let creationTimeMax: number | undefined;
          if (
            !isNil(tabValues.ageFromNow.max) &&
            !!trim(tabValues.ageFromNow.max)
          ) {
            const ageFromNow =
              Number(trim(tabValues.ageFromNow.max)) * 60 * 1000;
            creationTimeMin = Math.floor((now - ageFromNow) / 1000);
          }
          if (
            !isNil(tabValues.ageFromNow.min) &&
            !!trim(tabValues.ageFromNow.min)
          ) {
            const ageFromNow =
              Number(trim(tabValues.ageFromNow.min)) * 60 * 1000;
            creationTimeMax = Math.floor((now - ageFromNow) / 1000);
          }
          tabValues.creationTime.max = creationTimeMax;
          console.log(
            selectedTab,
            'creationTimeMax: ',
            creationTimeMax
              ? dayjs.unix(creationTimeMax).format('YYYY-MM-DD HH:mm:ss')
              : 'null',
          );
          tabValues.creationTime.min = creationTimeMin;
          console.log(
            selectedTab,
            'creationTimeMin: ',
            creationTimeMin
              ? dayjs.unix(creationTimeMin).format('YYYY-MM-DD HH:mm:ss')
              : 'null',
          );
        });
        form.reset(values);
        return values;
      });
      setOpen(false);
    },
    [form, selectedTab, setFilterCustom, setOpen],
  );

  const handleReset = useCallback(
    (e: React.MouseEvent<HTMLButtonElement>) => {
      e.preventDefault();
      form.reset(defaultValues);
    },
    [form],
  );

  return (
    <DrawerContent className="[&>div+div]:flex [&>div+div]:flex-col [&>div+div]:overflow-hidden">
      <div className="mx-auto flex w-full flex-1 flex-col overflow-hidden md:h-screen">
        <FilterHeader
          selectedTab={selectedTab}
          setSelectedTab={setSelectedTab}
          category={category}
          setCategory={setCategory}
          diff={diff}
        />
        <Form {...form}>
          <form className="flex flex-1 flex-col overflow-y-auto">
            <AuditForm
              form={form}
              type={selectedTab}
              className={cn(
                category === TrenchModeCategory.Audit ? 'flex' : 'hidden',
              )}
            />
            <MetricsForm
              form={form}
              type={selectedTab}
              className={cn(
                category === TrenchModeCategory.Metrics ? 'flex' : 'hidden',
              )}
            />
            <SocialsForm
              form={form}
              type={selectedTab}
              className={cn(
                category === TrenchModeCategory.Socials ? 'flex' : 'hidden',
              )}
            />
          </form>
        </Form>
        <DrawerFooter className="mt-auto flex h-15 flex-row items-center justify-between gap-2 border-t">
          <Button
            variant="secondary"
            className="flex-1 rounded-full"
            onClick={handleReset}
          >
            Reset
          </Button>
          <Button className="flex-1 rounded-full" onClick={handleApply}>
            Save
          </Button>
        </DrawerFooter>
      </div>
    </DrawerContent>
  );
};

export default FilterContent;
