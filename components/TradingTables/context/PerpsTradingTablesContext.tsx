import { useActiveWallet } from '@/context/wallet';
import { createContext, FC, useContext, useState } from 'react';
import { useBalanceTable } from '../tables/balance/useBalanceTable';
import { useOrderHistoryTable } from '../tables/orderhistory/useOrderHistoryTable';
import { useFundingHistoryTable } from '../tables/perps/useFundingHistoryTable';
// import { usePerpsOpenOrdersTable } from '../tables/perps/useOpenOrders';
import { usePerpsLeaderboardTable } from '../tables/perps/usePerpsLeaderboardTable';
import { usePerpsPositionTable } from '../tables/perps/usePositionTable';
// import { usePerpsTradeHistoryTable } from '../tables/perps/useTradeHistoryTable';
import { useTwapActiveTable } from '../tables/perps/useTwapActiveTable';
import { useTwapFillHistoryTable } from '../tables/perps/useTwapFillHistoryTable';
import { useTwapHistoryTable } from '../tables/perps/useTwapHistoryTable';
import { useVaultDepositorsTable } from '../tables/perps/useVaultDepositorsTable';
import { useVaultHistoryTable } from '../tables/perps/useVaultHistoryTable';
import { useTradeHistoryTable } from '../tables/tradehistory/useTradeHistoryTable';
import { useTradesTable } from '../tables/trades/useTradesTable';
import { useActivityTable } from '../tables/useActivityTable';
import {
  ActiveTwapType,
  defaultTradingTablesContext,
  ITradingTablesContext,
  PerpsTradingTablesSource,
  TradingTablesColumn,
  TradingTablesTabs,
} from './types';
import { useOpenOrdersTable } from '../tables/openorders/useOpenOrdersTable';
import { usePositionHistoryTable } from '../tables/positionshistory/usePositionHistoryTable';

export const PerpsTradingTablesContext = createContext<ITradingTablesContext>(
  defaultTradingTablesContext,
);

