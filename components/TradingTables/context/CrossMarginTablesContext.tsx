import { createContext, FC, useContext, useMemo } from 'react';
import {
  defaultTradingTablesContext,
  ITradingTablesContext,
  TradingTablesTabs,
} from './types';
import { useCrossMarginCollateral } from '../tables/crossmargin/useCrossMarginCollateral';
import { useCrossMarginInterestHistory } from '../tables/crossmargin/useCrossMarginInterestHistory';
import { useCrossMarginOrderHistory } from '../tables/crossmargin/useCrossMarginOrderHistory';

export const CrossMarginTablesContext = createContext<
  Omit<ITradingTablesContext, 'source'>
>(defaultTradingTablesContext);

export const CrossMarginTablesProvider: FC<{
  children: React.ReactNode;
  loading: boolean;
  activeTab: TradingTablesTabs;
  setActiveTab: (tab: TradingTablesTabs) => void;
}> = ({ children, activeTab, setActiveTab }) => {
  const collateral = useCrossMarginCollateral();
  const orderHistory = useCrossMarginOrderHistory({ limit: 30, offset: 0 });
  const interestHistory = useCrossMarginInterestHistory({
    limit: 30,
    offset: 0,
  });

  const { columns, data, loading } = useMemo(() => {
    switch (activeTab) {
      case TradingTablesTabs.Collateral: {
        return {
          columns: collateral.columns,
          data: collateral.data,
          loading: collateral.loading,
        };
      }
      case TradingTablesTabs.OrderHistory: {
        return {
          columns: orderHistory.columns,
          data: orderHistory.data,
          loading: orderHistory.loading,
        };
      }
      case TradingTablesTabs.InterestHistory: {
        return {
          columns: interestHistory.columns,
          data: interestHistory.data,
          loading: interestHistory.loading,
        };
      }
      default: {
        return {
          columns: [],
          data: [],
          loading: false,
        };
      }
    }
  }, [activeTab, collateral, orderHistory, interestHistory]);

  return (
    <CrossMarginTablesContext.Provider
      value={{
        walletAddress: undefined,
        tradable: true,
        activeTab,
        setActiveTab,
        activeTwapType: defaultTradingTablesContext.activeTwapType,
        setActiveTwapType: () => {},
        columns,
        data,
        loading,
        error: null,
        isPaused: false,
        positionsCount: 0,
        openOrdersCount: 0,
        twapCount: 0,
        selectedRowIds: [],
        setSelectedRowIds: () => {},
        onMouseLeave: () => {},
        onMouseEnter: () => {},
      }}
    >
      {children}
    </CrossMarginTablesContext.Provider>
  );
};

export const useCrossMarginTablesContext = () => {
  return useContext(CrossMarginTablesContext);
};
