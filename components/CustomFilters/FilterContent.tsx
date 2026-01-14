import React, { FC, useCallback } from 'react';
import {
  DrawerClose,
  DrawerContent,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
} from '@/components/ui/drawer';
import { ListFilter, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import SpotFilterForm from './SpotFilterForm';
import { UseFormReturn } from 'react-hook-form';
import { defaultValues, filterSchema } from './formSchema';
import { z } from 'zod';
import { Form } from '@/components/ui/form';
import { useFilterCustom } from './atoms';
import PerpsFilterForm from './PerpsFilterForm';
import { cloneDeep } from 'lodash-es';
import { FilterType } from './index';
import { useTranslations } from 'next-intl';

const FilterContent: FC<{
  setOpen: (open: boolean) => void;
  diff: number;
  form: UseFormReturn<z.infer<typeof filterSchema>>;
  filterType: FilterType;
}> = ({ setOpen, diff, form, filterType }) => {
  const [, setFilterCustom] = useFilterCustom();
  const t = useTranslations();
  const handleApply = useCallback(
    async (e: React.MouseEvent<HTMLButtonElement>) => {
      e.preventDefault();
      const isValid = await form.trigger();
      if (!isValid) return;
      const values = form.getValues();
      setFilterCustom(cloneDeep(values));
      setOpen(false);
    },
    [form, setFilterCustom, setOpen],
  );
  const handleReset = useCallback(
    (e: React.MouseEvent<HTMLButtonElement>) => {
      e.preventDefault();
      form.reset(defaultValues);
      setFilterCustom(cloneDeep(defaultValues));
      setOpen(false);
    },
    [form, setFilterCustom, setOpen],
  );

  return (
    <DrawerContent className="bg-white-100-gradient border-white-100 border backdrop-blur-[60px] [&>div+div]:flex [&>div+div]:flex-col [&>div+div]:overflow-hidden">
      <div className="mx-auto flex w-full flex-1 flex-col overflow-hidden md:h-screen">
        <DrawerHeader className="border-white-200 flex h-12 items-center justify-center border-b p-4">
          <DrawerTitle className="w-full">
            <div className="flex items-center justify-center gap-2">
              <ListFilter className="size-4 flex-shrink-0" />
              <span className="mt-0.5 font-normal">
                {filterType === 'perps'
                  ? t('Perps Filter')
                  : filterType === 'stocks'
                    ? t('Stocks Filter')
                    : filterType === 'commodities'
                      ? t('Commodities Filter')
                      : filterType === 'forex'
                        ? t('Forex Filter')
                        : t('Filter')}
              </span>
              {diff > 0 && (
                <span className="bg-brand-primary/80 flex size-4 items-center justify-center rounded-xs text-xs font-medium">
                  {diff}
                </span>
              )}
              <DrawerClose asChild>
                <X className="ml-auto size-4 cursor-pointer text-slate-500" />
              </DrawerClose>
            </div>
          </DrawerTitle>
        </DrawerHeader>
        <div className="flex h-full flex-col overflow-auto">
          <Form {...form}>
            <form className="flex flex-1 flex-col overflow-y-auto">
              {filterType === 'spots' ? (
                <SpotFilterForm form={form} />
              ) : (
                <PerpsFilterForm form={form} filterType={filterType} />
              )}
            </form>
          </Form>
        </div>
        <DrawerFooter className="border-white-200 mt-auto flex h-15 flex-row items-center justify-between gap-2 border-t">
          <Button
            variant="secondary"
            className="flex-1 rounded-full"
            onClick={handleReset}
          >
            {t('Reset')}
          </Button>
          <Button className="flex-1 rounded-full" onClick={handleApply}>
            {t('Save')}
          </Button>
        </DrawerFooter>
      </div>
    </DrawerContent>
  );
};

export default FilterContent;
