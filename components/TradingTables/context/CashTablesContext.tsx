import { createContext, FC, useState } from 'react';
import { useActivityTable } from '../tables/useActivityTable';
import {
  ActiveTwapType,
  defaultTradingTablesContext,
  ITradingTablesContext,
  TradingTablesColumn,
  TradingTablesTabs,
} from './types';
import { useCashPositionsTable } from '../tables/cash/useCashPositionsTable';

export const CashTradingTablesContext = createContext<ITradingTablesContext>(
  defaultTradingTablesContext,
);

export const CashTableProvider: FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [activeTab, setActiveTab] = useState(TradingTablesTabs.Positions);

  const { positionColumns, positionsData, positionsLoading, positionsError } =
    useCashPositionsTable();

  const { activityColumns, activityData, activityLoading, activityError } =
    useActivityTable({
      enabled: activeTab === TradingTablesTabs.Activity,
    });

  let columns: TradingTablesColumn[] = [];
  let data: unknown[] = [];
  let loading = false;
  let error = null;

  switch (activeTab) {
    case TradingTablesTabs.Positions: {
      columns = positionColumns;
      data = positionsData;
      loading = positionsLoading;
      error = positionsError;
      break;
    }
    case TradingTablesTabs.Activity: {
      columns = activityColumns;
      data = activityData;
      loading = activityLoading;
      error = activityError;
      break;
    }
  }

  return (
    <CashTradingTablesContext.Provider
      value={{
        tradable: true,
        walletAddress: undefined,
        source: undefined,
        activeTab,
        setActiveTab,
        activeTwapType: ActiveTwapType.Active,
        setActiveTwapType: () => {},
        columns,
        data,
        loading,
        error,
        isPaused: false,
        positionsCount: 0,
        openOrdersCount: 0,
        twapCount: 0,
        onMouseLeave: () => {},
        onMouseEnter: () => {},
      }}
    >
      {children}
    </CashTradingTablesContext.Provider>
  );
};
