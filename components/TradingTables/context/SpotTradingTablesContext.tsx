import { createContext, FC, useState } from 'react';
import { useOpenOrdersDataSource } from '../datasource/spot/useOpenOrdersDataSource';
import { usePositionDataSource } from '../datasource/spot/usePositionDataSource';
import { useTradesDataSource } from '../datasource/spot/useTradesDataSource';
import { useOpenOrdersTableColumns } from '../tables/spot/useOpenOrdersTableColumns';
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
// import { useHoldersDataSource } from '../datasource/spot/useHoldersDataSource';
// import { useHoldersTableColumns } from '../tables/spot/useHoldersTableColumns';
// import { useTopTradersDataSource } from '../datasource/spot/useTopTradersDataSource';
// import { useTopTradersTableColumns } from '../tables/spot/useTopTradersTableColumns';
import { hyperSpotUsdcAtom } from '@/components/ActiveWallet/atoms';
import { atom, useAtomValue } from 'jotai';
import { useOrderHistoryDataSource } from '../datasource/spot/useOrderHistoryDataSource';
import { useTradeHistoryDataSource } from '../datasource/spot/useTradeHistoryDataSource';
import { useTwapActiveTable } from '../tables/perps/useTwapActiveTable';
import { useTwapFillHistoryTable } from '../tables/perps/useTwapFillHistoryTable';
import { useTwapHistoryTable } from '../tables/perps/useTwapHistoryTable';
import { useOrderHistoryTableColumns } from '../tables/spot/useOrderHistoryTableColumns';
import { useTradeHistoryTableColumns } from '../tables/spot/useTradeHistoryTableColumns';
import { useActivityTable } from '../tables/useActivityTable';
import { useActiveWallet } from '@/context/wallet';

export const SpotTradingTablesContext = createContext<ITradingTablesContext>(
  defaultTradingTablesContext,
);

const hyperSpotUsdcPositionsAtom = atom((get) => {
  const usdcSpotToken = get(hyperSpotUsdcAtom);
  if (!usdcSpotToken) return null;
  if (usdcSpotToken.amountUSD === '0') return [];
  return [
    {
      isUsdcSpot: true,
      chain: 'hypercore',
      symbol: 'USDC (Crypto)',
      imageUrl: usdcSpotToken.imageUrl,
      amountInUsd: usdcSpotToken?.displayAmount,
      amountInNative: usdcSpotToken?.amountUSD,
      onClick: () => {},
    },
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
  ] as any as PositionItem[];
});

export const SpotTableProvider: FC<{
  children: React.ReactNode;
  isHyperCore?: boolean;
  activeTab: TradingTablesTabs;
  setActiveTab: (tab: TradingTablesTabs) => void;
}> = ({ children, activeTab, setActiveTab, isHyperCore }) => {
  const { wallet } = useActiveWallet();
  const [activeTwapType, setActiveTwapType] = useState(ActiveTwapType.Active);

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
  const { openOrdersData, openOrdersLoading, openOrdersError } =
    useOpenOrdersDataSource();
  const openOrdersColumns = useOpenOrdersTableColumns(openOrdersData);
  const { orderHistoryData, orderHistoryLoading, orderHistoryError } =
    useOrderHistoryDataSource({
      enabled: activeTab === TradingTablesTabs.OrderHistory,
    });
  const orderHistoryColumns = useOrderHistoryTableColumns();
  const { tradeHistoryData, tradeHistoryLoading, tradeHistoryError } =
    useTradeHistoryDataSource({
      enabled: activeTab === TradingTablesTabs.TradeHistory,
    });
  const tradeHistoryColumns = useTradeHistoryTableColumns();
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
  const hyperUsdcPositions = useAtomValue(hyperSpotUsdcPositionsAtom);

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
      columns = positionColumns;

      data = (hyperUsdcPositions || []).concat(positionData);
      loading = positionLoading;
      error = positionError;
      break;
    }
    case TradingTablesTabs.OpenOrders: {
      columns = openOrdersColumns;
      data = openOrdersData;
      loading = openOrdersLoading;
      error = openOrdersError;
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
      }}
    >
      {children}
    </SpotTradingTablesContext.Provider>
  );
};
