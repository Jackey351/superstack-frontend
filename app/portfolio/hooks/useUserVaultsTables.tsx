import {
  TradingTablesColumn,
  TradingTablesTabs,
} from '@/components/TradingTables/context/types';
import { atom, useAtom } from 'jotai';
import { useMemo } from 'react';

interface TableData {
  columns: TradingTablesColumn[];
  data: unknown[];
  loading: boolean;
  error: Error | null;
}

interface UseUserVaultsTablesReturn extends TableData {
  activeTab: TradingTablesTabs;
  setActiveTab: (tab: TradingTablesTabs) => void;
}

const DEFAULT_TABLE_DATA: TableData = {
  columns: [],
  data: [],
  loading: false,
  error: null,
};

const activeTabAtom = atom(TradingTablesTabs.Positions);

export const useUserVaultsTables = (): UseUserVaultsTablesReturn => {
  const [activeTab, setActiveTab] = useAtom(activeTabAtom);
  const tableDataMap = useMemo(
    () => ({
      [TradingTablesTabs.Positions]: {
        columns: [],
        data: [],
        loading: false,
        error: null,
      },
      [TradingTablesTabs.TradeHistory]: {
        columns: [],
        data: [],
        loading: false,
        error: null,
      },
      [TradingTablesTabs.Activity]: {
        columns: [],
        data: [],
        loading: false,
        error: null,
      },
    }),
    [],
  );

  const currentTableData = useMemo(() => {
    return (
      tableDataMap[activeTab as keyof typeof tableDataMap] || DEFAULT_TABLE_DATA
    );
  }, [tableDataMap, activeTab]);

  return useMemo(
    () => ({
      activeTab,
      setActiveTab,
      ...currentTableData,
    }),
    [activeTab, setActiveTab, currentTableData],
  );
};
