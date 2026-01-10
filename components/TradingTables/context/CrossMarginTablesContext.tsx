import PerpsIcon from '@/components/PerpsIcon';
import Tooltip from '@/components/Tooltip';
import { cn } from '@/lib/utils';
import Link from 'next/link';
import { createContext, FC, useContext, useEffect, useMemo } from 'react';
import {
  defaultTradingTablesContext,
  ITradingTablesContext,
  TradingTablesColumn,
  TradingTablesTabs,
} from './types';
import { useTranslations } from 'next-intl';
import { useCrossMarginInterestHistory } from '../tables/crossmargin/useCrossMarginInterestHistory';
import { useCreditOrderHistory } from '../tables/crossmargin/useCrossMarginCreditOrderHistory';
import { useQueryAssetsByIds } from '@/app/margin/hooks/useQueryAssetsByIds';
import { useActiveWallet } from '@/context/wallet';

const COIN_TO_PAIR_NAME: Record<string, string> = {
  BTC: 'UBTC_USDC',
  ETH: 'UETH_USDC',
  SOL: 'USOL_USDC',
  HYPE: 'HYPE_USDC',
};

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

const createCollateralColumns = (
  t: ReturnType<typeof useTranslations>,
): TradingTablesColumn[] => [
  {
    header: t('Coin'),
    headerClassName: 'w-1/4',
    cell: (row: (typeof collateralData)[0]) => {
      const pairName = COIN_TO_PAIR_NAME[row.coin];
      const content = (
        <div className="inline-flex items-center gap-2">
          <PerpsIcon className="size-5 rounded-full" coin={row.coin} />
          <span className="font-sans text-sm">{row.coin}</span>
        </div>
      );
      if (pairName) {
        return (
          <Link
            href={`/hypercore/${pairName}`}
            className="inline-flex"
            onClick={(e) => e.stopPropagation()}
          >
            {content}
          </Link>
        );
      }
      return content;
    },
  },
  {
    header: t('Balance'),
    headerClassName: 'w-1/4',
    cell: (row: (typeof collateralData)[0]) => (
      <span className={cn(!Number(row.balance) && 'text-slate-500')}>
        {row.balance}
      </span>
    ),
  },
  {
    header: t('Value'),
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
            <span className="underline decoration-slate-500/70 decoration-dashed underline-offset-5">
              {t('Available to Withdraw/Trade')}
            </span>
          }
        >
          {t(
            'Amount available to trade for non-eligible margin assets or withdraw externally',
          )}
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

export const CrossMarginTablesContext = createContext<
  Omit<ITradingTablesContext, 'source'>
>(defaultTradingTablesContext);

export const CrossMarginTablesProvider: FC<{
  children: React.ReactNode;
  loading: boolean;
  activeTab: TradingTablesTabs;
  setActiveTab: (tab: TradingTablesTabs) => void;
}> = ({ children, loading: externalLoading, activeTab, setActiveTab }) => {
  const t = useTranslations();
  const { wallet } = useActiveWallet();
  const orderHistory = useCreditOrderHistory();
  const interestHistory = useCrossMarginInterestHistory();
  const { data: assetsData } = useQueryAssetsByIds({
    accountId: wallet?.ethereumAddress,
  });

  useEffect(() => {
    console.log('assetsData', assetsData);
  }, [assetsData]);

  const { columns, data, loading } = useMemo(() => {
    switch (activeTab) {
      case TradingTablesTabs.Collateral: {
        return {
          columns: createCollateralColumns(t),
          data: collateralData,
          loading: externalLoading,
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
  }, [activeTab, t, externalLoading, orderHistory, interestHistory]);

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
