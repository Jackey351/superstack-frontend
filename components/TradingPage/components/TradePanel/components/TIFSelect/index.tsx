import { FormControl, FormField, FormItem } from '@/components/ui/form';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { cn } from '@/lib/utils';
import React, { FC } from 'react';
import { HyperTIF, IOrderServiceContext } from '@/services/OrderService/types';
import Tooltip from '@/components/Tooltip';
import { useTranslations } from 'next-intl';

const TIFSelect: FC<{
  form: IOrderServiceContext['form'];
}> = ({ form }) => {
  const t = useTranslations();

  return (
    <FormField
      control={form.control}
      name={`hyperliquid.tif`}
      render={({ field }) => (
        <FormItem>
          <FormControl>
            <div className="flex items-center">
              <Tooltip
                trigger={
                  <label className="border-b border-dashed border-slate-500/50 text-sm text-slate-500">
                    TIF
                  </label>
                }
                contentClassName="bg-white-300 backdrop-blur-[50px] border border-white-200 px-3 py-2"
              >
                <div className="flex max-w-[240px] flex-col gap-2">
                  <p className="text-xs">{t('Time In Force')}</p>
                  <p className="text-xs text-slate-300">
                    {t('GTC_Description')}
                  </p>
                  <p className="text-xs text-slate-300">
                    {t('IOC_Description')}
                  </p>
                  <p className="text-xs text-slate-300">
                    {t('ALO_Description')}
                  </p>
                </div>
              </Tooltip>
              <Select onValueChange={field.onChange} value={field.value}>
                <SelectTrigger
                  className={cn(
                    'h-8! bg-transparent! py-0! pr-2! pl-2!',
                    'rounded-none! border-x-0! border-y-0!',
                    'focus-within:ring-0!',
                  )}
                >
                  <SelectValue>{field.value.toUpperCase()}</SelectValue>
                </SelectTrigger>
                <SelectContent>
                  {Object.entries(HyperTIF).map(([key, value]) => (
                    <SelectItem key={key} value={value}>
                      {key}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </FormControl>
        </FormItem>
      )}
    />
  );
};

export default TIFSelect;
