import DisplayNumber, { formatNumber } from '@/components/DisplayNumber';
import MobileListSubContentCard from '@/components/MobileListSubContentCard';
import PerpsTokenCard from '@/components/PerpsTokenCard';
import { DefaultSkeleton } from '@/components/Skeleton/DefaultSkeleton';
import { TokenSkeleton } from '@/components/Skeleton/TokenSkeleton';
import { useTranslations } from 'next-intl';
import numeral from 'numeral';
import { useMemo } from 'react';

import FlashingCell from '@/components/FlashingCell';
import { MarketSelectData } from './useMarketSelectData';

export function useMarketSelectTable({
  selectable,
  isSuperstack,
  showMarketName,
}: {
  selectable?: boolean;
  isSuperstack?: (row: MarketSelectData) => boolean;
  showMarketName?: boolean;
}) {
  const t = useTranslations();

  const columns = useMemo(() => {
    return [
      {
        header: () => (
          <div className="flex w-full items-center justify-start gap-1">
            <span>{t('Market_Table_Header')}</span>
          </div>
        ),
        skeleton: <TokenSkeleton className="min-w-[240px]" />,
        cell: (row: MarketSelectData) => {
          return (
            <PerpsTokenCard
              name={row.name}
              displaySymbol={row.displaySymbol}
              maxLeverage={row.maxLeverage}
              selectable={selectable}
              isSuperstack={isSuperstack?.(row)}
              showMarketName={showMarketName}
            />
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
        sortKey: 'lastPx',
        skeleton: <DefaultSkeleton className="flex justify-end" />,
        cell: (row: MarketSelectData) => {
          return (
            <div className="flex justify-end font-mono text-sm">
              <DisplayNumber
                prefix="$"
                amount={row.markPx}
                className="text-sm"
                noAbbreviationBelow={1000000000000000000}
              />
            </div>
          );
        },
        mobile: {
          position: 'topRight',
          render: (row: MarketSelectData) => {
            return (
              <div className="flex flex-col items-end gap-1">
                <DisplayNumber
                  prefix="$"
                  amount={row.markPx ?? 0}
                  className="font-mono text-sm"
                />
                <div className="-my-1 flex items-center gap-1">
                  <span className="text-xs whitespace-nowrap text-slate-500 uppercase">
                    {t('24H')}
                  </span>
                  {row.change24h !== undefined && (
                    <FlashingCell value={row.change24h} className="text-xs" />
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
              <span>{t('24h Change')}</span>
            </div>
          );
        },
        sortKey: 'change24h',
        skeleton: <DefaultSkeleton className="flex justify-end" />,
        cell: (row: MarketSelectData) => {
          return (
            row.change24h !== undefined && (
              <FlashingCell value={row.change24h} />
            )
          );
        },
        mobile: {
          hidden: true,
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
        sortKey: 'dayNtlVlm',
        skeleton: <DefaultSkeleton className="flex justify-end" />,
        cell: (row: MarketSelectData) => {
          return (
            <div className="flex justify-end font-mono text-sm">
              {
                // formatNumber(row.dayNtlVlm, {
                //   output: 'currency',
                //   mantissa: 2,
                //   average: true,
                // })
                formatNumber({ amount: row.dayNtlVlm, output: 'currency' })
              }
            </div>
          );
        },
        mobile: {
          position: 'bottomLeft',
          render: (row: MarketSelectData) => {
            return (
              <MobileListSubContentCard
                label={t('VOL')}
                value={
                  // formatNumber(row.dayNtlVlm, {
                  //   output: 'currency',
                  //   mantissa: 2,
                  //   average: true,
                  // })
                  formatNumber({ amount: row.dayNtlVlm, output: 'currency' })
                }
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
        sortKey: 'funding',
        skeleton: <DefaultSkeleton className="flex justify-end" />,
        cell: (row: MarketSelectData) => {
          return (
            <div className="flex justify-end font-mono text-sm">
              {numeral(Number(row.funding) * 8).format('0.0000%')}
            </div>
          );
        },
        mobile: {
          position: 'bottomLeft',
          render: (row: MarketSelectData) => {
            return (
              <MobileListSubContentCard
                label={t('8H')}
                value={numeral(row.funding).format('0.0000%')}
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
        skeleton: <DefaultSkeleton className="flex justify-end" />,
        sortKey: 'openInterestUsd',
        cell: (row: MarketSelectData) => {
          return (
            <div className="flex justify-end font-mono text-sm">
              {
                //  formatNumber(row.openInterestUsd, {
                //   output: 'currency',
                //   mantissa: 2,
                //   average: true,
                // })
                formatNumber({
                  amount: row.openInterestUsd,
                  output: 'currency',
                })
              }
            </div>
          );
        },
        mobile: {
          position: 'bottomLeft',
          render: (row: MarketSelectData) => {
            return (
              <MobileListSubContentCard
                label={t('INT')}
                value={
                  // formatNumber(row.openInterestUsd, {
                  //   output: 'currency',
                  //   mantissa: 2,
                  //   average: true,
                  // })
                  formatNumber({
                    amount: row.openInterestUsd,
                    output: 'currency',
                  })
                }
              />
            );
          },
        },
      },
    ];
  }, [isSuperstack, selectable, showMarketName, t]);

  return {
    columns,
  };
}
