import { useMemo } from 'react';
import numeral from 'numeral';
import TokenInfo from './TokenInfo';
import PriceCol from './PriceCol';
import AddressCol from './AddressCol';
import { PoolData } from '@/api/spotDetail';
import { useSpotMetaData } from '@/components/TradingPage/store/spot';
import { formatRelativeTime } from '@/lib/datetime';
import { DefaultSkeleton } from '@/components/Skeleton/DefaultSkeleton';
import { MarketSkeleton } from '@/components/Skeleton/MarketSkeleton';
import { useTranslations } from 'next-intl';

export function usePoolSelectTable() {
  const { spotMetaData } = useSpotMetaData();
  const t = useTranslations();
  const columns = useMemo(() => {
    const columns = [
      {
        header: () => (
          <div className="flex items-center gap-1">
            <span className="whitespace-nowrap">{t('Market')}</span>
          </div>
        ),
        skeleton: <MarketSkeleton />,
        cell: (row: PoolData) => {
          return (
            <TokenInfo
              poolData={row}
              tokenData={spotMetaData}
              showAddToWatchlist={false}
            />
          );
        },
      },
      {
        header: () => (
          <div className="flex items-center justify-end gap-1">
            <span className="whitespace-nowrap">{t('Price')}</span>
          </div>
        ),
        sortKey: 'priceUsd',
        skeleton: <DefaultSkeleton />,
        cell: (row: PoolData) => {
          return (
            <PriceCol
              priceUsd={row.priceUsd}
              priceChange24h={row.priceChange * 100}
            />
          );
        },
      },
      {
        header: () => (
          <div className="flex items-center justify-end gap-1">
            <span className="whitespace-nowrap">{t('Liquidity')}</span>
          </div>
        ),
        sortKey: 'liquidityUsd',
        skeleton: <DefaultSkeleton />,
        cell: (row: PoolData) => {
          return (
            <div className="flex justify-end font-mono text-sm">
              {numeral(row.liquidityUsd).format('$0,0a').toUpperCase()}
            </div>
          );
        },
      },
      {
        header: () => (
          <div className="flex items-center justify-end gap-1">
            <span className="whitespace-nowrap">{t('24H Vol')}</span>
          </div>
        ),
        sortKey: 'volumeUsd',
        skeleton: <DefaultSkeleton />,
        cell: (row: PoolData) => {
          return (
            <div className="flex justify-end font-mono text-sm">
              {numeral(row.volumeUsd).format('$0,0a').toUpperCase()}
            </div>
          );
        },
      },
      {
        header: () => (
          <div className="flex items-center justify-end gap-1">
            <span className="whitespace-nowrap">{t('Created')}</span>
          </div>
        ),
        sortKey: 'creationTime',
        skeleton: <DefaultSkeleton />,
        cell: (row: PoolData) => {
          return (
            <div className="flex justify-end font-sans text-sm">
              {(row.creationTime || 0) > 0 ? (
                formatRelativeTime(row.creationTime * 1000)
              ) : (
                <span className="text-slate-500">—</span>
              )}
            </div>
          );
        },
      },
      {
        header: () => (
          <div className="flex items-center justify-end gap-1">
            <span className="whitespace-nowrap">{t('Address')}</span>
          </div>
        ),
        skeleton: <DefaultSkeleton />,
        cell: (row: PoolData) => {
          return (
            <AddressCol tokenMint={row.token1Mint} isDefault={row.isDefault} />
          );
        },
      },
    ];
    return columns;
  }, [spotMetaData, t]);

  return {
    columns,
  };
}
