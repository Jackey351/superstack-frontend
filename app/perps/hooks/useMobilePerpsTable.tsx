import DisplayNumber, { formatNumber } from '@/components/DisplayNumber';
import FlashingCell from '@/components/FlashingCell';
import MobileListSubContentCard from '@/components/MobileListSubContentCard';
import PerpsTokenCard from '@/components/PerpsTokenCard';
import {
  formatNumber as formatNumberFromLib,
  isValidNumber,
} from '@/lib/utils';
import { useAtomValue } from 'jotai';
import { useTranslations } from 'next-intl';
import numeral from 'numeral';
import { useMemo } from 'react';
import { selectedTimeframeAtom } from '../components/Filters/TimeframeSelector';
import { getChangeRate } from './usePerpsTableColumns';
import { PerpsTableDataWithExtra } from './usePerpsTableData';
import { PerpsTimeframe } from '@/api/perps';
import { allMidsAtom } from '@/context/hyperliquid/useWebDataCtxs';

interface UseMobilePerpsTableOptions {
  columnStates?: Record<string, boolean | undefined>;
}

export interface MobilePerpsTableColumn {
  id: string;
  position: 'topLeft' | 'topRight' | 'bottomLeft' | 'bottomRight';
  render: (row: PerpsTableDataWithExtra) => React.ReactElement;
}

export const LastPriceCell = ({
  row,
  timeframe,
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
    <div className="flex flex-col items-end gap-1">
      <DisplayNumber
        prefix="$"
        noAbbreviationBelow={1000000000000000000}
        amount={price ?? 0}
        className="font-mono text-sm"
      />
      <div className="-my-1 flex items-center gap-1">
        {isValidNumber(changeRate) && (
          <FlashingCell
            value={changeRate}
            showSign={true}
            className="text-xs"
          />
        )}
      </div>
    </div>
  );
};

