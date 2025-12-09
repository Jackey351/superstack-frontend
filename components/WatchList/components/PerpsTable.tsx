import { WatchListType } from '@/api/watchList';
import DisplayNumber from '@/components/DisplayNumber';
import PerpsIcon from '@/components/PerpsIcon';
import { DefaultSkeleton } from '@/components/Skeleton/DefaultSkeleton';
import { TokenSkeleton } from '@/components/Skeleton/TokenSkeleton';
import { PerpData } from '@/context/hyperliquid/useQueryPerpsData';
import { useIsMobile } from '@/hooks/use-mobile';
import { useWatchlist } from '@/hooks/use-watchlist';
import AddIcon from '@/public/add.svg';
import CheckIcon from '@/public/check.svg';
import { useTranslations } from 'next-intl';
import { useRouter } from 'next/navigation';
import { FC, useCallback, useMemo } from 'react';
import DataTable from './DataTable';

const PerpsTable: FC<{
  perpsData: PerpData[];
  setIsOpen: (isOpen: boolean) => void;
}> = ({ perpsData, setIsOpen }) => {
  const t = useTranslations();
  const isMobile = useIsMobile();
  const router = useRouter();
  const { updateWatchlist, perpsWatchlist } = useWatchlist();

  const handleUpdateWatchlist = useCallback(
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
              {t('Market_Table_Header')}
            </span>
          </div>
        ),
        skeleton: <TokenSkeleton />,
        cell: (row: PerpData) => {
          return (
            <div className="flex items-center gap-3 text-sm">
              {perpsWatchlist.find((perps) => perps.coin === row.name) ? (
                <CheckIcon
                  className="text-brand-primary size-3 cursor-pointer transition-colors duration-200"
                  onClick={handleUpdateWatchlist(row.name, row.displaySymbol)}
                />
              ) : (
                <AddIcon className="size-3 cursor-pointer text-slate-500 transition-colors duration-200 hover:text-slate-50" />
              )}
              <PerpsIcon coin={row.name} className="size-8 rounded-full" />
              <div className="flex flex-col gap-0 pl-1">
                <div className="flex items-center space-x-2">
                  <span className="text-[15px] text-slate-50">
                    {row.displaySymbol}
                  </span>
                  {row.maxLeverage && (
                    <span className="text-sm text-[#FFBF00]">
                      {row.maxLeverage}x
                    </span>
                  )}
                </div>
              </div>
            </div>
          );
        },
      },
      {
        header: () => (
          <div className="flex items-center justify-end gap-1">
            <span>{t('Last Price')}</span>
          </div>
        ),
        skeleton: <DefaultSkeleton />,
        cell: (row: PerpData) => {
          return (
            <div className="flex flex-col items-end gap-0.5 font-mono text-sm">
              <DisplayNumber
                prefix="$"
                amount={row.markPx ?? 0}
                className="text-right text-sm"
                noAbbreviationBelow={1000000000000000000}
              />
              <div className="flex items-center gap-1">
                {row.change24h !== undefined && (
                  <DisplayNumber
                    suffix="%"
                    amount={row.change24h * 100}
                    className="text-right text-xs"
                    colored
                  />
                )}
              </div>
            </div>
          );
        },
      },
    ];
  }, [handleUpdateWatchlist, perpsWatchlist, t]);

  return (
    <div className="flex h-full flex-col overflow-hidden">
      <DataTable
        columns={columns}
        data={perpsData}
        onRowClick={(row) => {
          router.push(`/perps/${row.name}`);
          if (isMobile) {
            setIsOpen(false);
          }
        }}
      />
    </div>
  );
};

export default PerpsTable;
