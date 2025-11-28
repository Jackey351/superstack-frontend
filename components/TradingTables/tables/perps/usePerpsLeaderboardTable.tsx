import {
  fetchPerpsHolders,
  PerpsHolder,
  PerpsLeaderboard,
} from '@/api/tradeTable';
import { isValidNumber } from '@/lib/utils';
import { useQuery } from '@tanstack/react-query';
import { isEqual } from 'lodash-es';
import { useTranslations } from 'next-intl';
import { useEffect, useMemo, useState } from 'react';
import { BasicTextCell } from '../../cells/BasicText';
import { UnrealizedPnLCell } from '../../cells/UnrealizedPnL';
import {
  WalletAddressCell,
  WalletAddressHeader,
} from '../../cells/WalletAddress';
import { BasicNumberCell } from '../../cells/BasicNumber';
import { useTradeFilter } from '../../hooks/useTradeFilter';
import { useParsePerpsId } from '@/app/perps/hooks/useParsePerpsId';
import { useHyperliquidMarketData } from '@/hooks/use-hyperliquid-market-data';

export function usePerpsLeaderboardTable(enabled: boolean) {
  const t = useTranslations();
  const { tokenId } = useParsePerpsId();
  const [leaderboardData, setLeaderboardData] = useState<PerpsHolder[]>([]);
  const {
    data: leaderboardDataRes,
    isLoading: leaderboardLoading,
    error: leaderboardError,
  } = useQuery({
    queryKey: ['perps-leaderboard', { perp_id: tokenId }],
    queryFn: () => fetchPerpsHolders(tokenId),
    enabled: !!tokenId && enabled,
  });
  const { perpsMarketData } = useHyperliquidMarketData();

  const { filterData } = useTradeFilter();
  // console.log({ filterData });
  const filteredLeaderboardData = useMemo(() => {
    return leaderboardData.filter((holder) => {
      if (filterData.minNotional) {
        if (holder.ntl < Number(filterData.minNotional)) {
          return false;
        }
      }
      if (filterData.maxNotional) {
        if (holder.ntl > Number(filterData.maxNotional)) {
          return false;
        }
      }
      if (filterData.minEntryPrice) {
        if (holder.entry_px < Number(filterData.minEntryPrice)) {
          return false;
        }
      }
      if (filterData.maxEntryPrice) {
        if (holder.entry_px > Number(filterData.maxEntryPrice)) {
          return false;
        }
      }
      if (filterData.holderAddress) {
        if (holder.user_addr !== filterData.holderAddress) {
          return false;
        }
      }
      return true;
    });
  }, [leaderboardData, filterData]);

  const leaderboardColumns = useMemo(() => {
    return [
      {
        header: <WalletAddressHeader title={t('Address')} align="left" />,
        headerClassName: 'min-w-[180px]',
        cell: (row: PerpsLeaderboard) => (
          <WalletAddressCell
            filterKey="holderAddress"
            address={row.user_addr}
            href={`https://app.hyperliquid.xyz/explorer/address/${row.user_addr}`}
            align="left"
            className="sm:min-w-[180px]"
          />
        ),
        getRawHeader: () => t('Address'),
        getRawData: (row: PerpsLeaderboard) => {
          return row.user_addr;
        },
      },
      {
        sortKey: 'side',
        sortFn: (
          _key: string,
          direction: 'asc' | 'desc' | 'changeRateAsc' | 'changeRateDesc',
          a: PerpsHolder,
          b: PerpsHolder,
        ) => {
          if (direction === 'desc') {
            return b.is_long < a.is_long ? 1 : -1;
          } else if (direction === 'asc') {
            return b.is_long > a.is_long ? 1 : -1;
          }
        },
        header: () => t('Side'),
        headerClassName: 'min-w-20',
        cell: (row: PerpsLeaderboard) => (
          <BasicTextCell
            text={t(row.is_long ? 'Long' : 'Short')}
            align="left"
            className={`min-w-20 font-sans text-sm! ${row.is_long ? 'text-green-100' : 'text-red-100'}`}
          />
        ),
      },
      {
        sortKey: 'ntl',
        headerClassName: 'min-w-[100px]',
        header: () => t('Notional'),
        cell: (row: PerpsLeaderboard) => (
          <BasicNumberCell amount={row.ntl} prefix="$" align="left" />
        ),
      },
      {
        sortKey: 'entry_px',
        header: () => t('Entry'),
        headerClassName: 'min-w-[100px]',
        cell: (row: PerpsLeaderboard) => (
          <BasicNumberCell amount={row.entry_px} prefix="$" align="left" />
        ),
      },
      {
        sortKey: 'liq_px',
        sortFn: (
          _key: string,
          direction: 'asc' | 'desc' | 'changeRateAsc' | 'changeRateDesc',
          a: PerpsHolder,
          b: PerpsHolder,
        ) => {
          if (direction === 'desc') {
            return !b.liq_px ? -1 : b.liq_px - a.liq_px;
          } else if (direction === 'asc') {
            return !b.liq_px ? 1 : a.liq_px - b.liq_px;
          }
        },
        header: () => t('Liq_Price'),
        headerClassName: 'min-w-[100px]',
        cell: (row: PerpsLeaderboard) => {
          return (
            <>
              {isValidNumber(row.liq_px) ? (
                <BasicNumberCell amount={row.liq_px} prefix="$" align="left" />
              ) : (
                <BasicTextCell
                  text="-"
                  align="left"
                  className="text-slate-500"
                />
              )}
            </>
          );
        },
      },
      {
        sortKey: 'unrealized_pnl',
        sortFn: (
          _key: string,
          direction: 'asc' | 'desc' | 'changeRateAsc' | 'changeRateDesc',
          a: PerpsHolder,
          b: PerpsHolder,
        ) => {
          const calcPNL = (row: PerpsHolder) => {
            const perpDetail = perpsMarketData?.find(
              (d) => d.name === row.perp_id,
            );
            return row.is_long
              ? Number(perpDetail?.markPx ?? 0) * row.size -
                  row.entry_px * row.size
              : row.entry_px * row.size -
                  Number(perpDetail?.markPx ?? 0) * row.size;
          };

          const aPNL = calcPNL(a);
          const bPNL = calcPNL(b);
          if (direction === 'desc') {
            return bPNL - aPNL;
          } else if (direction === 'asc') {
            return aPNL - bPNL;
          }
        },
        header: () => t('Unrealized PnL'),
        headerClassName: 'min-w-[100px]',
        cell: (row: PerpsHolder) => (
          <UnrealizedPnLCell
            isLong={row.is_long}
            id={row.perp_id}
            entryPx={row.entry_px}
            size={row.size}
            align="left"
            perpDetailList={perpsMarketData}
          />
        ),
      },
      {
        sortKey: 'funding',
        header: () => t('Funding Paid'),
        headerClassName: 'min-w-[100px]',
        cell: (row: PerpsLeaderboard) =>
          row.funding !== null ? (
            <BasicNumberCell amount={row.funding} prefix="$" align="left" />
          ) : (
            <BasicTextCell text="-" align="left" className="text-slate-500" />
          ),
      },
      // {
      //   sortKey: 'account_value',
      //   header: () => t('Account Value'),
      //   headerClassName: 'min-w-[100px]',
      //   cell: (row: PerpsLeaderboard) => (
      //     <BasicNumberCell amount={row.account_value} prefix="$" align="left" />
      //   ),
      // },
    ];
  }, [perpsMarketData, t]);

  useEffect(() => {
    setLeaderboardData((prev) => {
      if (isEqual(prev, leaderboardDataRes)) {
        return prev;
      }
      return leaderboardDataRes?.holders.sort((a, b) => b.ntl - a.ntl) ?? [];
    });
  }, [leaderboardDataRes]);

  return {
    leaderboardColumns,
    leaderboardData: filteredLeaderboardData,
    leaderboardLoading,
    leaderboardError,
  };
}
