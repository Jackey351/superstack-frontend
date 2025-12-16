import { useQueryHyperbeatVault } from '@/context/vault/hyperbeat/hooks/useQueryHyperbeatVault';
import { useActiveWallet } from '@/context/wallet';
import { createContext, FC, useContext } from 'react';
import { useHyperbeatDnVaultPositions } from '../tables/hyperbeat/useHyperbeatDnVaultPositions';
import { useHyperbeatVaultHistoryTable } from '../tables/hyperbeat/useHyperbeatVaultHistoryTable';
import { useHyperbeatVaultPositions } from '../tables/hyperbeat/useHyperbeatVaultPositions';
import {
  ActiveTwapType,
  defaultTradingTablesContext,
  ITradingTablesContext,
  TradingTablesColumn,
  TradingTablesTabs,
} from './types';

export const HyperbeatVaultTablesContext = createContext<
  Omit<ITradingTablesContext, 'source'>
>(defaultTradingTablesContext);

export const HyperbeatVaultTableProvider: FC<{
  children: React.ReactNode;
  vaultDetail: ReturnType<typeof useQueryHyperbeatVault>['data'];
  vaultDetailLoading: boolean;
  isDnToken: boolean;
  activeTab: TradingTablesTabs;
  setActiveTab: (tab: TradingTablesTabs) => void;
}> = ({
  isDnToken,
  children,
  activeTab,
  setActiveTab,
  vaultDetail,
  vaultDetailLoading,
}) => {
  const { wallet } = useActiveWallet();
  const { vaultPositionsColumns } = useHyperbeatVaultPositions();
  const {
    dnVaultPositionsColumns,
    dnVaultPositionsData,
    dnVaultPositionsLoading,
    dnVaultPositionsError,
  } = useHyperbeatDnVaultPositions(vaultDetail?.vaultInfo?.symbol, {
    enabled: isDnToken && activeTab === TradingTablesTabs.Positions,
  });
  const { vaultHistoryColumns, vaultHistoryData, vaultHistoryLoading } =
    useHyperbeatVaultHistoryTable(vaultDetail?.vaultInfo?.address, {
      enabled: activeTab === TradingTablesTabs.Activity,
    });

  let columns: TradingTablesColumn[] = [];
  let data: unknown[] = [];
  let loading = false;
  let error = null;

  switch (activeTab) {
    case TradingTablesTabs.Positions: {
      if (isDnToken) {
        columns = dnVaultPositionsColumns;
        data = dnVaultPositionsData?.data?.positions ?? [];
        loading = dnVaultPositionsLoading;
        error = dnVaultPositionsError;
        break;
      } else {
        columns = vaultPositionsColumns;
        data = vaultDetail?.currentPositions?.detailed ?? [];
        loading = vaultDetailLoading;
        error = null;
      }
      break;
    }
    case TradingTablesTabs.Activity: {
      columns = vaultHistoryColumns;
      data = vaultHistoryData;
      loading = vaultHistoryLoading;
      error = null;
      break;
    }
  }

  return (
    <HyperbeatVaultTablesContext.Provider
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
        positionsCount: vaultDetail?.currentPositions?.detailed?.length ?? 0,
        openOrdersCount: 0,
        twapCount: 0,
        selectedRowIds: [],
        setSelectedRowIds: () => {},
        onMouseLeave: () => {},
        onMouseEnter: () => {},
      }}
    >
      {children}
    </HyperbeatVaultTablesContext.Provider>
  );
};

export const useHyperbeatVaultTablesContext = () => {
  return useContext(HyperbeatVaultTablesContext);
};
