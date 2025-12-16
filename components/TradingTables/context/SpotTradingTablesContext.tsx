import { createContext, FC, useState } from 'react';
// import { useOpenOrdersDataSource } from '../datasource/spot/useOpenOrdersDataSource';
import { usePositionDataSource } from '../datasource/spot/usePositionDataSource';
import { useTradesDataSource } from '../datasource/spot/useTradesDataSource';
// import { useOpenOrdersTableColumns } from '../tables/spot/useOpenOrdersTableColumns';
import {
  PositionItem,
  usePositionTableColumns,
} from '../tables/spot/usePositionTableColumns';
import { useTradesTableColumns } from '../tables/spot/useTradesTableColumns';
import {
  ActiveTwapType,
  defaultTradingTablesContext,
  ITradingTablesContext,
  TradingTablesColumn,
  TradingTablesTabs,
} from './types';
import { useActiveWallet } from '@/context/wallet';
// import { useOrderHistoryDataSource } from '../datasource/spot/useOrderHistoryDataSource';
// import { useTradeHistoryDataSource } from '../datasource/spot/useTradeHistoryDataSource';
import { useBalanceTable } from '../tables/balance/useBalanceTable';
import { useTwapActiveTable } from '../tables/perps/useTwapActiveTable';
import { useTwapFillHistoryTable } from '../tables/perps/useTwapFillHistoryTable';
import { useTwapHistoryTable } from '../tables/perps/useTwapHistoryTable';
// import { useOrderHistoryTableColumns } from '../tables/spot/useOrderHistoryTableColumns';
// import { useTradeHistoryTableColumns } from '../tables/spot/useTradeHistoryTableColumns';
import { useActivityTable } from '../tables/useActivityTable';
import { useOrderHistoryTable } from '../tables/orderhistory/useOrderHistoryTable';
import { useTradeHistoryTable } from '../tables/tradehistory/useTradeHistoryTable';
import { useOpenOrdersTable } from '../tables/openorders/useOpenOrdersTable';

export const SpotTradingTablesContext = createContext<ITradingTablesContext>(
  defaultTradingTablesContext,
);