export const PerpsTableProvider: FC<{
  children: React.ReactNode;
  source: PerpsTradingTablesSource;
  activeTab: TradingTablesTabs;
  setActiveTab: (tab: TradingTablesTabs) => void;
  walletAddress: string | undefined;
  vaultChildAddresses?: string[];
  isSpotTrades?: boolean;
}> = ({
  children,
  source,
  activeTab,
  setActiveTab,
  walletAddress,
  vaultChildAddresses,
}) => {
  const { wallet } = useActiveWallet();
  const tradable = wallet?.ethereumAddress === walletAddress;
  const [activeTwapType, setActiveTwapType] = useState(ActiveTwapType.Active);
  const [selectedRowIds, setSelectedRowIds] = useState<string[]>([]);
  const { balanceColumns, balanceData, balanceLoading } = useBalanceTable();
  const {
    tradesColumns,
    tradesData,
    tradesLoading,
    tradesError,
    isTradesPaused,
    handleTradesMouseLeave,
    handleTradesMouseEnter,
  } = useTradesTable({
    isPerps: source === PerpsTradingTablesSource.TradingPage,
  });
  const {
    leaderboardColumns,
    leaderboardData,
    leaderboardLoading,
    leaderboardError,
  } = usePerpsLeaderboardTable(source === PerpsTradingTablesSource.TradingPage);
  // const {
  //   tradeHistoryColumns,
  //   tradeHistoryData,
  //   tradeHistoryLoading,
  //   tradeHistoryError,
  // } = usePerpsTradeHistoryTable({
  //   walletAddress,
  //   vaultChildAddresses,
  //   source,
  //   initialEnabled: activeTab === TradingTablesTabs.TradeHistory,
  // });
  const {
    tradeHistoryColumns,
    tradeHistoryData,
    tradeHistoryLoading,
    tradeHistoryError,
  } = useTradeHistoryTable({
    isCurrentWallet: tradable,
    walletAddress,
    vaultChildAddresses,
    enabled: activeTab === TradingTablesTabs.TradeHistory,
  });
  const {
    orderHistoryColumns,
    orderHistoryData,
    orderHistoryLoading,
    orderHistoryError,
  } = useOrderHistoryTable({
    isCurrentWallet: tradable,
    walletAddress,
    vaultChildAddresses,
    enabled: activeTab === TradingTablesTabs.OrderHistory,
  });
  const { positionColumns, positionsData, positionsLoading, positionsError } =
    usePerpsPositionTable({
      walletAddress,
      tradable,
      source,
      selectedRowIds,
    });
  const { openOrdersColumns, openOrdersData, openOrdersLoading } =
    useOpenOrdersTable({
      walletAddress,
      isCurrentWallet: tradable,
      selectedRowIds,
      setSelectedRowIds,
    });
  const { twapActiveColumns, twapActiveData } = useTwapActiveTable({
    isPerps: true,
    walletAddress,
    tradable,
  });
  const { twapHistoryColumns, twapHistoryData } = useTwapHistoryTable({
    isPerps: true,
    walletAddress,
  });
  const { twapFillHistoryColumns, twapFillHistoryData } =
    useTwapFillHistoryTable({
      isPerps: true,
      walletAddress,
    });
  const {
    fundingHistoryColumns,
    fundingHistoryData,
    fundingHistoryLoading,
    fundingHistoryError,
  } = useFundingHistoryTable({
    walletAddress,
    vaultChildAddresses,
    initialEnabled: activeTab === TradingTablesTabs.FundingHistory,
  });
  const { activityColumns, activityData, activityLoading, activityError } =
    useActivityTable({
      enabled: activeTab === TradingTablesTabs.Activity,
    });
  const {
    vaultDepositorsColumns,
    vaultDepositorsData,
    vaultDepositorsLoading,
    vaultDepositorsError,
    handleVaultDepositorsRowClick,
  } = useVaultDepositorsTable();
  const {
    vaultHistoryColumns,
    vaultHistoryData,
    vaultHistoryLoading,
    vaultHistoryError,
    handleVaultHistoryRowClick,
  } = useVaultHistoryTable();
  const {
    positionHistoryColumns,
    positionHistoryData,
    positionHistoryLoading,
    positionHistoryError,
  } = usePositionHistoryTable({
    walletAddress,
    vaultChildAddresses,
    enabled: activeTab === TradingTablesTabs.PositionHistory,
  });

  let columns: TradingTablesColumn[] = [];
  let data: unknown[] = [];
  let loading = false;
  let error = null;
  let isPaused = false;
  let onMouseLeave = () => {};
  let onMouseEnter = () => {};
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  let onRowClick: ((row: any) => void) | undefined = undefined;

  switch (activeTab) {
    case TradingTablesTabs.Balance: {
      columns = balanceColumns;
      data = balanceData;
      loading = balanceLoading;
      error = null;
      break;
    }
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
    case TradingTablesTabs.Holders: {
      columns = leaderboardColumns;
      data = leaderboardData;
      loading = leaderboardLoading;
      error = leaderboardError;
      break;
    }
    case TradingTablesTabs.Positions: {
      columns = positionColumns;
      data = positionsData;
      loading = positionsLoading;
      error = positionsError;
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
      error = orderHistoryError;
      break;
    }
    case TradingTablesTabs.TradeHistory: {
      columns = tradeHistoryColumns;
      data = tradeHistoryData;
      loading = tradeHistoryLoading;
      error = tradeHistoryError;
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
    case TradingTablesTabs.PositionHistory: {
      columns = positionHistoryColumns;
      data = positionHistoryData;
      loading = positionHistoryLoading;
      error = positionHistoryError;
      break;
    }
    case TradingTablesTabs.FundingHistory: {
      columns = fundingHistoryColumns;
      data = fundingHistoryData;
      loading = fundingHistoryLoading;
      error = fundingHistoryError;
      break;
    }
    case TradingTablesTabs.Activity: {
      columns = activityColumns;
      data = activityData;
      loading = activityLoading;
      error = activityError;
      break;
    }
    case TradingTablesTabs.VaultDepositors: {
      columns = vaultDepositorsColumns;
      data = vaultDepositorsData;
      loading = vaultDepositorsLoading;
      error = vaultDepositorsError;
      onRowClick = handleVaultDepositorsRowClick;
      break;
    }
    case TradingTablesTabs.VaultHistory: {
      columns = vaultHistoryColumns;
      data = vaultHistoryData;
      loading = vaultHistoryLoading;
      error = vaultHistoryError;
      onRowClick = handleVaultHistoryRowClick;
      break;
    }
  }

  return (
    <PerpsTradingTablesContext.Provider
      value={{
        walletAddress: walletAddress as `0x${string}`,
        tradable: wallet?.ethereumAddress === walletAddress,
        source,
        activeTab,
        setActiveTab,
        activeTwapType,
        setActiveTwapType,
        columns,
        data,
        loading,
        error: error ?? null,
        isPaused,
        positionsCount: positionsData.length,
        openOrdersCount: openOrdersData.length,
        twapCount: twapActiveData.length,
        onMouseLeave,
        onMouseEnter,
        onRowClick,
        selectedRowIds,
        setSelectedRowIds,
      }}
    >
      {children}
    </PerpsTradingTablesContext.Provider>
  );
};

export const usePerpsTradingTablesContext = () => {
  return useContext(PerpsTradingTablesContext);
};
