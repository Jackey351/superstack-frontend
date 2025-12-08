import { useEffect, useMemo, useState } from 'react';
import { DateTimeCell, DateTimeHeader } from '../../cells/DateTime';
import { BasicTextCell, BasicTextHeader } from '../../cells/BasicText';
import { TokenNameCell, TokenNameHeader } from '../../cells/TokenName';
import {
  FilledInPercentageCell,
  FilledInPercentageHeader,
} from '../../cells/FilledInPercentage';
import { TPSLCell, TPSLHeader } from '../../cells/TPSL';
import { useTranslations } from 'next-intl';
import { useOrderHistoryDataSource } from '../../datasource/perps/useOrderHistoryDataSource';

export interface OrderHistoryItem {
  orderId: string;
  chain: string;
  unixTimestamp: number;
  orderType: string;
  symbol: string;
  displayName: string;
  isLong: boolean;
  onClick: () => void;
  amountInNative: string;
  filledSize: string;
  filledInPercentage: number;
  limitPriceInUSD: string;
  reduceOnly: boolean;
  triggerCondition: string;
  tpPriceInUSD: string | undefined;
  slPriceInUSD: string | undefined;
  status: string;
}

export function usePerpsOrderHistoryTable({
  walletAddress,
  vaultChildAddresses,
  initialEnabled,
}: {
  walletAddress: string | undefined;
  vaultChildAddresses?: string[];
  initialEnabled: boolean;
}) {
  const t = useTranslations();
  const [enabled, setEnabled] = useState(false);
  const {
    orderHistoryData,
    isLoading: orderHistoryLoading,
    error: orderHistoryError,
  } = useOrderHistoryDataSource({
    walletAddress,
    vaultChildAddresses,
    enabled,
  });

  const orderHistoryColumns = useMemo(() => {
    return [
      {
        header: <DateTimeHeader />,
        cell: (row: OrderHistoryItem) => {
          return <DateTimeCell unixTimestamp={row.unixTimestamp} />;
        },
        getRawHeader: () => t('Date'),
        getRawData: (row: OrderHistoryItem) => {
          return new Date(row.unixTimestamp * 1000).toISOString();
        },
      },
      {
        header: <BasicTextHeader title={t('Type')} align="left" />,
        cell: (row: OrderHistoryItem) => {
          return (
            <BasicTextCell
              align="left"
              className="font-sans text-sm!"
              text={row.orderType}
            />
          );
        },
      },
      {
        header: <TokenNameHeader />,
        cell: (row: OrderHistoryItem) => {
          return (
            <TokenNameCell
              symbol={row.symbol}
              displayName={row.displayName}
              isBuy={row.isLong}
              usePerpsIcon
              onClick={row.onClick}
              chain={row.chain}
            />
          );
        },
        getRawHeader: () => t('Coin'),
        getRawData: (row: OrderHistoryItem) => {
          return row.symbol ?? '';
        },
      },
      {
        header: <BasicTextHeader title={t('Size')} align="left" />,
        cell: (row: OrderHistoryItem) => {
          return <BasicTextCell text={row.amountInNative} align="left" />;
        },
      },
      {
        header: <FilledInPercentageHeader align="left" />,
        cell: (row: OrderHistoryItem) => (
          <FilledInPercentageCell
            filledInPercentage={row.filledInPercentage}
            align="left"
          />
        ),
        getRawHeader: () => t('Filled'),
        getRawData: (row: OrderHistoryItem) => {
          return row.filledInPercentage + '%';
        },
      },
      {
        header: <BasicTextHeader title={t('Price')} align="left" />,
        cell: (row: OrderHistoryItem) => {
          return (
            <BasicTextCell
              text={row.limitPriceInUSD}
              align="left"
              className={
                row.limitPriceInUSD === 'Market'
                  ? 'font-sans text-sm!'
                  : undefined
              }
            />
          );
        },
      },
      {
        header: <BasicTextHeader title={t('Reduce Only')} align="left" />,
        cell: (row: OrderHistoryItem) => (
          <BasicTextCell
            text={row.reduceOnly ? 'Yes' : 'No'}
            className="font-sans text-sm!"
            align="left"
          />
        ),
      },
      {
        header: (
          <BasicTextHeader title={t('Trigger Conditions')} align="left" />
        ),
        cell: (row: OrderHistoryItem) => (
          <BasicTextCell
            text={row.triggerCondition}
            className={`font-sans text-sm! ${row.triggerCondition === 'N/A' ? 'text-slate-500' : ''}`}
            align="left"
          />
        ),
      },
      {
        header: <TPSLHeader align="left" />,
        cell: (row: OrderHistoryItem) => (
          <TPSLCell
            symbol={row.symbol}
            tpUsd={row.tpPriceInUSD}
            slUsd={row.slPriceInUSD}
            editable={false}
            align="left"
          />
        ),
        getRawHeader: () => t('TP/SL'),
        getRawData: (row: OrderHistoryItem) => {
          return `${row.tpPriceInUSD ?? '-'}/${row.slPriceInUSD ?? '-'}`;
        },
      },
      {
        header: <BasicTextHeader title={t('Status')} align="left" />,
        cell: (row: OrderHistoryItem) => (
          <BasicTextCell
            text={row.status}
            className="font-sans text-sm! capitalize"
            align="left"
          />
        ),
      },
    ];
  }, [t]);

  useEffect(() => {
    if (initialEnabled) {
      setEnabled(true);
    }
  }, [initialEnabled]);

  return {
    orderHistoryColumns,
    orderHistoryData,
    orderHistoryLoading,
    orderHistoryError,
  };
}
