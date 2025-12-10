import { useMemo } from 'react';
import { useTranslations } from 'next-intl';
import numbro from 'numbro';
import BigNumber from 'bignumber.js';
import { TradingTablesColumn } from '../../context/types';
import {
  PositionHistoryItem,
  usePositionHistoryDataSource,
} from './usePositionHistory';
import { DateTimeCell, DateTimeHeader } from '../../cells/DateTime';
import {
  TokenNameHeader,
  TokenNameWithLeverageCell,
} from '../../cells/TokenName';
import { BasicNumberCell, BasicNumberHeader } from '../../cells/BasicNumber';
import { BasicTextCell, BasicTextHeader } from '../../cells/BasicText';
import { PnLCell, PnLHeader } from '../../cells/PnL';
import {
  AmountOrUSDAmountCell,
  AmountOrUSDAmountHeader,
} from '../../cells/AmountOrUSDAmount';

export function usePositionHistoryTable({
  walletAddress,
  vaultChildAddresses,
  enabled,
}: {
  walletAddress: string | undefined;
  vaultChildAddresses?: string[];
  enabled: boolean;
}) {
  const t = useTranslations();
  const { positionHistoryData, isLoading, error } =
    usePositionHistoryDataSource({
      walletAddress,
      vaultChildAddresses,
      enabled,
    });

  const positionHistoryColumns = useMemo<TradingTablesColumn[]>(() => {
    return [
      {
        header: <DateTimeHeader title={t('Opened')} />,
        cell: (row: PositionHistoryItem) => (
          <DateTimeCell unixTimestamp={row.openedAt} />
        ),
        getRawHeader: () => t('Opened'),
        getRawData: (row: PositionHistoryItem) => {
          return new Date(row.openedAt * 1000).toISOString();
        },
      },
      {
        header: <DateTimeHeader title={t('Closed')} />,
        cell: (row: PositionHistoryItem) =>
          row.closedAt ? (
            <DateTimeCell unixTimestamp={row.closedAt} />
          ) : (
            <BasicTextCell text="-" align="left" className="text-slate-500" />
          ),
        getRawHeader: () => t('Closed'),
        getRawData: (row: PositionHistoryItem) => {
          return row.closedAt
            ? new Date(row.closedAt * 1000).toISOString()
            : '-';
        },
      },
      {
        header: <TokenNameHeader />,
        cell: (row: PositionHistoryItem) => (
          <TokenNameWithLeverageCell
            symbol={row.symbol}
            displayName={row.displayName}
            usePerpsIcon
            onClick={row.onClick}
          />
        ),
        getRawHeader: () => t('Coin'),
        getRawData: (row: PositionHistoryItem) => row.symbol,
      },
      {
        header: <AmountOrUSDAmountHeader align="left" />,
        cell: (row: PositionHistoryItem) => (
          <AmountOrUSDAmountCell
            amountUsd={row.sizeInUsd}
            amountNative={row.sizeInNative}
            symbol={row.symbol}
            align="left"
          />
        ),
        getRawHeader: () => t('Size'),
        getRawData: (row: PositionHistoryItem) => row.sizeInUsd,
      },
      {
        header: <BasicNumberHeader title={t('Entry Price')} align="left" />,
        cell: (row: PositionHistoryItem) => {
          let amount: string | number = row.entryPriceInUsd;
          try {
            const bn = new BigNumber(row.entryPriceInUsd);
            if (!bn.isNaN() && bn.isFinite()) {
              amount = bn.toPrecision(6);
            }
          } catch {
            // fallback to original value
          }
          return (
            <BasicNumberCell
              amount={amount}
              decimalsCount="all"
              prefix="$"
              align="left"
            />
          );
        },
        getRawData: (row: PositionHistoryItem) => row.entryPriceInUsd,
      },
      {
        header: <BasicNumberHeader title={t('Mark Price')} align="left" />,
        cell: (row: PositionHistoryItem) => (
          <BasicNumberCell
            amount={row.markPriceInUsd}
            decimalsCount="all"
            prefix="$"
            align="left"
          />
        ),
        getRawData: (row: PositionHistoryItem) => row.markPriceInUsd,
      },
      {
        header: <PnLHeader align="left" />,
        cell: (row: PositionHistoryItem) => (
          <PnLCell
            shareable={row.closedAt !== null}
            data={{
              type: 'perp',
              symbol: row.symbol,
              entrySide: row.isLong ? 'long' : 'short',
              entryPriceInUSD: row.entryPriceInUsd,
              markPriceInUSD: row.markPriceInUsd,
              sizeDecimals: 4,
              pnlInUSD: row.pnlInUsd,
              pnlPercentage: row.pnlPercentage,
            }}
            align="left"
          />
        ),
        getRawHeader: () => t('PnL'),
        getRawData: (row: PositionHistoryItem) => row.pnlInUsd,
      },
      {
        header: <BasicNumberHeader title={t('Liq_Price')} align="left" />,
        cell: (row: PositionHistoryItem) =>
          row.liquidationPriceInUsd ? (
            <BasicNumberCell
              amount={row.liquidationPriceInUsd}
              prefix="$"
              align="left"
              noAbbreviationBelow={1000000000000000000}
            />
          ) : (
            <BasicTextCell text="-" align="left" className="text-slate-500" />
          ),
        getRawData: (row: PositionHistoryItem) =>
          row.liquidationPriceInUsd ?? '-',
      },
      {
        header: <BasicTextHeader title={t('Margin')} align="left" />,
        cell: (row: PositionHistoryItem) => (
          <div className="flex flex-wrap items-center justify-start gap-1 sm:flex-nowrap">
            <span className="font-mono break-all">
              $
              {numbro(row.marginUsedInUsd).format({
                thousandSeparated: true,
              })}
            </span>
            <span className="font-sans text-[13px]"> ({row.marginType})</span>
          </div>
        ),
        getRawData: (row: PositionHistoryItem) =>
          `${row.marginUsedInUsd} (${row.marginType})`,
      },
    ];
  }, [t]);

  return useMemo(
    () => ({
      positionHistoryColumns,
      positionHistoryData,
      positionHistoryLoading: isLoading,
      positionHistoryError: error,
    }),
    [positionHistoryColumns, positionHistoryData, isLoading, error],
  );
}
