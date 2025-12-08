import { formatPerpsPriceFixed } from '@/lib/perpsPriceFormatter';
import { cn } from '@/lib/utils';
import { useTranslations } from 'next-intl';
import numbro from 'numbro';
import { useMemo } from 'react';
import { BasicNumberCell } from '../../cells/BasicNumber';
import { BasicTextCell, BasicTextHeader } from '../../cells/BasicText';
import { DateTimeCell, DateTimeHeader } from '../../cells/DateTime';
import {
  FilledInPercentageCell,
  FilledInPercentageHeader,
} from '../../cells/FilledInPercentage';
import { TokenNameCell, TokenNameHeader } from '../../cells/TokenName';
import { TradeSideCell, TradeSideHeader } from '../../cells/TradeSide';

export interface OrderHistoryItem {
  symbol: string;
  chain: string;
  imageUrl: string;
  tokenMint: string | undefined;
  timestamp: number;
  isBuy: boolean;
  onClick: () => void;
  amountInNative: number;
  filledSize: number;
  isMarketOrder: boolean;
  priceInUsd: number;
  marketCapInUsd: number | undefined;
  filledInPercentage: number;
  status: string;
  side: string;
  orderType: string;
}

export function useOrderHistoryTableColumns() {
  const t = useTranslations();

  const orderHistoryColumns = useMemo(() => {
    return [
      {
        header: <DateTimeHeader title={t('Time')} />,
        getRawHeader: () => t('Date'),
        getRawData: (row: OrderHistoryItem) => {
          return new Date(row.timestamp * 1000).toISOString();
        },
        cell: (row: OrderHistoryItem) => (
          <DateTimeCell unixTimestamp={row.timestamp} />
        ),
      },
      {
        header: <TradeSideHeader />,
        cell: (row: OrderHistoryItem) => <TradeSideCell isBuy={row.isBuy} />,
        getRawHeader: () => t('Side'),
        getRawData: (row: OrderHistoryItem) => {
          return row.isBuy ? t('Buy') : t('Sell');
        },
      },
      {
        header: <TokenNameHeader />,
        getRawHeader: () => t('Coin'),
        getRawData: (row: OrderHistoryItem) => {
          return row.symbol;
        },
        cell: (row: OrderHistoryItem) => {
          return (
            <TokenNameCell
              imageUrl={row.imageUrl}
              symbol={row.symbol}
              chain={row.chain}
              onClick={row.onClick}
              tokenMint={row.tokenMint}
            />
          );
        },
      },
      {
        header: <BasicTextHeader title={t('Size')} align="left" />,
        getRawHeader: () => t('Size'),
        getRawData: (row: OrderHistoryItem) => {
          return row.amountInNative;
        },
        cell: (row: OrderHistoryItem) => {
          const size = numbro(row.amountInNative).format({
            thousandSeparated: true,
          });
          return <BasicTextCell text={`${size} ${row.symbol}`} align="left" />;
        },
      },
      {
        header: <BasicTextHeader title={t('Price')} align="left" />,
        getRawHeader: () => t('Price'),
        getRawData: (row: OrderHistoryItem) => {
          return row.isMarketOrder
            ? 'Market'
            : formatPerpsPriceFixed(row.priceInUsd, 0);
        },
        cell: (row: OrderHistoryItem) => {
          if (row.isMarketOrder) {
            return (
              <BasicTextCell
                text={`Market`}
                align="left"
                className="font-sans text-sm!"
              />
            );
          }
          return (
            <BasicNumberCell
              align="left"
              amount={row.priceInUsd}
              prefix="$"
              className={cn({
                'text-green-400': row.isBuy,
                'text-red-400': !row.isBuy,
              })}
            />
          );
        },
      },
      {
        header: <FilledInPercentageHeader align="left" />,
        getRawHeader: () => t('Filled'),
        getRawData: (row: OrderHistoryItem) => {
          return row.filledInPercentage + '%';
        },
        cell: (row: OrderHistoryItem) => (
          <FilledInPercentageCell
            filledInPercentage={row.filledInPercentage}
            align="left"
          />
        ),
      },
      {
        header: <BasicTextHeader title={t('Status')} align="left" />,
        getRawHeader: () => t('Status'),
        getRawData: (row: OrderHistoryItem) => {
          return row.status;
        },
        cell: (row: OrderHistoryItem) => (
          <BasicTextCell
            text={row.status}
            align="left"
            className="font-sans text-sm! capitalize"
          />
        ),
      },
    ];
  }, [t]);

  return orderHistoryColumns;
}
