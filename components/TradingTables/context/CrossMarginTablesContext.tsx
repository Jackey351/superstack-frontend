import PerpsIcon from '@/components/PerpsIcon';
import Tooltip from '@/components/Tooltip';
import { cn } from '@/lib/utils';
import Link from 'next/link';
import { createContext, FC, useContext, useMemo } from 'react';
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
import { GetAssetsByIdsResponse } from '@/api/crossMargin';
import numbro from 'numbro';

const SYMBOL_TO_PAIR_NAME: Record<string, string> = {
  UBTC: 'UBTC_USDC',
  UETH: 'UETH_USDC',
  USOL: 'USOL_USDC',
  HYPE: 'HYPE_USDC',
};

const SYMBOL_DISPLAY_NAME: Record<string, string> = {
  UBTC: 'BTC',
  UETH: 'ETH',
  USOL: 'SOL',
};

type CollateralRow =
  GetAssetsByIdsResponse['assets'][number]['collaterals'][number];

const formatNumber = (value: number, mantissa = 2) =>
  numbro(value).format({ thousandSeparated: true, mantissa });

const createCollateralColumns = (
  t: ReturnType<typeof useTranslations>,
): TradingTablesColumn[] => [
  {
    header: t('Coin'),
    headerClassName: 'w-1/4',
    cell: (row: CollateralRow) => {
      const pairName = SYMBOL_TO_PAIR_NAME[row.symbol];
      const displayName = SYMBOL_DISPLAY_NAME[row.symbol] ?? row.symbol;
      const content = (
        <div className="inline-flex items-center gap-2">
          <PerpsIcon className="size-5 rounded-full" coin={displayName} />
          <span className="font-sans text-sm">{displayName}</span>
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
    cell: (row: CollateralRow) => (
      <span className={cn(!row.balance && 'text-slate-500')}>
        {numbro(row.balance).format({ thousandSeparated: true })}
      </span>
    ),
  },
  {
    header: t('Value'),
    headerClassName: 'w-1/4',
    cell: (row: CollateralRow) => (
      <span className={cn(!row.value && 'text-slate-500')}>
        ${formatNumber(row.value)}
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
    cell: (row: CollateralRow) => (
      <span className={cn(!row.available_to_withdraw && 'text-slate-500')}>
        {new Intl.NumberFormat('en-US', {
          minimumFractionDigits: 2,
          maximumFractionDigits: 10,
        }).format(row.available_to_withdraw)}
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
}> = ({ children, activeTab, setActiveTab }) => {
  const t = useTranslations();
  const { wallet } = useActiveWallet();
  const orderHistory = useCreditOrderHistory();
  const interestHistory = useCrossMarginInterestHistory();
  const { data: assetsData, isLoading: isLoadingAssets } = useQueryAssetsByIds({
    accountId: wallet?.ethereumAddress,
  });

  const collaterals = useMemo(
    () => assetsData?.assets?.[0]?.collaterals ?? [],
    [assetsData],
  );

  const { columns, data, loading } = useMemo(() => {
    switch (activeTab) {
      case TradingTablesTabs.Collateral: {
        return {
          columns: createCollateralColumns(t),
          data: collaterals,
          loading: isLoadingAssets,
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
  }, [
    activeTab,
    t,
    collaterals,
    isLoadingAssets,
    orderHistory,
    interestHistory,
  ]);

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
