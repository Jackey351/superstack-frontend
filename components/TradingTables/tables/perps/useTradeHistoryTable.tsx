import { useEffect, useMemo, useState } from 'react';
import { DateTimeCell, DateTimeHeader } from '../../cells/DateTime';
import { TokenNameCell, TokenNameHeader } from '../../cells/TokenName';
import { BasicTextCell, BasicTextHeader } from '../../cells/BasicText';
import numbro from 'numbro';
import {
  amountColTypeAtom,
  AmountOrUSDAmountCell,
  AmountOrUSDAmountHeader,
} from '../../cells/AmountOrUSDAmount';
import { PnLCell, PnLHeader } from '../../cells/PnL';
import { useAtom } from 'jotai';
import BigNumber from 'bignumber.js';
import { useTranslations } from 'next-intl';
import { PerpsTradingTablesSource } from '../../context/types';
import { useTradeHistoryDataSource } from '../../datasource/perps/useTradeHistoryDataSource';
import { TokenChain } from '@/services/OrderService/types';

export interface TradeHistoryItem {
  unixTimestamp: number;
  symbol: string;
  displayName: string;
  isLong: boolean;
  onClick: () => void;
  chain: TokenChain;
  amountInNative: string;
  amountInUsd: string;
  priceInUsd: string;
  pnlInUsd: string;
  pnlPercentage: number;
  entryPriceInUSD: string;
  markPriceInUSD: string;
  sizeDecimals: number;
  side: string;
  feeInNative: string | null;
  feeTokenSymbol: string | null;
  isTaker: boolean;
}

