import { useActiveWallet } from '@/context/wallet';
import { createContext, FC, useContext } from 'react';
import { useVaultHistoryTable } from '../tables/perps/useVaultHistoryTable';
import { useVaultPositionsTable } from '../tables/perps/useVaultPositionsTable';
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
  const {
    vaultPositionsColumns,
    vaultPositionsData,
    vaultPositionsLoading,
    vaultPositionsError,
  } = useVaultPositionsTable();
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
    case TradingTablesTabs.VaultPositions: {
      columns = vaultPositionsColumns;
      data = vaultPositionsData;
      loading = vaultPositionsLoading;
      error = vaultPositionsError;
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
        positionsCount: vaultPositionsData.length,
        openOrdersCount: 0,
        twapCount: 0,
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
