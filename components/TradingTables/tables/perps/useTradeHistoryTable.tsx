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
              : row.amountInNative;
          } catch {
            return '';
          }
        },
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
      },
      {
        header: <PnLHeader align="left" />,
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
        getRawHeader: () => t('PnL'),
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