export function usePerpsTradeHistoryTable({
  walletAddress,
  vaultChildAddresses,
  source,
  initialEnabled,
}: {
  walletAddress: string | undefined;
  vaultChildAddresses?: string[];
  source: PerpsTradingTablesSource;
  initialEnabled: boolean;
}) {
  const t = useTranslations();
  const [enabled, setEnabled] = useState(false);
  const [amountColType] = useAtom(amountColTypeAtom);

  const {
    tradeHistoryData,
    isLoading: tradeHistoryLoading,
    error: tradeHistoryError,
  } = useTradeHistoryDataSource({
    walletAddress,
    vaultChildAddresses,
    enabled,
  });

  const tradeHistoryColumns = useMemo(() => {
    const getSideColor = (dir: string) => {
      if (dir.includes('Open Long') || dir.includes('Close Short')) {
        return 'text-green-400';
      }
      return 'text-red-400';
    };
    return [
      {
        header: <DateTimeHeader />,
        cell: (row: TradeHistoryItem) => {
          return <DateTimeCell unixTimestamp={row.unixTimestamp} />;
        },
        getRawHeader: () => t('Date'),
        getRawData: (row: TradeHistoryItem) => {
          return new Date(row.unixTimestamp * 1000).toISOString();
        },
      },
      {
        header: <TokenNameHeader />,
        cell: (row: TradeHistoryItem) => {
          return (
            <TokenNameCell
              symbol={row.symbol}
              displayName={row.displayName}
              isBuy={row.isLong}
              onClick={row.onClick}
              usePerpsIcon
              chain={row.chain}
            />
          );
        },
        getRawHeader: () => t('Coin'),
        getRawData: (row: TradeHistoryItem) => {
          return row.symbol ?? '';
        },
      },
      {
        header: <BasicTextHeader title={t('Side')} align="left" />,
        cell: (row: TradeHistoryItem) => {
          return (
            <span
              className={`inline-flex rounded-sm font-sans text-sm ${getSideColor(row.side)}`}
            >
              {row.side}
            </span>
          );
        },
        getRawHeader: () => t('Side'),
        getRawData: (row: TradeHistoryItem) => row.side,
      },
      {
        header: <BasicTextHeader title={t('Price')} align="left" />,
        cell: (row: TradeHistoryItem) => {
          return (
            <BasicTextCell
              text={`$${numbro(row.priceInUsd).format({
                thousandSeparated: true,
              })}`}
              align="left"
            />
          );
        },
        getRawHeader: () => t('Price'),
        getRawData: (row: TradeHistoryItem) => row.priceInUsd,
      },
      {
        header: <AmountOrUSDAmountHeader align="left" />,
        cell: (row: TradeHistoryItem) => (
          <AmountOrUSDAmountCell
            amountUsd={Number(row.amountInUsd)}
            amountNative={Number(row.amountInNative)}
            symbol={row.symbol}
            align="left"
          />
        ),
        getRawHeader: () => {
          return amountColType === 'usd' ? 'USD' : 'Size';
        },
        getRawData: (row: TradeHistoryItem) => {
          try {
            return amountColType === 'usd'
              ? `$${row.amountInUsd}`
              : `${row.amountInNative} ${row.displayName}`;
          } catch {
            return '';
          }
        },
      },
      {
        header: <BasicTextHeader title={t('Value')} align="left" />,
        cell: (row: TradeHistoryItem) => {
          return (
            <BasicTextCell
              text={`${numbro(row.amountInUsd).format({
                thousandSeparated: true,
                mantissa: 2,
              })} USDC`}
              align="left"
            />
          );
        },
        getRawHeader: () => t('Value'),
        getRawData: (row: TradeHistoryItem) => {
          return `${numbro(row.amountInUsd).format({
            thousandSeparated: true,
            mantissa: 2,
          })}`;
        },
      },
      {
        header: <BasicTextHeader title={t('Fee')} align="left" />,
        cell: (row: TradeHistoryItem) => {
          if (row.feeInNative === null || row.feeTokenSymbol === null) {
            return (
              <BasicTextCell
                text="N/A"
                align="left"
                className="text-slate-500"
              />
            );
          }
          return (
            <BasicTextCell
              text={`${numbro(row.feeInNative).format({
                thousandSeparated: true,
                mantissa: 6,
                optionalMantissa: true,
                trimMantissa: true,
              })} ${row.feeTokenSymbol}`}
              align="left"
            />
          );
        },
        getRawHeader: () => t('Fee'),
        getRawData: (row: TradeHistoryItem) => {
          if (row.feeInNative === null || row.feeTokenSymbol === null) {
            return 'N/A';
          }
          return `${row.feeInNative} ${row.feeTokenSymbol}`;
        },
      },
      {
        header: <PnLHeader align="left" title={t('Closed PNL')} />,
        cell: (row: TradeHistoryItem) => {
          return (
            <PnLCell
              shareable={source !== PerpsTradingTablesSource.VaultDetail}
              data={{
                type: 'perp',
                symbol: row.symbol,
                entrySide: row.isLong ? 'long' : 'short',
                entryPriceInUSD: Number(row.entryPriceInUSD),
                markPriceInUSD: Number(row.markPriceInUSD),
                sizeDecimals: row.sizeDecimals,
                pnlInUSD: Number(row.pnlInUsd),
                pnlPercentage: row.pnlPercentage,
              }}
              align="left"
            />
          );
        },
        getRawHeader: () => t('Closed PNL'),
        getRawData: (row: TradeHistoryItem) => {
          try {
            if (
              BigNumber(row.pnlPercentage).isNaN() ||
              !BigNumber(row.pnlPercentage).isFinite()
            ) {
              return '-';
            }
            const pnlUsd = Number(row.pnlInUsd);
            return `${pnlUsd < 0 ? '-' : pnlUsd > 0 ? '+' : ''}$${Math.abs(pnlUsd)} (${row.pnlPercentage}%)`;
          } catch (error) {
            console.error(error);
            return '';
          }
        },
      },
      {
        header: <BasicTextHeader title={t('Type')} align="left" />,
        cell: (row: TradeHistoryItem) => {
          const type = row.isTaker ? t('Taker') : t('Maker');
          return (
            <BasicTextCell
              text={type}
              className="font-sans text-sm!"
              align="left"
            />
          );
        },
        getRawHeader: () => t('Type'),
        getRawData: (row: TradeHistoryItem) =>
          row.isTaker ? t('Taker') : t('Maker'),
      },
    ];
  }, [amountColType, source, t]);

  useEffect(() => {
    if (initialEnabled) {
      setEnabled(true);
    }
  }, [initialEnabled]);

  return {
    tradeHistoryColumns,
    tradeHistoryData,
    tradeHistoryLoading,
    tradeHistoryError,
  };
}
