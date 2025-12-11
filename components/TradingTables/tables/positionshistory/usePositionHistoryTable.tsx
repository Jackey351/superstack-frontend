import BigNumber from 'bignumber.js';
import { useTranslations } from 'next-intl';
import { useMemo } from 'react';
import {
  AmountOrUSDAmountCell,
  AmountOrUSDAmountHeader,
} from '../../cells/AmountOrUSDAmount';
import { BasicNumberCell, BasicNumberHeader } from '../../cells/BasicNumber';
import { BasicTextCell } from '../../cells/BasicText';
import { DateTimeCell, DateTimeHeader } from '../../cells/DateTime';
import { PnLCell, PnLHeader } from '../../cells/PnL';
import { TokenNameCell, TokenNameHeader } from '../../cells/TokenName';
import { TradingTablesColumn } from '../../context/types';
import {
  PositionHistoryItem,
  usePositionHistoryDataSource,
} from './usePositionHistory';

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
        cell: (row: PositionHistoryItem) =>
          row.openedAt ? (
            <DateTimeCell unixTimestamp={row.openedAt} />
          ) : (
            <BasicTextCell text="-" align="left" className="text-slate-500" />
          ),
        getRawHeader: () => t('Opened'),
        getRawData: (row: PositionHistoryItem) => {
          return row.openedAt
            ? new Date(row.openedAt * 1000).toISOString()
            : '-';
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
          <TokenNameCell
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
        header: <BasicNumberHeader title={t('Close Price')} align="left" />,
        cell: (row: PositionHistoryItem) =>
          row.exitPriceInUsd ? (
            <BasicNumberCell
              amount={row.exitPriceInUsd}
              decimalsCount="all"
              prefix="$"
              align="left"
            />
          ) : (
            <div className="text-slate-500">-</div>
          ),
        getRawData: (row: PositionHistoryItem) => row.exitPriceInUsd,
      },
      {
        header: <PnLHeader align="left" />,
        cell: (row: PositionHistoryItem) =>
          row.markPriceInUsd || row.exitPriceInUsd ? (
            <PnLCell
              data={{
                type: 'perp',
                symbol: row.symbol,
                entrySide: row.isLong ? 'long' : 'short',
                entryPriceInUSD: row.entryPriceInUsd,
                markPriceInUSD: row.markPriceInUsd || row.exitPriceInUsd || 0,
                sizeDecimals: 4,
                pnlInUSD: row.pnlInUsd,
                pnlPercentage: undefined,
                isClosed: row.closedAt !== null,
              }}
              align="left"
            />
          ) : (
            <div className="text-slate-500">-</div>
          ),
        getRawHeader: () => t('PnL'),
        getRawData: (row: PositionHistoryItem) => row.pnlInUsd,
      },
      // {
      //   header: <BasicNumberHeader title={t('Liq_Price')} align="left" />,
      //   cell: (row: PositionHistoryItem) =>
      //     row.liquidationPriceInUsd ? (
      //       <BasicNumberCell
      //         amount={row.liquidationPriceInUsd}
      //         prefix="$"
      //         align="left"
      //         noAbbreviationBelow={1000000000000000000}
      //       />
      //     ) : (
      //       <BasicTextCell text="-" align="left" className="text-slate-500" />
      //     ),
      //   getRawData: (row: PositionHistoryItem) =>
      //     row.liquidationPriceInUsd ?? '-',
      // },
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
