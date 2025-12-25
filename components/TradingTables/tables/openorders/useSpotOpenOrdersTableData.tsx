import { useCallback, useMemo, useState } from 'react';
import { BasicNumberCell } from '../../cells/BasicNumber';
import { BasicTextCell } from '../../cells/BasicText';
import { DateTimeCell } from '../../cells/DateTime';
import { TokenNameCell } from '../../cells/TokenName';
import { useOpenOrdersDataSource } from '../../datasource/spot/useOpenOrdersDataSource';
import { Button } from '@/components/ui/button';
import { isEqual } from 'lodash-es';
import { Loader2 } from 'lucide-react';
import { useCancelOrder } from '@/services/OrderService/hooks/order/useCancelOrder';
import { toast } from 'sonner';
import { useTranslations } from 'next-intl';
import { TradeSideCell } from '../../cells/TradeSide';
import { FilledInPercentageCell } from '../../cells/FilledInPercentage';

export function useSpotOpenOrdersTableData({
  isCurrentWallet,
  enabled,
  tradable,
}: {
  isCurrentWallet: boolean;
  enabled: boolean;
  tradable: boolean;
}) {
  const t = useTranslations();
  const cancelOrder = useCancelOrder();
  const [cancelLoading, setCancelLoading] = useState<Array<string | number>>(
    [],
  );
  const { openOrdersData, openOrdersLoading, openOrdersError } =
    useOpenOrdersDataSource({ enabled });

  const handleCancelOrder = useCallback(
    (order: (typeof openOrdersData)[0]) =>
      async (e: React.MouseEvent<Element>) => {
        e.stopPropagation();
        try {
          setCancelLoading((prev) => [...prev, order.orderId]);
          await cancelOrder([order.cancelOrderParams]);
          toast.success(t('Order cancelled'));
        } catch (err) {
          toast.error(err instanceof Error ? err.message : 'An error occurred');
          console.error(err);
        } finally {
          setCancelLoading((prev) => prev.filter((id) => id !== order.orderId));
        }
      },
    [cancelOrder, t],
  );

  const handleCancelAllOrders = useCallback(
    async (orderIds?: string[]) => {
      // Determine which orders to cancel
      const ordersToCancels = orderIds
        ? openOrdersData.filter((o) => orderIds.includes(String(o.orderId)))
        : openOrdersData;

      if (ordersToCancels.length === 0) return false;

      try {
        setCancelLoading(ordersToCancels.map((o) => o.orderId));
        await cancelOrder(ordersToCancels.map((o) => o.cancelOrderParams));
        if (orderIds && orderIds.length > 0) {
          if (orderIds.length === 1) {
            toast.success(t('Order cancelled'));
          } else {
            toast.success(`${orderIds.length} ${t('Orders cancelled')}`);
          }
        }
        return true;
      } catch (err) {
        toast.error(err instanceof Error ? err.message : 'An error occurred');
        console.error(err);
        return false;
      } finally {
        setCancelLoading([]);
      }
    },
    [openOrdersData, cancelOrder, t],
  );

  const data = useMemo(
    () =>
      openOrdersData.map((row) => ({
        id: String(row.orderId),
        unixTimestamp: row.timestamp,
        symbol: row.symbol,
        isBuy: row.isBuy,
        useLongShort: false,
        time: <DateTimeCell unixTimestamp={row.timestamp} />,
        type: (
          <BasicTextCell
            align="left"
            className="font-sans text-sm!"
            text={row.orderType}
          />
        ),
        coin: (
          <TokenNameCell
            imageUrl={row.imageUrl}
            symbol={row.symbol}
            chain={row.chain}
            onClick={row.onClick}
            tokenMint={row.tokenMint}
          />
        ),
        direction: <TradeSideCell isBuy={row.isBuy} />,
        size: (
          <BasicNumberCell
            amount={row.amountInNative}
            suffix={` ${row.symbol}`}
            align="left"
            decimalsCount="all"
          />
        ),
        filled: (
          <FilledInPercentageCell
            filledInPercentage={row.filled * 100}
            align="left"
          />
        ),
        price: (
          <BasicNumberCell
            align="left"
            amount={row.priceInUsd}
            prefix="$"
            noAbbreviationBelow={1000000000000000000}
          />
        ),
        reduceOnly: (
          <BasicTextCell text="-" align="left" className="text-slate-500" />
        ),
        triggerCondition: (
          <BasicTextCell text="-" align="left" className="text-slate-500" />
        ),
        tpSl: (
          <BasicTextCell text="-" align="left" className="text-slate-500" />
        ),
        action: tradable ? (
          <div className="flex items-center justify-start px-3">
            {cancelLoading.some((r) => isEqual(r, row.orderId)) ? (
              <Loader2 className="size-4 animate-spin text-red-500" />
            ) : (
              <Button
                variant="destructive"
                className="h-6 px-2 font-sans text-xs"
                onClick={handleCancelOrder(row)}
              >
                {t('Cancel')}
              </Button>
            )}
          </div>
        ) : null,
      })),
    [openOrdersData, cancelLoading, handleCancelOrder, tradable, t],
  );

  return useMemo(
    () => ({
      data: isCurrentWallet ? data : [],
      handleCancelAllOrders,
      loading: isCurrentWallet ? openOrdersLoading : false,
      error: isCurrentWallet ? openOrdersError : null,
    }),
    [
      isCurrentWallet,
      data,
      openOrdersLoading,
      openOrdersError,
      handleCancelAllOrders,
    ],
  );
}
