import { useTranslations } from 'next-intl';
import { useCallback, useMemo } from 'react';
import { BasicTextHeader } from '../../cells/BasicText';
import { DateTimeHeader } from '../../cells/DateTime';
import { TokenNameHeader } from '../../cells/TokenName';
// import { TPSLHeader } from '../../cells/TPSL';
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
  selectedRowIds: string[] = [],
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
      // TP/SL column hidden
      // {
      //   header: <TPSLHeader align="left" />,
      //   cell: (row: OpenOrderItem) => row.tpSl,
      //   getRawHeader: () => t('TP/SL'),
      // },
      {
        header: () => {
          const buttonText =
            selectedRowIds.length > 0
              ? selectedRowIds.length === 1
                ? t('Cancel Selected')
                : `${t('Cancel Selected')} (${selectedRowIds.length})`
              : t('Cancel All');

          return (
            <div className="flex items-center justify-start px-3">
              <Button
                variant="destructive"
                className="h-auto rounded-md px-1.5 py-0.5 text-xs"
                onClick={handleCancelAllOrders}
              >
                {buttonText}
              </Button>
            </div>
          );
        },
        cell: (row: OpenOrderItem) => row.action,
      },
    ];
  }, [handleCancelAllOrders, selectedRowIds, t]);

  return openOrdersColumns;
}

export const useOpenOrdersTable = ({
  isCurrentWallet,
  enabled = true,
  walletAddress,
  selectedRowIds = [],
  setSelectedRowIds,
}: {
  isCurrentWallet: boolean;
  enabled?: boolean;
  walletAddress: string | undefined;
  selectedRowIds?: string[];
  setSelectedRowIds?: (ids: string[]) => void;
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
    // If rows are selected, cancel only those orders
    if (selectedRowIds.length > 0) {
      // Try to cancel from both perps and spot orders
      const perpsSuccess = await perpsHandleCancelAllOrders(selectedRowIds);
      const spotSuccess = await spotHandleCancelAllOrders(selectedRowIds);

      if (perpsSuccess || spotSuccess) {
        setSelectedRowIds?.([]);
      }
      return;
    }

    // If no row is selected, cancel all orders
    const isPerpsSuccess = await perpsHandleCancelAllOrders();
    if (isPerpsSuccess) {
      const isSpotSuccess = await spotHandleCancelAllOrders();
      if (isSpotSuccess) {
        toast.success(t('Orders cancelled'));
      }
    }
  }, [
    selectedRowIds,
    perpsHandleCancelAllOrders,
    spotHandleCancelAllOrders,
    setSelectedRowIds,
    t,
  ]);

  const openOrdersColumns = useOpenOrdersTableColumns(
    handleCancelAllOrders,
    selectedRowIds,
  );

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
