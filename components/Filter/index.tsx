import React, { FC, useMemo } from 'react';
import { useTranslations } from 'next-intl';
import { SlidersHorizontal } from 'lucide-react';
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
        className="w-full rounded-md bg-black/40"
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

  const filterCount = useMemo(() => {
    let count = 0;
    fields.forEach((field) => {
      const minKey = `${field.key}Min`;
      const maxKey = `${field.key}Max`;
      if (filters[minKey] || filters[maxKey]) count++;
    });
    return count;
  }, [fields, filters]);

  const updateFilter = (key: string, value: string) => {
    setFilters({ ...filters, [key]: value });
  };

  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button
          className="flex h-8! items-center gap-1.5 text-sm"
          variant="secondary"
        >
          <SlidersHorizontal className="size-4" />
          {filterCount > 0 && (
            <Badge variant="default" className="size-5 rounded-md p-0 text-xs">
              {filterCount}
            </Badge>
          )}
        </Button>
      </PopoverTrigger>
      <PopoverContent
        align="start"
        className={cn(
          'bg-white-300 w-[280px] border border-white/10',
          'backdrop-blur-[50px]',
        )}
      >
        <div className="flex flex-col gap-4">
          {fields.map((field) => (
            <div key={field.key} className="flex flex-col gap-2">
              <div className="text-sm text-slate-100">{t(field.label)}</div>
              <div className="flex flex-row gap-2">
                <FilterInput
                  value={filters[`${field.key}Min`] ?? ''}
                  onChange={(v) => updateFilter(`${field.key}Min`, v)}
                  placeholder="Min"
                  suffix={field.suffix}
                />
                <FilterInput
                  value={filters[`${field.key}Max`] ?? ''}
                  onChange={(v) => updateFilter(`${field.key}Max`, v)}
                  placeholder="Max"
                  suffix={field.suffix}
                />
              </div>
            </div>
          ))}
        </div>
      </PopoverContent>
    </Popover>
  );
};

export default Filter;
