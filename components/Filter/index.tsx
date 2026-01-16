import React, { FC, useMemo, useState } from 'react';
import { useTranslations } from 'next-intl';
import { ListFilter } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import { Badge } from '@/components/ui/badge';
import { NumericFormat } from 'react-number-format';
import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils';

export interface FilterField {
  key: string;
  label: string;
  suffix: string;
}

export type FilterValues = Record<string, string>;

interface FilterInputProps {
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
  suffix: string;
}

const FilterInput: FC<FilterInputProps> = ({
  value,
  onChange,
  placeholder,
  suffix,
}) => {
  return (
    <div className="relative flex-1">
      <NumericFormat
        value={value}
        onValueChange={(values, source) => {
          if (source.source === 'prop') return;
          onChange(values.value);
        }}
        className="w-full rounded-lg bg-black/40"
        customInput={Input}
        thousandSeparator
        placeholder={placeholder}
      />
      <span className="pointer-events-none absolute top-1/2 right-2 -translate-y-1/2 text-sm text-slate-500">
        {suffix}
      </span>
    </div>
  );
};

const Filter: FC<{
  fields: FilterField[];
  filters: FilterValues;
  setFilters: (filters: FilterValues) => void;
}> = ({ fields, filters, setFilters }) => {
  const t = useTranslations();
  const [open, setOpen] = useState(false);
  const [tempFilters, setTempFilters] = useState<FilterValues>(filters);

  const filterCount = useMemo(() => {
    let count = 0;
    fields.forEach((field) => {
      const minKey = `${field.key}Min`;
      const maxKey = `${field.key}Max`;
      if (filters[minKey] || filters[maxKey]) count++;
    });
    return count;
  }, [fields, filters]);

  const hasChanges = useMemo(() => {
    return JSON.stringify(tempFilters) !== JSON.stringify(filters);
  }, [tempFilters, filters]);

  const updateTempFilter = (key: string, value: string) => {
    setTempFilters({ ...tempFilters, [key]: value });
  };

  const handleSave = () => {
    setFilters(tempFilters);
    setOpen(false);
  };

  const handleReset = () => {
    const emptyFilters: FilterValues = {};
    fields.forEach((field) => {
      emptyFilters[`${field.key}Min`] = '';
      emptyFilters[`${field.key}Max`] = '';
    });
    setTempFilters(emptyFilters);
  };

  const handleOpenChange = (isOpen: boolean) => {
    setOpen(isOpen);
    if (isOpen) {
      setTempFilters(filters);
    }
  };

  return (
    <Popover open={open} onOpenChange={handleOpenChange}>
      <PopoverTrigger asChild>
        <Button
          className="flex h-8! items-center gap-1.5 px-2! text-sm"
          variant="secondary"
        >
          <ListFilter className="size-4 flex-shrink-0" />
          {filterCount > 0 && (
            <Badge
              variant="default"
              className="size-4.5 rounded-sm p-0 text-xs"
            >
              {filterCount}
            </Badge>
          )}
        </Button>
      </PopoverTrigger>
      <PopoverContent
        align="center"
        className={cn(
          'bg-white-100 border-white-100 w-[280px] rounded-xl border p-3',
          'backdrop-blur-[50px]',
        )}
      >
        <div className="flex flex-col gap-4">
          {fields.map((field) => (
            <div key={field.key} className="flex flex-col gap-2">
              <div className="text-sm text-slate-100">{t(field.label)}</div>
              <div className="flex flex-row gap-2">
                <FilterInput
                  value={tempFilters[`${field.key}Min`] ?? ''}
                  onChange={(v) => updateTempFilter(`${field.key}Min`, v)}
                  placeholder="Min"
                  suffix={field.suffix}
                />
                <FilterInput
                  value={tempFilters[`${field.key}Max`] ?? ''}
                  onChange={(v) => updateTempFilter(`${field.key}Max`, v)}
                  placeholder="Max"
                  suffix={field.suffix}
                />
              </div>
            </div>
          ))}
          <div className="flex gap-2">
            <Button
              onClick={handleReset}
              className="flex-1 rounded-full"
              variant="secondary"
            >
              {t('Reset')}
            </Button>
            <Button
              onClick={handleSave}
              className="flex-1 rounded-full"
              variant="default"
              disabled={!hasChanges}
            >
              {t('Save')}
            </Button>
          </div>
        </div>
      </PopoverContent>
    </Popover>
  );
};

export default Filter;
