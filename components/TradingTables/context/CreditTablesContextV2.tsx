import PerpsIcon from '@/components/PerpsIcon';
import Tooltip from '@/components/Tooltip';
import { cn } from '@/lib/utils';
import { createContext, FC, useContext, useMemo } from 'react';
import {
  defaultTradingTablesContext,
  ITradingTablesContext,
  TradingTablesColumn,
  TradingTablesTabs,
} from './types';

// Hardcoded data for Collateral table
const collateralData = [
  {
    coin: 'USDC',
    balance: '200.31',
    value: '200.31',
    availableToWithdraw: '200.31',
  },
  {
    coin: 'BTC',
    balance: '0.01',
    value: '10,200.11',
    availableToWithdraw: '0.006',
  },
  {
    coin: 'ETH',
    balance: '3.61',
    value: '9,819.33',
    availableToWithdraw: '2.32',
  },
  {
    coin: 'SOL',
    balance: '0.00',
    value: '0.00',
    availableToWithdraw: '0.00',
  },
  {
    coin: 'HYPE',
    balance: '0.00',
    value: '0.00',
    availableToWithdraw: '0.00',
  },
];

// Hardcoded data for Order History table
const orderHistoryData = [
  {
    time: '10/3/2025 11:33:00',
    action: 'Transfer',
    amount: '100 USDC',
  },
  {
    time: '10/3/2025 11:33:00',
    action: 'Repay',
    amount: '100 USDC',
  },
  {
    time: '10/3/2025 11:33:00',
    action: 'Borrow',
    amount: '100 USDC',
  },
  {
    time: '10/3/2025 11:33:00',
    action: 'Liquidation',
    amount: '0.0014 BTC',
  },
];

// Hardcoded data for Interest History table
const interestHistoryData = [
  {
    time: '25/07/07 20:20:10',
    coin: 'USDC',
    interestPaid: '0.0004 USDC',
  },
  {
    time: '25/07/07 20:20:10',
    coin: 'USDC',
    interestPaid: '0.0004 USDC',
  },
  {
    time: '25/07/07 20:20:10',
    coin: 'USDC',
    interestPaid: '0.0004 USDC',
  },
  {
    time: '25/07/07 20:20:10',
    coin: 'USDC',
    interestPaid: '0.0004 USDC',
  },
];

// Collateral columns
const collateralColumns: TradingTablesColumn[] = [
  {
    header: 'Coin',
    headerClassName: 'w-1/4',
    cell: (row: (typeof collateralData)[0]) => (
      <div className="flex items-center gap-2">
        <PerpsIcon className="size-5 rounded-full" coin={row.coin} />
        <span className="font-sans text-sm">{row.coin}</span>
      </div>
    ),
  },
  {
    header: 'Balance',
    headerClassName: 'w-1/4',
    cell: (row: (typeof collateralData)[0]) => (
      <span className={cn(!Number(row.balance) && 'text-slate-500')}>
        {row.balance}
      </span>
    ),
  },
  {
    header: 'Value',
    headerClassName: 'w-1/4',
    cell: (row: (typeof collateralData)[0]) => (
      <span className={cn(row.value === '0.00' && 'text-slate-500')}>
        ${row.value}
      </span>
    ),
  },
  {
    header: (
      <div>
        <Tooltip
          trigger={
            <span className="cursor-pointer underline decoration-dashed">
              Available to Withdraw/Trade
            </span>
          }
        >
          Amount available to trade for non-eligible margin assets or withdraw
          externally
        </Tooltip>
      </div>
    ),
    headerClassName: 'w-1/4',
    cell: (row: (typeof collateralData)[0]) => (
      <span
        className={cn(!Number(row.availableToWithdraw) && 'text-slate-500')}
      >
        {row.availableToWithdraw}
      </span>
    ),
  },
];

// Order History columns
const orderHistoryColumns: TradingTablesColumn[] = [
  {
    header: 'Time',
    headerClassName: 'w-1/3',
    cell: (row: (typeof orderHistoryData)[0]) => <span>{row.time}</span>,
  },
  {
    header: 'Action',
    headerClassName: 'w-1/3',
    cell: (row: (typeof orderHistoryData)[0]) => (
      <span className="font-sans text-sm">{row.action}</span>
    ),
  },
  {
    header: 'Amount',
    headerClassName: 'w-1/3',
    cell: (row: (typeof orderHistoryData)[0]) => <span>{row.amount}</span>,
  },
];

// Interest History columns
const interestHistoryColumns: TradingTablesColumn[] = [
  {
    header: 'Time',
    headerClassName: 'w-1/3',
    cell: (row: (typeof interestHistoryData)[0]) => <span>{row.time}</span>,
  },
  {
    header: 'Coin',
    headerClassName: 'w-1/3',
    cell: (row: (typeof interestHistoryData)[0]) => (
      <div className="flex items-center gap-2">
        <PerpsIcon className="size-5 rounded-full" coin={row.coin} />
        <span className="font-sans text-sm">{row.coin}</span>
      </div>
    ),
  },
  {
    header: 'Interest Paid',
    headerClassName: 'w-1/3',
    cell: (row: (typeof interestHistoryData)[0]) => (
      <span>{row.interestPaid}</span>
    ),
  },
];

export const CreditTablesContextV2 = createContext<
  Omit<ITradingTablesContext, 'source'>
>(defaultTradingTablesContext);

export const CreditTablesProviderV2: FC<{
  children: React.ReactNode;
  loading: boolean;
  activeTab: TradingTablesTabs;
  setActiveTab: (tab: TradingTablesTabs) => void;
}> = ({ children, loading, activeTab, setActiveTab }) => {
  const { columns, data } = useMemo(() => {
    switch (activeTab) {
      case TradingTablesTabs.Collateral: {
        return {
          columns: collateralColumns,
          data: collateralData,
        };
      }
      case TradingTablesTabs.OrderHistory: {
        return {
          columns: orderHistoryColumns,
          data: orderHistoryData,
        };
      }
      case TradingTablesTabs.InterestHistory: {
        return {
          columns: interestHistoryColumns,
          data: interestHistoryData,
        };
      }
      default: {
        return {
          columns: [],
          data: [],
        };
      }
    }
  }, [activeTab]);

  return (
    <CreditTablesContextV2.Provider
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
    </CreditTablesContextV2.Provider>
  );
};

export const useCreditTablesContextV2 = () => {
  return useContext(CreditTablesContextV2);
};
