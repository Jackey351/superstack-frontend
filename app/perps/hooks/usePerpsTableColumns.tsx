import { PerpsTimeframe, StateSeriesData } from '@/api/perps';
import { selectedTimeframeAtom } from '@/app/perps/components/Filters/TimeframeSelector';
import DisplayNumber, { formatNumber } from '@/components/DisplayNumber';
import FlashingCell from '@/components/FlashingCell';
import PerpsTokenCard from '@/components/PerpsTokenCard';
import { DefaultSkeleton } from '@/components/Skeleton/DefaultSkeleton';
import { TokenSkeleton } from '@/components/Skeleton/TokenSkeleton';
import { allMidsAtom } from '@/context/hyperliquid/useWebDataCtxs';
import {
  cn,
  formatNumber as formatNumberFromLib,
  getPath,
  isValidNumber,
} from '@/lib/utils';
import { useAtomValue } from 'jotai';
import { useTranslations } from 'next-intl';
import numeral from 'numeral';
import { useMemo } from 'react';
import { perpsFilterAtom, PerpsTableDataWithExtra } from './usePerpsTableData';
import Link from 'next/link';

const dashMd = <div className="text-sm text-slate-500">-</div>;
const dashSm = <div className="text-xs text-slate-500">-</div>;

interface UsePerpsTableOptions {
  columnStates?: Record<string, boolean | undefined>;
  selectedChain?: string;
  filterAtom?: typeof perpsFilterAtom;
}

export interface PerpsTableColumn {
  id: string;
  label?: string;
  header?: () => React.ReactElement | string | null;
  skeleton: React.ReactElement;
  cell: (
    row: PerpsTableDataWithExtra,
    timeframe?: PerpsTimeframe,
  ) => React.ReactElement;
  getLink?: (row: PerpsTableDataWithExtra) => string;
  sortKey?: string;
  sortFn?: (
    key: string,
    direction: 'asc' | 'desc' | 'changeRateAsc' | 'changeRateDesc',
    a: PerpsTableDataWithExtra,
    b: PerpsTableDataWithExtra,
    timeframe?: PerpsTimeframe,
  ) => number;
  changeRatesortKey?: string;
  mobile?: {
    hidden: boolean;
  };
  available?: string;
}

const calcChangeRate = (
  nowValue: number,
  prevValue: number,
): number | undefined => {
  return (nowValue - prevValue) / prevValue;
};

export const getChangeRate = (
  row: PerpsTableDataWithExtra,
  key: keyof StateSeriesData,
  timeframe: PerpsTimeframe | undefined,
  nowValue: number | undefined,
  defaultValue?: number,
): number | undefined => {
  if (!timeframe || nowValue === undefined) return defaultValue;
  if (row.state_series?.[key] === undefined) return defaultValue;

  return (
    (nowValue - Number(row.state_series[key])) / Number(row.state_series[key])
  );
};

const sortWithInvalidAtEnd = (
  a: number | undefined | null,
  b: number | undefined | null,
  direction: 'asc' | 'desc' | 'changeRateAsc' | 'changeRateDesc',
): number => {
  const aInvalid = !isValidNumber(a);
  const bInvalid = !isValidNumber(b);
  if (aInvalid && bInvalid) return 0;
  if (aInvalid) return 1;
  if (bInvalid) return -1;
  return ['asc', 'changeRateAsc'].includes(direction) ? a! - b! : b! - a!;
};

const defaultSortFn = (
  key: string,
  direction: 'asc' | 'desc' | 'changeRateAsc' | 'changeRateDesc',
  a: PerpsTableDataWithExtra,
  b: PerpsTableDataWithExtra,
) => {
  const aValue = Number(getPath(a, key));
  const bValue = Number(getPath(b, key));
  return sortWithInvalidAtEnd(aValue, bValue, direction);
};

