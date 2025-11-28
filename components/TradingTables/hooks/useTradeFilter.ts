import { atom, useAtom } from 'jotai';
import {
  tradeFilterDefaultValues,
  TradeFilterFormData,
} from '../components/TradeFilter/formSchema';
import { useCallback } from 'react';

const tradeFilterAtom = atom<TradeFilterFormData>(tradeFilterDefaultValues);

export const useTradeFilter = () => {
  const [filterData, setFilterData] = useAtom(tradeFilterAtom);

  const applyTradeFilter = useCallback(
    (fn: (data: TradeFilterFormData) => TradeFilterFormData) => {
      setFilterData((prev) => fn(prev));
    },
    [setFilterData],
  );

  const resetTradeFilter = useCallback(() => {
    setFilterData(tradeFilterDefaultValues);
  }, [setFilterData]);

  return { filterData, applyTradeFilter, resetTradeFilter };
};
