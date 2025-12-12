import { useActiveWallet } from '@/context/wallet';
import { createContext, FC, useContext } from 'react';
import { useBalanceTable } from '../tables/balance/useBalanceTable';
import { useVaultHistoryTable } from '../tables/perps/useVaultHistoryTable';
import {
  ActiveTwapType,
  defaultTradingTablesContext,
  ITradingTablesContext,
  TradingTablesColumn,
  TradingTablesTabs,
} from './types';

export const UserVaultsTradingTablesContext = createContext<
  Omit<ITradingTablesContext, 'source'>
>(defaultTradingTablesContext);

export const UserVaultsTableProvider: FC<{
  children: React.ReactNode;
  activeTab: TradingTablesTabs;
  setActiveTab: (tab: TradingTablesTabs) => void;
}> = ({ children, activeTab, setActiveTab }) => {
  const { wallet } = useActiveWallet();
  const { balanceColumns, balanceData, balanceLoading } = useBalanceTable();
  const {
    vaultHistoryColumns,
    vaultHistoryData,
    vaultHistoryLoading,
    vaultHistoryError,
  } = useVaultHistoryTable();

  let columns: TradingTablesColumn[] = [];
  let data: unknown[] = [];
  let loading = false;
  let error = null;

  switch (activeTab) {
    case TradingTablesTabs.Balance: {
      columns = balanceColumns;
      data = balanceData;
      loading = balanceLoading;
      error = null;
      break;
    }
    case TradingTablesTabs.VaultHistory: {
      columns = vaultHistoryColumns;
      data = vaultHistoryData;
      loading = vaultHistoryLoading;
      error = vaultHistoryError;
      break;
    }
  }

  return (
    <UserVaultsTradingTablesContext.Provider
      value={{
        walletAddress: wallet?.ethereumMainAddress as `0x${string}`,
        tradable: true,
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
        selectedRowIds: [],
        setSelectedRowIds: () => {},
        onMouseLeave: () => {},
        onMouseEnter: () => {},
      }}
    >
      {children}
    </UserVaultsTradingTablesContext.Provider>
  );
};

export const useUserVaultsTradingTablesContext = () => {
  return useContext(UserVaultsTradingTablesContext);
};