const sortByChangeRate = (
  key: keyof StateSeriesData,
  direction: 'changeRateAsc' | 'changeRateDesc',
  a: PerpsTableDataWithExtra,
  b: PerpsTableDataWithExtra,
  nowKey: string,
  timeframe?: PerpsTimeframe,
) => {
  const aChangeRate = getChangeRate(
    a,
    key,
    timeframe,
    Number(getPath(a, nowKey)),
  );
  const bChangeRate = getChangeRate(
    b,
    key,
    timeframe,
    Number(getPath(b, nowKey)),
  );
  return sortWithInvalidAtEnd(aChangeRate, bChangeRate, direction);
};

const createMultiSortFn = (
  changeRateKey: keyof StateSeriesData,
  nowKey: string,
) => {
  return (
    key: string,
    direction: 'asc' | 'desc' | 'changeRateAsc' | 'changeRateDesc',
    a: PerpsTableDataWithExtra,
    b: PerpsTableDataWithExtra,
    timeframe?: PerpsTimeframe,
  ) => {
    if (direction === 'asc' || direction === 'desc') {
      return defaultSortFn(key, direction, a, b);
    } else if (
      direction === 'changeRateAsc' ||
      direction === 'changeRateDesc'
    ) {
      return sortByChangeRate(
        changeRateKey,
        direction,
        a,
        b,
        nowKey,
        timeframe,
      );
    }
    return 0;
  };
};

const createDefaultSortFn = (sortKey: string, changeSortKey: string) => {
  return (
    _: string,
    direction: 'asc' | 'desc' | 'changeRateAsc' | 'changeRateDesc',
    a: PerpsTableDataWithExtra,
    b: PerpsTableDataWithExtra,
  ) => {
    if (direction === 'asc' || direction === 'desc') {
      return defaultSortFn(sortKey, direction, a, b);
    } else if (
      direction === 'changeRateAsc' ||
      direction === 'changeRateDesc'
    ) {
      const aChangeRate = calcChangeRate(
        Number(getPath(a, sortKey)),
        Number(getPath(a, changeSortKey)),
      );
      const bChangeRate = calcChangeRate(
        Number(getPath(b, sortKey)),
        Number(getPath(b, changeSortKey)),
      );
      return sortWithInvalidAtEnd(aChangeRate, bChangeRate, direction);
    }
    return 0;
  };
};

export const LastPriceCell = ({
  row,
  timeframe,
  classname,
}: {
  row: PerpsTableDataWithExtra;
  timeframe?: PerpsTimeframe;
  classname?: string;
}) => {
  const allMids = useAtomValue(allMidsAtom);

  const price = allMids?.[row.perpId] || row.midPx;

  const prevDayPx = row.prevDayPx;

  const changeRate = useMemo(() => {
    if (timeframe === PerpsTimeframe.H24 && prevDayPx) {
      return Number(price) / prevDayPx - 1;
    }
    return getChangeRate(row, 'mark_px', timeframe, Number(price));
  }, [timeframe, prevDayPx, row, price]);

  return (
    <div
      className={cn(
        `flex flex-col items-end justify-center pt-1 font-mono text-sm`,
        classname,
      )}
    >
      <DisplayNumber
        prefix="$"
        amount={price}
        className="text-sm"
        noAbbreviationBelow={1000000000000000000}
      />
      {isValidNumber(changeRate) ? (
        <FlashingCell value={changeRate} showSign={true} className="text-xs" />
      ) : (
        dashSm
      )}
    </div>
  );
};

const getPerpsLink = (row: PerpsTableDataWithExtra, deployer?: string) => {
  let targetPerpId = row.perpId;

  // If a specific deployer is selected, use that deployer's market
  if (deployer && deployer !== 'all' && row.deployers.includes(deployer)) {
    const symbol = row.info.symbol;
    targetPerpId =
      deployer === 'hyperliquid' ? symbol : `${deployer}:${symbol}`;
  }

  return row.info.perp_exchange === 'lighter'
    ? `/perps/${targetPerpId}?provider=lighter`
    : `/perps/${targetPerpId}`;
};

