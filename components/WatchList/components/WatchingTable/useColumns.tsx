import { SpotTimeframe } from '@/api/markets';
import { PerpsTimeframe } from '@/api/perps';
import { WatchListType } from '@/api/watchList';
import { LastPriceCell as SpotLastPriceCell } from '@/app/markets/crypto/hooks/useSpotTableColumns';
import { LastPriceCell as PerpsLastPriceCell } from '@/app/perps/hooks/usePerpsTableColumns';
import DisplayNumber from '@/components/DisplayNumber';
import PerpsIcon from '@/components/PerpsIcon';
import { DefaultSkeleton } from '@/components/Skeleton/DefaultSkeleton';
import { TokenSkeleton } from '@/components/Skeleton/TokenSkeleton';
import SpotTokenCard from '@/components/SpotTokenCard';
import { useWatchlist } from '@/hooks/use-watchlist';
import AddIcon from '@/public/add.svg';
import CheckIcon from '@/public/check.svg';
import { useTranslations } from 'next-intl';
import { useCallback, useMemo } from 'react';
import { WatchingTokenItem } from './useDataSource';

export function useColumns(
  watchingTokens: WatchingTokenItem[],
  isPerps: boolean,
) {
  const t = useTranslations();
  const { updateWatchlist, perpsWatchlist } = useWatchlist();

  const handleUpdatePerpsWatchlist = useCallback(
    (coin: string, displaySymbol?: string) =>
      (e: React.MouseEvent<Element>) => {
        e.preventDefault();
        e.stopPropagation();
        updateWatchlist({
          is_add: !perpsWatchlist.find((perps) => perps.coin === coin),
          watch_type: WatchListType.HyperliquidPerps,
          watch_id: coin,
          name: coin,
          displaySymbol: displaySymbol,
        });
      },
    [updateWatchlist, perpsWatchlist],
  );

  const columns = useMemo(() => {
    return [
      {
        header: () => (
          <div className="flex items-center gap-1">
            <span className="whitespace-nowrap">
              {isPerps ? t('Perps') : t('Crypto')}
            </span>
          </div>
        ),
        skeleton: <TokenSkeleton />,
        cell: (row: WatchingTokenItem) => {
          return (
            <div className="flex items-center gap-3 text-sm">
              {row.watchType === WatchListType.HyperliquidPerps ? (
                <>
                  {watchingTokens.find((token) => token.id === row.id) ? (
                    <CheckIcon
                      className="text-brand-primary size-3 cursor-pointer transition-colors duration-200"
                      onClick={handleUpdatePerpsWatchlist(
                        row.watchId,
                        row.displaySymbol,
                      )}
                    />
                  ) : (
                    <AddIcon className="size-3 cursor-pointer text-slate-500 transition-colors duration-200 hover:text-slate-50" />
                  )}
                  <PerpsIcon
                    coin={row.symbol}
                    className="size-8 rounded-full"
                  />
                </>
              ) : (
                <SpotTokenCard
                  imageUrl={row.imageUrl}
                  name=""
                  showCopyIcon={false}
                  symbol={row.symbol}
                  dex=""
                  website={''}
                  telegram={''}
                  twitter={''}
                  tokenMint={row.watchId}
                  chain={row.chain}
                  showSocial={false}
                />
              )}

              {row.watchType === WatchListType.HyperliquidPerps && (
                <div className="flex items-center space-x-2">
                  <span className="text-[15px] text-slate-50">
                    {row.displaySymbol || row.symbol}
                  </span>
                  <span className="text-sm text-[#FFBF00]">
                    {row.maxLeverage}x
                  </span>
                </div>
              )}
            </div>
          );
        },
        mobile: {
          position: 'topLeft',
        },
      },
      {
        header: () => (
          <div className="flex items-center justify-end gap-1">
            <span className="whitespace-nowrap">{t('Last Price')}</span>
          </div>
        ),
        skeleton: <DefaultSkeleton />,
        cell: (row: WatchingTokenItem) => {
          if (
            row.watchType === WatchListType.HypercoreToken &&
            row.detail &&
            'chain' in row.detail
          ) {
            const detail = row.detail;
            return (
              <SpotLastPriceCell
                chain={detail.chain}
                prevDayPx={detail.prevDayPx}
                poolAddress={detail.poolAddress}
                value={detail.priceUsd}
                change={detail.priceChange}
                timeframe={SpotTimeframe.H24}
              />
            );
          }
          if (
            row.watchType === WatchListType.HyperliquidPerps &&
            row.detail &&
            !('chain' in row.detail)
          ) {
            const detail = row.detail;
            return (
              <PerpsLastPriceCell row={detail} timeframe={PerpsTimeframe.H24} />
            );
          }
          return (
            <div className="flex flex-col items-end gap-1 font-mono text-[11px]">
              <DisplayNumber
                prefix="$"
                amount={row.priceUsd}
                className="text-right text-[13px]"
                noAbbreviationBelow={1000000000000000000}
              />
              <DisplayNumber
                suffix="%"
                amount={row.priceChangePercentage ?? 0}
                className="text-right"
                colored
                showSign
              />
            </div>
          );
        },
        mobile: {
          position: 'topRight',
        },
      },
    ];
  }, [handleUpdatePerpsWatchlist, isPerps, t, watchingTokens]);

  return columns;
}
