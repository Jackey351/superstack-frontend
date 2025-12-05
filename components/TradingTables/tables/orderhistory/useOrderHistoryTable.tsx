import { useTranslations } from 'next-intl';
import { useMemo } from 'react';
import { BasicTextHeader } from '../../cells/BasicText';
import { DateTimeHeader } from '../../cells/DateTime';
import { FilledInPercentageHeader } from '../../cells/FilledInPercentage';
import { TokenNameHeader } from '../../cells/TokenName';
import { TPSLHeader } from '../../cells/TPSL';
import { usePerpsOrderHistoryTableData } from './usePerpsOrderHistoryTableData';
import { useSpotOrderHistoryTableData } from './useSpotOrderHistoryTableData';

export type OrderHistoryItem = {
  unixTimestamp: number;
  symbol: string;
  filledInPercentage: number;
  isBuy: boolean;
  useLongShort: boolean;
  tpPriceInUSD: string | undefined;
  slPriceInUSD: string | undefined;
  time: React.ReactNode;
  type: React.ReactNode;
  direction: React.ReactNode;
  coin: React.ReactNode;
  size: React.ReactNode;
  filled: React.ReactNode;
  price: React.ReactNode;
  reduceOnly: React.ReactNode;
  triggerCondition: React.ReactNode;
  tpSl: React.ReactNode;
  status: React.ReactNode;
};

export function useOrderHistoryTableColumns() {
  const t = useTranslations();

  const positionColumns = useMemo(() => {
    return [
      {
        header: <DateTimeHeader />,
        cell: (row: OrderHistoryItem) => row.time,
        getRawHeader: () => t('Date'),
        getRawData: (row: OrderHistoryItem) => {
          return new Date(row.unixTimestamp * 1000).toISOString();
        },
      },
      {
        header: <BasicTextHeader title={t('Type')} align="left" />,
        cell: (row: OrderHistoryItem) => row.type,
      },
      {
        header: <TokenNameHeader />,
        cell: (row: OrderHistoryItem) => row.coin,
        getRawHeader: () => t('Coin'),
        getRawData: (row: OrderHistoryItem) => {
          return row.symbol ?? '';
        },
      },
      {
        header: <BasicTextHeader title={t('Direction')} align="left" />,
        cell: (row: OrderHistoryItem) => row.direction,
        getRawData: (row: OrderHistoryItem) => {
          return row.useLongShort
            ? row.isBuy
              ? t('Long')
              : t('Short')
            : row.isBuy
              ? t('Buy')
              : t('Sell');
        },
      },
      {
        header: <BasicTextHeader title={t('Size')} align="left" />,
        cell: (row: OrderHistoryItem) => row.size,
      },
      {
        header: <FilledInPercentageHeader align="left" />,
        cell: (row: OrderHistoryItem) => row.filled,
        getRawHeader: () => t('Filled'),
        getRawData: (row: OrderHistoryItem) => {
          return row.filledInPercentage + '%';
        },
      },
      {
        header: <BasicTextHeader title={t('Price')} align="left" />,
        cell: (row: OrderHistoryItem) => row.price,
      },
      {
        header: <BasicTextHeader title={t('Reduce Only')} align="left" />,
        cell: (row: OrderHistoryItem) => row.reduceOnly,
      },
      {
        header: (
          <BasicTextHeader title={t('Trigger Conditions')} align="left" />
        ),
        cell: (row: OrderHistoryItem) => row.triggerCondition,
      },
      {
        header: <TPSLHeader align="left" />,
        cell: (row: OrderHistoryItem) => row.tpSl,
        getRawHeader: () => t('TP/SL'),
        getRawData: (row: OrderHistoryItem) => {
          return `${row.tpPriceInUSD ?? '-'}/${row.slPriceInUSD ?? '-'}`;
        },
      },
      {
        header: <BasicTextHeader title={t('Status')} align="left" />,
        cell: (row: OrderHistoryItem) => row.status,
      },
    ];
  }, [t]);

  return positionColumns;
}

export const useOrderHistoryTable = ({
  isCurrentWallet,
  enabled,
  walletAddress,
  vaultChildAddresses,
}: {
  isCurrentWallet: boolean;
  enabled: boolean;
  vaultChildAddresses?: string[];
  walletAddress: string | undefined;
}) => {
  const {
    data: spotOrderHistoryData,
    loading: spotOrderHistoryLoading,
    error: spotOrderHistoryError,
  } = useSpotOrderHistoryTableData({
    isCurrentWallet,
    enabled: isCurrentWallet && enabled,
  });

  const {
    data: perpsOrderHistoryData,
    loading: perpsOrderHistoryLoading,
    error: perpsOrderHistoryError,
  } = usePerpsOrderHistoryTableData({
    walletAddress,
    vaultChildAddresses,
    enabled,
  });

  const orderHistoryColumns = useOrderHistoryTableColumns();

  return useMemo(() => {
    return {
      orderHistoryColumns,
      orderHistoryData: [
        ...perpsOrderHistoryData,
        ...spotOrderHistoryData,
      ].sort((a, b) => b.unixTimestamp - a.unixTimestamp),
      orderHistoryLoading: spotOrderHistoryLoading || perpsOrderHistoryLoading,
      orderHistoryError: spotOrderHistoryError || perpsOrderHistoryError,
    };
  }, [
    orderHistoryColumns,
    spotOrderHistoryData,
    perpsOrderHistoryData,
    spotOrderHistoryLoading,
    perpsOrderHistoryLoading,
    spotOrderHistoryError,
    perpsOrderHistoryError,
  ]);
};
