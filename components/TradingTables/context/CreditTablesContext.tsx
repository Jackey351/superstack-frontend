import { useActiveWallet } from '@/context/wallet';
import { createContext, FC, useContext } from 'react';
import { useCreditOrderHistory } from '../tables/crossmargin/useCrossMarginCreditOrderHistory';
import { useCreditPositionHistory } from '../tables/crossmargin/useCreditPositionHistory';
import { useCreditPositions } from '../tables/crossmargin/useCreditPositions';
import {
  ActiveTwapType,
  defaultTradingTablesContext,
  ITradingTablesContext,
  TradingTablesColumn,
  TradingTablesTabs,
} from './types';

export const CreditTablesContext = createContext<
  Omit<ITradingTablesContext, 'source'>
>(defaultTradingTablesContext);

export const CreditTablesProvider: FC<{
  children: React.ReactNode;
  loading: boolean;
  activeTab: TradingTablesTabs;
  setActiveTab: (tab: TradingTablesTabs) => void;
}> = ({ children, loading, activeTab, setActiveTab }) => {
  const { wallet } = useActiveWallet();
  const {
    columns: positionsColumns,
    data: positionsData,
    loading: positionsLoading,
  } = useCreditPositions();
  const {
    columns: positionHistoryColumns,
    data: positionHistoryData,
    loading: positionHistoryLoading,
  } = useCreditPositionHistory();
  const {
    columns: orderHistoryColumns,
    data: orderHistoryData,
    loading: orderHistoryLoading,
  } = useCreditOrderHistory();

  let columns: TradingTablesColumn[] = [];
  let data: unknown[] = [];
  let tabLoading = loading;
  const error = null;

  switch (activeTab) {
    case TradingTablesTabs.Positions: {
      columns = positionsColumns;
      data = positionsData;
      tabLoading = positionsLoading;
      break;
    }
    case TradingTablesTabs.PositionHistory: {
      columns = positionHistoryColumns;
      data = positionHistoryData;
      tabLoading = positionHistoryLoading;
      break;
    }
    case TradingTablesTabs.OrderHistory: {
      columns = orderHistoryColumns;
      data = orderHistoryData;
      tabLoading = orderHistoryLoading;
      break;
    }
  }

  return (
    <CreditTablesContext.Provider
      value={{
        walletAddress: wallet?.ethereumMainAddress as `0x${string}`,
        tradable: true,
        activeTab,
        setActiveTab,
        activeTwapType: ActiveTwapType.Active,
        setActiveTwapType: () => {},
        columns,
        data,
        loading: tabLoading,
        error,
        isPaused: false,
        positionsCount: positionsData?.length || 0,
        openOrdersCount: 0,
        twapCount: 0,
        selectedRowIds: [],
        setSelectedRowIds: () => {},
        onMouseLeave: () => {},
        onMouseEnter: () => {},
      }}
    >
      {children}
    </CreditTablesContext.Provider>
  );
};

export const useCreditTablesContext = () => {
  return useContext(CreditTablesContext);
};
