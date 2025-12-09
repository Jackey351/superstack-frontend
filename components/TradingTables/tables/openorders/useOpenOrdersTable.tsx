import { useTranslations } from 'next-intl';
import { useCallback, useMemo } from 'react';
import { BasicTextHeader } from '../../cells/BasicText';
import { DateTimeHeader } from '../../cells/DateTime';
import { TokenNameHeader } from '../../cells/TokenName';
import { TPSLHeader } from '../../cells/TPSL';
import { usePerpsOpenOrdersTableData } from './usePerpsOpenOrdersTableData';
import { useSpotOpenOrdersTableData } from './useSpotOpenOrdersTableData';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';

export type OpenOrderItem = {
  unixTimestamp: number;
  symbol: string;
  isBuy: boolean;
  useLongShort: boolean;
  time: React.ReactNode;
  type: React.ReactNode;
  coin: React.ReactNode;
  direction: React.ReactNode;
  size: React.ReactNode;
  filled: React.ReactNode;
  price: React.ReactNode;
  reduceOnly: React.ReactNode;
  triggerCondition: React.ReactNode;
  tpSl: React.ReactNode;
  action: React.ReactNode;
};

export function useOpenOrdersTableColumns(
  handleCancelAllOrders: () => Promise<void>,
) {
  const t = useTranslations();

  const openOrdersColumns = useMemo(() => {
    return [
      {
        header: <DateTimeHeader />,
        cell: (row: OpenOrderItem) => row.time,
        getRawHeader: () => t('Date'),
        getRawData: (row: OpenOrderItem) => {
          return new Date(row.unixTimestamp * 1000).toISOString();
        },
      },
      {
        header: <BasicTextHeader title={t('Type')} align="left" />,
        cell: (row: OpenOrderItem) => row.type,
      },
      {
        header: <TokenNameHeader />,
        cell: (row: OpenOrderItem) => row.coin,
        getRawHeader: () => t('Coin'),
        getRawData: (row: OpenOrderItem) => {
          return row.symbol ?? '';
        },
      },
      {
        header: <BasicTextHeader title={t('Direction')} align="left" />,
        cell: (row: OpenOrderItem) => row.direction,
      },
      {
        header: <BasicTextHeader title={t('Size')} align="left" />,
        cell: (row: OpenOrderItem) => row.size,
      },
      {
        header: <BasicTextHeader title={t('% Filled')} align="left" />,
        cell: (row: OpenOrderItem) => row.filled,
      },
      {
        header: <BasicTextHeader title={t('Price')} align="left" />,
        cell: (row: OpenOrderItem) => row.price,
      },
      {
        header: <BasicTextHeader title={t('Reduce Only')} align="left" />,
        cell: (row: OpenOrderItem) => row.reduceOnly,
      },
      {
        header: (
          <BasicTextHeader title={t('Trigger Conditions')} align="left" />
        ),
        cell: (row: OpenOrderItem) => row.triggerCondition,
      },
      {
        header: <TPSLHeader align="left" />,
        cell: (row: OpenOrderItem) => row.tpSl,
        getRawHeader: () => t('TP/SL'),
      },
      {
        header: () => {
          return (
            <div className="flex items-center justify-start px-3">
              <Button
                variant="destructive"
                className="h-auto rounded-md px-1.5 py-0.5 text-xs"
                onClick={handleCancelAllOrders}
              >
                {t('Cancel All')}
              </Button>
            </div>
          );
        },
        cell: (row: OpenOrderItem) => row.action,
      },
    ];
  }, [handleCancelAllOrders, t]);

  return openOrdersColumns;
}

export const useOpenOrdersTable = ({
  isCurrentWallet,
  enabled = true,
  walletAddress,
}: {
  isCurrentWallet: boolean;
  enabled?: boolean;
  walletAddress: string | undefined;
}) => {
  const t = useTranslations();
  const {
    data: spotOpenOrdersData,
    loading: spotOpenOrdersLoading,
    error: spotOpenOrdersError,
    handleCancelAllOrders: spotHandleCancelAllOrders,
  } = useSpotOpenOrdersTableData({
    isCurrentWallet,
    enabled: isCurrentWallet && enabled,
    tradable: isCurrentWallet,
  });

  const {
    data: perpsOpenOrdersData,
    loading: perpsOpenOrdersLoading,
    error: perpsOpenOrdersError,
    handleCancelAllOrders: perpsHandleCancelAllOrders,
  } = usePerpsOpenOrdersTableData({
    walletAddress,
    enabled,
    tradable: isCurrentWallet,
  });

  const handleCancelAllOrders = useCallback(async () => {
    const isPerpsSuccess = await perpsHandleCancelAllOrders();
    if (isPerpsSuccess) {
      const isSpotSuccess = await spotHandleCancelAllOrders();
      if (isSpotSuccess) {
        toast.success(t('Orders cancelled'));
      }
    }
  }, [perpsHandleCancelAllOrders, t, spotHandleCancelAllOrders]);

  const openOrdersColumns = useOpenOrdersTableColumns(handleCancelAllOrders);

  return useMemo(() => {
    return {
      openOrdersColumns,
      openOrdersData: [...perpsOpenOrdersData, ...spotOpenOrdersData].sort(
        (a, b) => b.unixTimestamp - a.unixTimestamp,
      ),
      openOrdersLoading: spotOpenOrdersLoading || perpsOpenOrdersLoading,
      openOrdersError: spotOpenOrdersError || perpsOpenOrdersError,
    };
  }, [
    openOrdersColumns,
    spotOpenOrdersData,
    perpsOpenOrdersData,
    spotOpenOrdersLoading,
    perpsOpenOrdersLoading,
    spotOpenOrdersError,
    perpsOpenOrdersError,
  ]);
};
