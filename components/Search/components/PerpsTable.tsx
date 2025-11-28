import { WatchListType } from '@/api/watchList';
import { selectedTimeframeAtom } from '@/app/perps/components/Filters/TimeframeSelector';
import {
  getChangeRate,
  LastPriceCell,
} from '@/app/perps/hooks/usePerpsTableColumns';
import { PerpsTableDataWithExtra } from '@/app/perps/hooks/usePerpsTableData';
import DisplayNumber, { formatNumber } from '@/components/DisplayNumber';
import FlashingCell from '@/components/FlashingCell';
import MobileListSubContentCard from '@/components/MobileListSubContentCard';
import { getPerpsIconUrl } from '@/components/PerpsIcon';
import { DefaultSkeleton } from '@/components/Skeleton/DefaultSkeleton';
import { TokenSkeleton } from '@/components/Skeleton/TokenSkeleton';
import TokenAvatar from '@/components/TokenAvatar';
import { useWatchlist } from '@/hooks/use-watchlist';
import { cn, isValidNumber } from '@/lib/utils';
import AddIcon from '@/public/add.svg';
import CheckIcon from '@/public/check.svg';
import { useAtomValue } from 'jotai';
import { useTranslations } from 'next-intl';
import { useRouter } from 'next/navigation';
import numeral from 'numeral';
import { FC, useCallback, useMemo } from 'react';
import { useSearchHistory } from '../context/useSearchHistory';
import { PerpsSearchTableData } from '../hooks/usePerpsSearchTableData';
import VirtualDataTable from './VirtualDataTable';