export const SpotTableProvider: FC<{
  children: React.ReactNode;
  isHyperCore?: boolean;
  activeTab: TradingTablesTabs;
  setActiveTab: (tab: TradingTablesTabs) => void;
}> = ({ children, activeTab, setActiveTab, isHyperCore }) => {
  const { wallet } = useActiveWallet();
  const [activeTwapType, setActiveTwapType] = useState(ActiveTwapType.Active);
  const [selectedRowIds, setSelectedRowIds] = useState<string[]>([]);

  const {
    tradesData,
    tradesLoading,
    tradesError,
    isTradesPaused,
    handleTradesMouseLeave,
    handleTradesMouseEnter,
  } = useTradesDataSource({ enabled: activeTab === TradingTablesTabs.Trades });
  const tradesColumns = useTradesTableColumns({
    showTrader: !isHyperCore,
    showTaker: isHyperCore,
    showMaker: isHyperCore,
  });
  const { positionData, positionLoading, positionError } =
    usePositionDataSource();
  const positionColumns = usePositionTableColumns(
    positionData as PositionItem[],
  );

  const { balanceColumns, balanceData, balanceLoading } = useBalanceTable();

  const { openOrdersColumns, openOrdersData, openOrdersLoading } =
    useOpenOrdersTable({
      isCurrentWallet: true,
      walletAddress: wallet?.ethereumAddress,
      enabled: activeTab === TradingTablesTabs.OrderHistory,
      selectedRowIds,
      setSelectedRowIds,
    });
  // const openOrdersColumns = useOpenOrdersTableColumns(openOrdersData);
  // const { orderHistoryData, orderHistoryLoading, orderHistoryError } =
  //   useOrderHistoryDataSource({
  //     enabled: activeTab === TradingTablesTabs.OrderHistory,
  //   });
  // const orderHistoryColumns = useOrderHistoryTableColumns();

  const {
    orderHistoryColumns,
    orderHistoryData,
    orderHistoryLoading,
    orderHistoryError,
  } = useOrderHistoryTable({
    isCurrentWallet: true,
    walletAddress: wallet?.ethereumAddress,
    vaultChildAddresses: undefined,
    enabled: activeTab === TradingTablesTabs.OrderHistory,
  });

  const {
    tradeHistoryColumns,
    tradeHistoryData,
    tradeHistoryLoading,
    tradeHistoryError,
  } = useTradeHistoryTable({
    isCurrentWallet: true,
    walletAddress: wallet?.ethereumAddress,
    vaultChildAddresses: undefined,
    enabled: activeTab === TradingTablesTabs.TradeHistory,
  });
  // const tradeHistoryColumns = useTradeHistoryTableColumns();
  const { twapActiveColumns, twapActiveData } = useTwapActiveTable({
    walletAddress: wallet?.ethereumAddress,
    isPerps: false,
    tradable: !!wallet?.ethereumAddress,
  });
  const { twapHistoryColumns, twapHistoryData } = useTwapHistoryTable({
    walletAddress: wallet?.ethereumAddress,
    isPerps: false,
  });
  const { twapFillHistoryColumns, twapFillHistoryData } =
    useTwapFillHistoryTable({
      walletAddress: wallet?.ethereumAddress,
      isPerps: false,
    });

  const { activityColumns, activityData, activityLoading, activityError } =
    useActivityTable({
      enabled: activeTab === TradingTablesTabs.Activity,
    });

  let columns: TradingTablesColumn[] = [];
  let data: unknown[] = [];
  let loading = false;
  let error = null;
  let isPaused = false;
  let onMouseLeave = () => {};
  let onMouseEnter = () => {};

  switch (activeTab) {
    case TradingTablesTabs.Trades: {
      columns = tradesColumns;
      data = tradesData;
      loading = tradesLoading;
      error = tradesError;
      isPaused = isTradesPaused;
      onMouseLeave = handleTradesMouseLeave;
      onMouseEnter = handleTradesMouseEnter;
      break;
    }
    // case TradingTablesTabs.Holders: {
    //   columns = holdersColumns;
    //   data = holdersData;
    //   loading = holdersLoading;
    //   error = holdersError;
    //   break;
    // }
    // case TradingTablesTabs.TopTraders: {
    //   columns = topTradersColumns;
    //   data = topTradersData;
    //   loading = topTradersLoading;
    //   error = topTradersError;
    //   break;
    // }
    case TradingTablesTabs.Positions: {
      columns = positionColumns;
      data = positionData;
      loading = positionLoading;
      error = positionError;
      break;
    }
    case TradingTablesTabs.Balance: {
      columns = balanceColumns;
      loading = balanceLoading;
      data = balanceData;
      loading = false;
      error = null;
      break;
    }
    case TradingTablesTabs.OpenOrders: {
      columns = openOrdersColumns;
      data = openOrdersData;
      loading = openOrdersLoading;
      error = null;
      break;
    }
    case TradingTablesTabs.OrderHistory: {
      columns = orderHistoryColumns;
      data = orderHistoryData;
      loading = orderHistoryLoading;
      error = orderHistoryError ?? null;
      break;
    }
    case TradingTablesTabs.TradeHistory: {
      columns = tradeHistoryColumns;
      data = tradeHistoryData;
      loading = tradeHistoryLoading;
      error = tradeHistoryError ?? null;
      break;
    }
    case TradingTablesTabs.Activity: {
      columns = activityColumns;
      data = activityData;
      loading = activityLoading;
      error = activityError;
      break;
    }
    case TradingTablesTabs.TWAP: {
      switch (activeTwapType) {
        case ActiveTwapType.Active: {
          columns = twapActiveColumns;
          data = twapActiveData;
          loading = false;
          error = null;
          break;
        }
        case ActiveTwapType.History: {
          columns = twapHistoryColumns;
          data = twapHistoryData;
          loading = false;
          error = null;
          break;
        }
        case ActiveTwapType.FillHistory: {
          columns = twapFillHistoryColumns;
          data = twapFillHistoryData;
          loading = false;
          error = null;
          break;
        }
      }
      break;
    }
  }

  return (
    <SpotTradingTablesContext.Provider
      value={{
        walletAddress: wallet?.ethereumAddress,
        tradable: !!wallet?.ethereumAddress,
        source: undefined,
        activeTab,
        setActiveTab,
        activeTwapType,
        setActiveTwapType,
        columns,
        data,
        loading,
        error,
        isPaused,
        positionsCount: positionData.length,
        openOrdersCount: openOrdersData.length,
        twapCount: twapActiveData.length,
        onMouseLeave,
        onMouseEnter,
        selectedRowIds,
        setSelectedRowIds,
      }}
    >
      {children}
    </SpotTradingTablesContext.Provider>
  );
};
