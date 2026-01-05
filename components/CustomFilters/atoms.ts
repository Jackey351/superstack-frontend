import { FilterPeriod, FilterTrend } from '@/api/markets';
import { atom, useAtom } from 'jotai';
import { z } from 'zod';
import { defaultValues, filterSchema } from './formSchema';

export enum FilterTab {
  Spot = 'Crypto',
  Perps = 'Perps',
}

const filterPeriodAtom = atom<FilterPeriod>(FilterPeriod.H24);
export const useFilterPeriod = () => {
  return useAtom(filterPeriodAtom);
};

const filterTrendAtom = atom<FilterTrend>(FilterTrend.Trending);
export const useFilterTrend = () => {
  return useAtom(filterTrendAtom);
};

export const filterCustomAtom =
  atom<z.infer<typeof filterSchema>>(defaultValues);

export const useFilterCustom = () => {
  return useAtom(filterCustomAtom);
};

export const searchFilterCustomAtom =
  atom<z.infer<typeof filterSchema>>(defaultValues);

export const useSearchFilterCustom = () => {
  return useAtom(searchFilterCustomAtom);
};