export function useMobilePerpsTable(options: UseMobilePerpsTableOptions = {}) {
  const t = useTranslations();
  const timeframe = useAtomValue(selectedTimeframeAtom);
  const { columnStates = {} } = options;

  const columns = useMemo(() => {
    const allColumns: MobilePerpsTableColumn[] = [
      {
        id: 'market',
        position: 'topLeft',
        render: (row: PerpsTableDataWithExtra) => {
          return (
            <PerpsTokenCard
              name={row.perpId}
              displaySymbol={row.displaySymbol}
              maxLeverage={row.maxLeverage}
            />
          );
        },
      },
      {
        id: 'lastPrice_mobile',
        position: 'topRight',
        render: (row: PerpsTableDataWithExtra) => {
          return <LastPriceCell row={row} timeframe={timeframe} />;
        },
      },
      {
        id: 'volumeTimeframe',
        position: 'bottomLeft',
        render: (row: PerpsTableDataWithExtra) => {
          const volume =
            timeframe === PerpsTimeframe.H24 && row.dayNtlVlm !== undefined
              ? row.dayNtlVlm
              : row.timeframe_values.volume;

          return (
            <MobileListSubContentCard
              label={t('Vol')}
              value={`${formatNumber({ amount: volume, output: 'currency' })}`}
            />
          );
        },
      },
      {
        id: 'funding8h',
        position: 'bottomLeft',
        render: (row: PerpsTableDataWithExtra) => {
          return (
            <MobileListSubContentCard
              label={t('Fund')}
              value={numeral(row.funding8h).format('0.0000%')}
            />
          );
        },
      },
      {
        id: 'openInterest',
        position: 'bottomLeft',
        render: (row: PerpsTableDataWithExtra) => {
          return (
            <MobileListSubContentCard
              label={t('OI')}
              value={`${formatNumber({ amount: row.openInterestUsd, output: 'currency' })}`}
            />
          );
        },
      },
      {
        id: 'oiCoverage',
        position: 'bottomLeft',
        render: (row: PerpsTableDataWithExtra) => {
          return (
            <MobileListSubContentCard
              label={t('OI Cov')}
              value={
                isValidNumber(row.OICoverage)
                  ? formatNumberFromLib(row.OICoverage, {
                      output: 'percent',
                      mantissa: 2,
                      average: true,
                    })
                  : '-'
              }
            />
          );
        },
      },
      {
        id: 'totalNotional',
        position: 'bottomLeft',
        render: (row: PerpsTableDataWithExtra) => {
          return (
            <MobileListSubContentCard
              label={t('Tot Not')}
              value={`${formatNumber({ amount: row.totalNtl, output: 'currency' })}`}
            />
          );
        },
      },
      {
        id: 'majoritySide',
        position: 'bottomLeft',
        render: (row: PerpsTableDataWithExtra) => {
          const side =
            row.majoritySide === 'long'
              ? t('Long')
              : row.majoritySide === 'short'
                ? t('Short')
                : row.majoritySide;
          return (
            <MobileListSubContentCard
              label={t('Whl Side')}
              value={side ?? '-'}
            />
          );
        },
      },
      {
        id: 'majoritySideNotional',
        position: 'bottomLeft',
        render: (row: PerpsTableDataWithExtra) => {
          return (
            <MobileListSubContentCard
              label={t('Whl Not')}
              value={
                isValidNumber(row.majoritySideNotional)
                  ? `${formatNumber({ amount: row.majoritySideNotional!, output: 'currency' })}`
                  : '-'
              }
            />
          );
        },
      },
      {
        id: 'majoritySidePnl',
        position: 'bottomLeft',
        render: (row: PerpsTableDataWithExtra) => {
          return (
            <MobileListSubContentCard
              label={t('Whl PnL')}
              value={
                isValidNumber(row.majoritySidePnl)
                  ? `${formatNumber({ amount: row.majoritySidePnl!, output: 'currency' })}`
                  : '-'
              }
            />
          );
        },
      },
      {
        id: 'majorityLiqDist',
        position: 'bottomLeft',
        render: (row: PerpsTableDataWithExtra) => {
          return (
            <MobileListSubContentCard
              label={t('Whl Liq Dist')}
              value={
                isValidNumber(row.majorityLiqDist)
                  ? formatNumberFromLib(row.majorityLiqDist!, {
                      output: 'percent',
                      mantissa: 2,
                      average: true,
                    })
                  : '-'
              }
            />
          );
        },
      },
      {
        id: 'lsRatio',
        position: 'bottomLeft',
        render: (row: PerpsTableDataWithExtra) => {
          return (
            <MobileListSubContentCard
              label={t('L/S')}
              value={
                isValidNumber(row.lsRatio)
                  ? formatNumberFromLib(row.lsRatio!, {
                      output: 'percent',
                      mantissa: 2,
                      average: true,
                    })
                  : '-'
              }
            />
          );
        },
      },
      {
        id: 'tradersLS',
        position: 'bottomLeft',
        render: (row: PerpsTableDataWithExtra) => {
          const longTraders = row.extra_state.long_traders;
          const shortTraders = row.extra_state.short_traders;
          const value =
            isValidNumber(longTraders) && isValidNumber(shortTraders)
              ? `${longTraders}/${shortTraders}`
              : '-';
          return <MobileListSubContentCard label={t('L/S')} value={value} />;
        },
      },
      {
        id: 'liquidity',
        position: 'bottomLeft',
        render: (row: PerpsTableDataWithExtra) => {
          return (
            <MobileListSubContentCard
              label={t('Liq')}
              value={`${formatNumber({ amount: row.state.liquidity, output: 'currency' })}`}
            />
          );
        },
      },
      {
        id: 'marketCap',
        position: 'bottomLeft',
        render: (row: PerpsTableDataWithExtra) => {
          return (
            <MobileListSubContentCard
              label={t('MC')}
              value={`${formatNumber({ amount: row.state.market_cap, output: 'currency' })}`}
            />
          );
        },
      },
    ];

    if (!columnStates || Object.keys(columnStates).length === 0) {
      return allColumns;
    }

    const filteredColumns = [
      allColumns[0], // always keep market column
      allColumns[1], // always keep lastPrice column
      ...allColumns.slice(2).filter((col) => {
        if (!col.id) {
          return true;
        }
        return columnStates[col.id];
      }),
    ];

    return filteredColumns;
  }, [t, timeframe, columnStates]);

  return {
    columns,
  };
}