export function usePerpsTableColumns(options: UsePerpsTableOptions = {}) {
  const t = useTranslations();
  const {
    columnStates = {},
    selectedChain,
    filterAtom = perpsFilterAtom,
  } = options;
  const timeframe = useAtomValue(selectedTimeframeAtom);
  const filter = useAtomValue(filterAtom);
  const deployer = filter.deployer;

  const columns = useMemo(() => {
    const allColumns: PerpsTableColumn[] = [
      {
        id: 'market',
        available: 'all',
        header: () => (
          <div className="flex w-full items-center justify-start gap-1">
            <span>{t('Market_Table_Header')}</span>
          </div>
        ),
        skeleton: <TokenSkeleton className="min-w-[160px]" />,
        cell: (row: PerpsTableDataWithExtra) => {
          return (
            <Link
              onClick={(e) => {
                e.stopPropagation();
              }}
              prefetch={true}
              className="absolute inset-0 flex items-center px-4"
              href={getPerpsLink(row, deployer)}
            >
              <PerpsTokenCard
                key={row.displaySymbol}
                displaySymbol={row.displaySymbol}
                name={row.perpId}
                maxLeverage={row.maxLeverage}
                imageUrl={row.info.image_url}
              />
            </Link>
          );
        },
      },
      {
        id: 'lastPrice',
        getLink: (row) => getPerpsLink(row, deployer),
        available: 'all',
        label: t('Last Price'),
        header: () => <span>{t('Last Price')}</span>,
        sortKey: 'markPx',
        changeRatesortKey: 'changePx',
        sortFn: createMultiSortFn('mark_px', 'markPx'),
        skeleton: <DefaultSkeleton className="flex justify-end" />,
        cell: (row: PerpsTableDataWithExtra, timeframe?: PerpsTimeframe) => {
          return <LastPriceCell row={row} timeframe={timeframe} />;
        },
      },
      {
        id: 'volumeTimeframe',
        getLink: (row) => getPerpsLink(row, deployer),
        available: 'all',
        label: t(`Volume`),
        header: () => {
          return (
            <div className="flex items-center justify-end gap-1">
              <span>
                {timeframe} {t(`Volume`)}
              </span>
            </div>
          );
        },
        changeRatesortKey: 'volume',
        sortKey: 'detail.state.day_ntl_vlm',
        sortFn: createMultiSortFn('volume', 'detail.timeframe_values.volume'),
        skeleton: <DefaultSkeleton className="flex justify-end" />,
        cell: (row: PerpsTableDataWithExtra) => {
          const changeRate = getChangeRate(
            row,
            'volume',
            timeframe,
            Number(row.timeframe_values.volume),
          );

          const volume =
            timeframe === PerpsTimeframe.H24 &&
            row.state.day_ntl_vlm !== undefined
              ? row.state.day_ntl_vlm
              : row.timeframe_values.volume;

          return (
            <div className="flex flex-col items-end justify-center pt-1 font-mono text-sm">
              <span>
                {`${formatNumber({ amount: volume, output: 'currency' })}`}
              </span>
              {isValidNumber(changeRate) ? (
                <FlashingCell
                  value={changeRate}
                  showSign={true}
                  className="text-xs"
                />
              ) : (
                dashSm
              )}
            </div>
          );
        },
      },
      {
        id: 'funding8h',
        getLink: (row) => getPerpsLink(row, deployer),
        available: 'all',
        label: t('8h Funding'),
        header: () => (
          <div className="flex items-center justify-end gap-1">
            <span>{t('8h Funding')}</span>
          </div>
        ),

        sortKey: 'funding',
        changeRatesortKey: 'changeFunding',
        sortFn: createMultiSortFn('funding', 'funding'),
        skeleton: <DefaultSkeleton className="flex justify-end" />,
        cell: (row: PerpsTableDataWithExtra, timeframe?: PerpsTimeframe) => {
          const changeRate = getChangeRate(
            row,
            'funding',
            timeframe,
            Number(row.funding),
          );
          return (
            <div className="flex flex-col items-end justify-center pt-1 font-mono text-sm">
              <span>{numeral(row.funding8h).format('0.0000%')}</span>
              {isValidNumber(changeRate) ? (
                <FlashingCell
                  value={changeRate}
                  showSign={true}
                  className="text-xs"
                />
              ) : (
                dashSm
              )}
            </div>
          );
        },
      },
      {
        id: 'openInterest',
        getLink: (row) => getPerpsLink(row, deployer),
        available: 'all',
        label: t('Open Interest'),
        header: () => (
          <div className="flex items-center justify-end gap-1">
            <span>{t('Open Interest')}</span>
          </div>
        ),

        skeleton: <DefaultSkeleton className="flex justify-end" />,
        sortKey: 'openInterestUsd',
        changeRatesortKey: 'changeOpenInterest',
        sortFn: createMultiSortFn('open_interest_usd', 'openInterestUsd'),
        cell: (row: PerpsTableDataWithExtra, timeframe?: PerpsTimeframe) => {
          const changeRate = getChangeRate(
            row,
            'open_interest_usd',
            timeframe,
            Number(row.openInterestUsd),
          );
          return (
            <div className="flex flex-col items-end justify-center pt-1 font-mono text-sm">
              <span>
                {`${formatNumber({ amount: row.openInterestUsd, output: 'currency' })}`}
              </span>
              {isValidNumber(changeRate) ? (
                <FlashingCell
                  value={changeRate}
                  showSign={true}
                  className="text-xs"
                />
              ) : (
                dashSm
              )}
            </div>
          );
        },
      },
      {
        id: 'oiCoverage',
        getLink: (row) => getPerpsLink(row, deployer),
        label: t('OI Coverage'),
        header: () => (
          <div className="flex items-center justify-end gap-1">
            <span>{t('OI Coverage')}</span>
          </div>
        ),

        sortKey: 'OICoverage',
        changeRatesortKey: 'changeOICoverage',
        sortFn: createMultiSortFn('oi_coverage', 'OICoverage'),
        skeleton: <DefaultSkeleton className="flex justify-end" />,
        cell: (row: PerpsTableDataWithExtra, timeframe?: PerpsTimeframe) => {
          const changeRate = getChangeRate(
            row,
            'oi_coverage',
            timeframe,
            Number(row.OICoverage),
          );

          return (
            <div className="flex flex-col items-end justify-center pt-1 font-mono text-sm">
              {isValidNumber(row.OICoverage) && (
                <span>
                  {formatNumberFromLib(row.OICoverage, {
                    output: 'percent',
                    mantissa: 2,
                    average: true,
                  })}
                </span>
              )}
              {isValidNumber(changeRate) ? (
                <FlashingCell
                  value={changeRate!}
                  showSign={true}
                  className="text-xs"
                />
              ) : (
                dashSm
              )}
            </div>
          );
        },
      },
      {
        id: 'totalNotional',
        getLink: (row) => getPerpsLink(row, deployer),
        label: t('Total Notional'),
        header: () => (
          <div className="flex items-center justify-end gap-1">
            <span>{t('Total Notional')}</span>
          </div>
        ),

        sortKey: 'totalNtl',
        changeRatesortKey: 'changeTotalNtl',
        sortFn: createMultiSortFn('total_ntl', 'totalNtl'),
        skeleton: <DefaultSkeleton className="flex justify-end" />,
        cell: (row: PerpsTableDataWithExtra, timeframe?: PerpsTimeframe) => {
          const changeRate = getChangeRate(
            row,
            'total_ntl',
            timeframe,
            Number(row.totalNtl),
          );
          return (
            <div className="flex flex-col items-end justify-center pt-1 font-mono text-sm">
              <span>
                {isValidNumber(row.totalNtl) &&
                  `${formatNumber({ amount: row.totalNtl, output: 'currency' })}`}
              </span>
              {isValidNumber(changeRate) ? (
                <FlashingCell
                  value={changeRate!}
                  showSign={true}
                  className="text-xs"
                />
              ) : (
                dashSm
              )}
            </div>
          );
        },
      },
      {
        id: 'majoritySide',
        getLink: (row) => getPerpsLink(row, deployer),
        label: t('Whales Side'),
        header: () => (
          <div className="flex items-center justify-end gap-1">
            <span>{t('Whales Side')}</span>
          </div>
        ),
        skeleton: <DefaultSkeleton className="flex justify-end" />,
        cell: (row: PerpsTableDataWithExtra) => {
          return (
            <div
              className={cn(
                'flex flex-col items-end justify-center text-base uppercase',
                row.majoritySide === 'long'
                  ? 'text-green-100'
                  : row.majoritySide === 'short'
                    ? 'text-red-100'
                    : undefined,
              )}
            >
              <span>
                {row.majoritySide === 'long'
                  ? t('Long')
                  : row.majoritySide === 'short'
                    ? t('Short')
                    : row.majoritySide}
              </span>
            </div>
          );
        },
      },
      {
        id: 'majoritySideNotional',
        getLink: (row) => getPerpsLink(row, deployer),
        label: t('Whales Notional'),
        header: () => (
          <div className="flex items-center justify-end gap-1">
            <span>{t('Whales Notional')}</span>
          </div>
        ),
        sortKey: 'majoritySideNotional',
        changeRatesortKey: 'prevMajoritySideNotional',
        sortFn: createDefaultSortFn(
          'majoritySideNotional',
          'prevMajoritySideNotional',
        ),
        skeleton: <DefaultSkeleton className="flex justify-end" />,
        cell: (row: PerpsTableDataWithExtra) => {
          const changeRate = calcChangeRate(
            Number(row.majoritySideNotional),
            Number(row.prevMajoritySideNotional),
          );

          return (
            <div
              className={cn(
                'flex flex-col items-end justify-center pt-1 font-mono text-sm',
              )}
            >
              <span>
                {row.majoritySideNotional &&
                  `${formatNumber({ amount: row.majoritySideNotional, output: 'currency' })}`}
              </span>
              {isValidNumber(changeRate) ? (
                <FlashingCell
                  value={changeRate}
                  showSign={true}
                  className="text-xs"
                />
              ) : (
                dashSm
              )}
            </div>
          );
        },
      },
      {
        id: 'majoritySidePnl',
        getLink: (row) => getPerpsLink(row, deployer),
        label: t('Whales PnL'),
        header: () => (
          <div className="flex items-center justify-end gap-1">
            <span>{t('Whales PnL')}</span>
          </div>
        ),
        sortKey: 'majoritySidePnl',
        changeRatesortKey: 'prevMajoritySidePnl',
        sortFn: createDefaultSortFn('majoritySidePnl', 'prevMajoritySidePnl'),
        skeleton: <DefaultSkeleton className="flex justify-end" />,
        cell: (row: PerpsTableDataWithExtra) => {
          const changeRate = calcChangeRate(
            Number(row.majoritySidePnl),
            Number(row.prevMajoritySidePnl),
          );
          return (
            <div
              className={cn(
                'flex flex-col items-end justify-center pt-1 font-mono text-sm',
                {
                  'text-green-100':
                    row.majoritySidePnl && Number(row.majoritySidePnl) > 0,
                  'text-red-100':
                    row.majoritySidePnl && Number(row.majoritySidePnl) < 0,
                  'text-slate-50': row.majoritySidePnl === undefined,
                },
              )}
            >
              <span>
                {row.majoritySidePnl &&
                  `${formatNumber({ amount: row.majoritySidePnl, output: 'currency' })}`}
              </span>
              {isValidNumber(changeRate) ? (
                <FlashingCell
                  value={changeRate}
                  showSign={true}
                  className="text-xs"
                />
              ) : (
                dashSm
              )}
            </div>
          );
        },
      },
      {
        id: 'majoritySideEntry',
        getLink: (row) => getPerpsLink(row, deployer),
        label: t('Whales Entry'),
        header: () => (
          <div className="flex items-center justify-end gap-1">
            <span>{t('Whales Entry')}</span>
          </div>
        ),
        sortKey: 'majoritySideEntry',
        changeRatesortKey: 'prevMajoritySideEntry',
        sortFn: createDefaultSortFn(
          'majoritySideEntry',
          'prevMajoritySideEntry',
        ),
        skeleton: <DefaultSkeleton className="flex justify-end" />,
        cell: (row: PerpsTableDataWithExtra) => {
          const changeRate = calcChangeRate(
            Number(row.majoritySideEntry),
            Number(row.prevMajoritySideEntry),
          );
          return row.majoritySideEntry ? (
            <div className="flex flex-col items-end justify-center pt-1 font-mono text-sm">
              <span>
                {row.majoritySideEntry &&
                  `${formatNumber({ amount: row.majoritySideEntry, output: 'currency' })}`}
              </span>
              {isValidNumber(changeRate) ? (
                <FlashingCell
                  value={changeRate}
                  showSign={true}
                  className="text-xs"
                />
              ) : (
                dashSm
              )}
            </div>
          ) : (
            <div />
          );
        },
      },
      {
        id: 'majorityLiqDist',
        getLink: (row) => getPerpsLink(row, deployer),
        label: t('Whales_Liq_Dist'),
        header: () => (
          <div className="flex items-center justify-end gap-1">
            <span>{t('Whales_Liq_Dist')}</span>
          </div>
        ),
        sortKey: 'majorityLiqDist',
        changeRatesortKey: 'prevMajoritySideLiqDist',
        sortFn: createDefaultSortFn(
          'majorityLiqDist',
          'prevMajoritySideLiqDist',
        ),
        skeleton: <DefaultSkeleton className="flex justify-end" />,
        cell: (row: PerpsTableDataWithExtra) => {
          const changeRate = calcChangeRate(
            Number(row.majorityLiqDist),
            Number(row.prevMajoritySideLiqDist),
          );

          return (
            <div className="flex flex-col items-end justify-center pt-1 font-mono text-sm">
              <span>
                {row.majorityLiqDist
                  ? formatNumberFromLib(row.majorityLiqDist, {
                      output: 'percent',
                      mantissa: 2,
                      average: true,
                    })
                  : dashMd}
              </span>
              {isValidNumber(changeRate) && row.majorityLiqDist ? (
                <FlashingCell
                  value={changeRate}
                  showSign={true}
                  className="text-xs"
                />
              ) : (
                dashSm
              )}
            </div>
          );
        },
      },
      {
        id: 'tradersLS',
        getLink: (row) => getPerpsLink(row, deployer),
        label: t('Whales (L/S)'),
        header: () => (
          <div className="flex items-center justify-end gap-1">
            <span>{t('Whales (L/S)')}</span>
          </div>
        ),
        skeleton: <DefaultSkeleton className="flex justify-end" />,
        cell: (row: PerpsTableDataWithExtra) => {
          const longTraders = row.extra_state.long_traders;
          const shortTraders = row.extra_state.short_traders;
          return (
            <div className="flex justify-end font-mono text-sm uppercase">
              {isValidNumber(longTraders) && isValidNumber(shortTraders) && (
                <>{`${longTraders}/${shortTraders}`}</>
              )}
            </div>
          );
        },
      },
      {
        id: 'lsRatio',
        getLink: (row) => getPerpsLink(row, deployer),
        label: t('L/S Ratio'),
        sortKey: 'lsRatio',
        changeRatesortKey: 'prevLsRatio',
        sortFn: createDefaultSortFn('lsRatio', 'prevLsRatio'),
        header: () => <div>{t('L/S Ratio')}</div>,
        skeleton: <DefaultSkeleton className="flex justify-end" />,
        cell: (row: PerpsTableDataWithExtra) => {
          const changeRate = calcChangeRate(
            Number(row.lsRatio),
            Number(row.prevLsRatio),
          );
          return (
            <div className="flex flex-col items-end justify-center pt-1 font-mono text-sm">
              {isValidNumber(row.lsRatio) && (
                <span>
                  {formatNumberFromLib(row.lsRatio, {
                    output: 'percent',
                    mantissa: 2,
                    average: true,
                  })}
                </span>
              )}
              {isValidNumber(changeRate) ? (
                <FlashingCell
                  value={changeRate}
                  showSign={true}
                  className="text-xs"
                />
              ) : (
                dashSm
              )}
            </div>
          );
        },
      },
      {
        id: 'liquidity',
        getLink: (row) => getPerpsLink(row, deployer),
        label: t('Liquidity'),
        header: () => (
          <div className="flex items-center justify-end gap-1">
            <span>{t('Liquidity')}</span>
          </div>
        ),
        skeleton: <DefaultSkeleton className="flex justify-end" />,
        sortKey: 'detail.state.liquidity',
        changeRatesortKey: 'changeLiquidity',
        sortFn: createDefaultSortFn(
          'detail.state.liquidity',
          'changeLiquidity',
        ),
        cell: (row: PerpsTableDataWithExtra) => {
          const changeRate = getChangeRate(
            row,
            'liquidity',
            timeframe,
            Number(row.state?.liquidity),
          );
          return (
            <div className="flex flex-col justify-end pt-1 font-mono text-sm">
              {`${formatNumber({ amount: row.state?.liquidity, output: 'currency' })}`}
              {isValidNumber(changeRate) ? (
                <FlashingCell
                  value={changeRate}
                  showSign={true}
                  className="text-xs"
                />
              ) : (
                dashSm
              )}
            </div>
          );
        },
      },
      {
        id: 'marketCap',
        getLink: (row) => getPerpsLink(row, deployer),
        available: 'all',
        label: t('Market Cap'),
        header: () => (
          <div className="flex items-center justify-end gap-1">
            <span>{t('Market Cap')}</span>
          </div>
        ),
        skeleton: <DefaultSkeleton className="flex justify-end" />,
        sortKey: 'detail.state.market_cap',
        changeRatesortKey: 'changeMarketCap',
        sortFn: createDefaultSortFn(
          'detail.state.market_cap',
          'changeMarketCap',
        ),
        cell: (row: PerpsTableDataWithExtra) => {
          const changeRate = getChangeRate(
            row,
            'market_cap',
            timeframe,
            Number(row.state?.market_cap),
          );
          return (
            <div className="flex flex-col justify-end pt-1 font-mono text-sm">
              {`${formatNumber({ amount: row.state?.market_cap, output: 'currency' })}`}
              {isValidNumber(changeRate) ? (
                <FlashingCell
                  value={changeRate}
                  showSign={true}
                  className="text-xs"
                />
              ) : (
                dashSm
              )}
            </div>
          );
        },
      },
    ];

    let columnsToFilter = allColumns;

    if (selectedChain === 'lighter') {
      columnsToFilter = columnsToFilter.filter(
        (col) => col.available === 'all',
      );
    }

    if (!columnStates || Object.keys(columnStates).length === 0) {
      return columnsToFilter;
    }

    const filteredColumns = [
      columnsToFilter[0],
      ...columnsToFilter.slice(1).filter((col) => {
        if (!col.id) {
          return true;
        }
        return columnStates[col.id];
      }),
    ];

    return filteredColumns;
  }, [t, selectedChain, columnStates, deployer, timeframe]);

  return {
    columns,
  };
}