const PerpsTable: FC<{
  perpsData: (PerpsSearchTableData & PerpsTableDataWithExtra)[];
  isLoading: boolean;
  highlightedRowIndex?: number;
  className?: string;
  scrollable?: boolean;
  handleHoverOnRow?: (index: number) => void;
  highlightedSource?: 'hover' | 'keyboard';
}> = ({
  perpsData,
  isLoading,
  highlightedRowIndex,
  className,
  scrollable = true,
  handleHoverOnRow,
  highlightedSource,
}) => {
  const t = useTranslations();
  const router = useRouter();
  const { updateWatchlist, perpsWatchlist } = useWatchlist();
  const { addHistory } = useSearchHistory();
  const timeframe = useAtomValue(selectedTimeframeAtom);
  const handleUpdateWatchlist = useCallback(
    (coin: string) => (e: MouseEvent) => {
      e.preventDefault();
      e.stopPropagation();
      updateWatchlist({
        is_add: !perpsWatchlist.find((perps) => perps.coin === coin),
        watch_type: WatchListType.HyperliquidPerps,
        watch_id: coin,
        name: coin,
      });
    },
    [updateWatchlist, perpsWatchlist],
  );

  const columns = useMemo(() => {
    return [
      {
        header: () => (
          <div className="flex items-center gap-1">
            <span className="whitespace-nowrap">{t('Pairs')}</span>
          </div>
        ),
        skeleton: <TokenSkeleton />,
        cell: (row: PerpsSearchTableData & PerpsTableDataWithExtra) => {
          return (
            <div className="flex items-center gap-3 text-sm">
              {perpsWatchlist.find((perps) => perps.coin === row.perpId) ? (
                <CheckIcon
                  className="text-brand-primary size-3 shrink-0 cursor-pointer transition-colors duration-200"
                  onClick={handleUpdateWatchlist(row.perpId)}
                />
              ) : (
                <AddIcon
                  className="size-3 shrink-0 cursor-pointer text-slate-500/50 transition-colors duration-200 hover:text-slate-300"
                  onClick={handleUpdateWatchlist(row.perpId)}
                />
              )}
              <TokenAvatar
                tokenMint=""
                src={getPerpsIconUrl(row.perpId)}
                chain={row.chain}
                hideSubAvatar={false}
                className="size-8 rounded-full"
              />
              <div className="flex max-w-[240px] flex-col gap-0 pl-1">
                <div className="flex items-center space-x-2">
                  <span className="text-base text-slate-50">
                    {row.displaySymbol}
                  </span>
                  {row.maxLeverage ? (
                    <span className="text-sm text-[#FFBF00]">
                      {row.maxLeverage}x
                    </span>
                  ) : null}
                </div>
              </div>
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
            <span>{t('Last Price')}</span>
          </div>
        ),
        skeleton: <DefaultSkeleton />,
        cell: (row: PerpsTableDataWithExtra) => {
          return <LastPriceCell row={row} timeframe={timeframe} />;
        },
        mobile: {
          position: 'topRight',
          render: (row: PerpsSearchTableData) => {
            return (
              <div className="flex flex-col items-end gap-0.5 font-mono text-sm">
                <DisplayNumber
                  prefix="$"
                  amount={row.markPx ?? 0}
                  className="text-right text-sm"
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
      },
      {
        header: () => {
          return (
            <div className="flex items-center justify-end gap-1">
              <span>{t('24h Volume')}</span>
            </div>
          );
        },
        skeleton: <DefaultSkeleton />,
        cell: (row: PerpsTableDataWithExtra) => {
          const changeRate = getChangeRate(
            row,
            'volume',
            timeframe,
            Number(row.dayNtlVlm),
          );

          return (
            <div className="flex flex-col items-end pt-1 font-mono text-sm">
              <span>
                {
                  // formatNumber(row.dayNtlVlm, {
                  //   output: 'currency',
                  //   mantissa: 2,
                  //   average: true,
                  // })
                  `$${formatNumber({ amount: row.dayNtlVlm })}`
                }
              </span>
              {isValidNumber(changeRate) && (
                <FlashingCell
                  value={changeRate}
                  showSign={true}
                  className="text-xs"
                />
              )}
            </div>
          );
        },
        mobile: {
          position: 'bottomLeft',
          render: (row: PerpsSearchTableData) => {
            return (
              <MobileListSubContentCard
                label="VOL"
                value={numeral(row.dayNtlVlm)
                  .format('$0,0.[00]a')
                  .toUpperCase()}
              />
            );
          },
        },
      },
      {
        header: () => (
          <div className="flex items-center justify-end gap-1">
            <span>{t('8h Funding')}</span>
          </div>
        ),
        skeleton: <DefaultSkeleton />,
        cell: (row: PerpsTableDataWithExtra) => {
          const changeRate = getChangeRate(
            row,
            'funding',
            timeframe,
            Number(row.funding),
          );
          return (
            <div className="flex min-w-[90px] flex-col items-end pt-1 font-mono text-sm">
              <span>{numeral(Number(row.funding) * 8).format('0.0000%')}</span>
              {isValidNumber(changeRate) && (
                <FlashingCell
                  value={changeRate}
                  showSign={true}
                  className="text-xs"
                />
              )}
            </div>
          );
        },
        mobile: {
          position: 'bottomLeft',
          render: (row: PerpsSearchTableData) => {
            return (
              <MobileListSubContentCard
                label="8H"
                value={numeral(row.funding).format('0.00000%')}
              />
            );
          },
        },
      },
      {
        header: () => (
          <div className="flex items-center justify-end gap-1">
            <span>{t('Open Interest')}</span>
          </div>
        ),
        skeleton: <DefaultSkeleton />,
        cell: (row: PerpsTableDataWithExtra) => {
          const changeRate = getChangeRate(
            row,
            'open_interest_usd',
            timeframe,
            Number(row.openInterestUsd),
          );
          return (
            <div className="flex flex-col items-end pt-1 font-mono text-sm">
              <span>
                {
                  // formatNumber(row.openInterestUsd, {
                  //   output: 'currency',
                  //   mantissa: 2,
                  //   average: true,
                  // })
                  `$${formatNumber({ amount: row.openInterestUsd })}`
                }
              </span>
              {isValidNumber(changeRate) && (
                <FlashingCell
                  value={changeRate}
                  showSign={true}
                  className="text-xs"
                />
              )}
            </div>
          );
        },
        mobile: {
          position: 'bottomLeft',
          render: (row: PerpsSearchTableData) => {
            return (
              <MobileListSubContentCard
                label="INT"
                value={
                  row.openInterestUsd !== undefined
                    ? numeral(row.openInterestUsd)
                        .format('$0,0.[00]a')
                        .toUpperCase()
                    : '--'
                }
              />
            );
          },
        },
      },
      {
        header: () => (
          <div className="flex items-center justify-end gap-1">
            <span>{t('Liquidity')}</span>
          </div>
        ),
        skeleton: <DefaultSkeleton className="flex justify-end" />,
        cell: (row: PerpsTableDataWithExtra) => {
          const changeRate = getChangeRate(
            row,
            'liquidity',
            timeframe,
            Number(row.state?.liquidity),
          );
          return (
            <div className="flex flex-col items-end pt-1 font-mono text-sm">
              {`$${formatNumber({ amount: row.state?.liquidity })}`}
              {isValidNumber(changeRate) && (
                <FlashingCell
                  value={changeRate}
                  showSign={true}
                  className="text-xs"
                />
              )}
            </div>
          );
        },
        mobile: {
          position: 'bottomLeft',
          render: (row: PerpsTableDataWithExtra) => {
            return (
              <MobileListSubContentCard
                label="LIQ"
                value={
                  row.openInterestUsd !== undefined
                    ? numeral(row.state?.liquidity)
                        .format('$0,0.[00]a')
                        .toUpperCase()
                    : '--'
                }
              />
            );
          },
        },
      },
    ];
  }, [handleUpdateWatchlist, perpsWatchlist, t, timeframe]);

  return (
    <div
      className={cn(
        'flex h-full flex-col',
        scrollable && 'overflow-hidden',
        className,
      )}
    >
      <VirtualDataTable
        isSearchTable={true}
        scrollable={scrollable}
        columns={columns}
        data={perpsData}
        isLoading={isLoading}
        highlightedRowIndex={highlightedRowIndex}
        handleHoverOnRow={handleHoverOnRow}
        highlightedSource={highlightedSource}
        gridTemplateColumns={`30% repeat(${columns.length - 1}, 14%)`}
        onRowClick={(row) => {
          router.push(`/perps/${row.perpId}`);
          addHistory({
            type: 'perps',
            perpsIconName: row.perpId,
            title: row.perpId.includes(':')
              ? row.perpId.split(':')[1]
              : row.perpId,
            subTitle: row.maxLeverage ? `${row.maxLeverage}x` : undefined,
            url: `/perps/${row.perpId}`,
          });
        }}
      />
    </div>
  );
};

export default PerpsTable;
