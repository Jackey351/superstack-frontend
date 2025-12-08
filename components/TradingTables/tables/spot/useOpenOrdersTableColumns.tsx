import { useCallback, useMemo, useState } from 'react';
import { useTranslations } from 'next-intl';
import { TokenNameCell, TokenNameHeader } from '../../cells/TokenName';
import { Button } from '@/components/ui/button';
import { isEqual } from 'lodash-es';
import { Loader2 } from 'lucide-react';
import { DateTimeCell, DateTimeHeader } from '../../cells/DateTime';
import { TradeSideCell, TradeSideHeader } from '../../cells/TradeSide';
import { PriceOrMarketCapCell } from '../../cells/PriceOrMarketCap';
import { PriceOrMarketCapHeader } from '../../cells/PriceOrMarketCap';
import {
  ICancelOrderParams,
  useCancelOrder,
} from '@/services/OrderService/hooks/order/useCancelOrder';
import { toast } from 'sonner';
import { IterableElement } from 'type-fest';
import { BasicNumberCell, BasicNumberHeader } from '../../cells/BasicNumber';

export interface OpenOrderItem {
  orderId: string | number;
  symbol: string;
  chain: string;
  imageUrl: string;
  tokenMint: string | undefined;
  timestamp: number;
  isBuy: boolean;
  onClick: () => void;
  amountInNative: number;
  filled: number;
  priceInUsd: number;
  marketCapInUsd: number | undefined;
  cancelOrderParams: IterableElement<ICancelOrderParams>;
  orderType:
    | 'Market'
    | 'Limit'
    | 'Stop Market'
    | 'Stop Limit'
    | 'Take Profit Market'
    | 'Take Profit Limit';
}

export function useOpenOrdersTableColumns(orders: OpenOrderItem[]) {
  const t = useTranslations();
  const cancelOrder = useCancelOrder();
  const [cancelLoading, setCancelLoading] = useState<Array<string | number>>(
    [],
  );

  const handleCancelOrder = useCallback(
    (order: OpenOrderItem) => async (e: React.MouseEvent<Element>) => {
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
  const handleCancelAllOrders = useCallback(async () => {
    if (orders.length === 0) return;
    try {
      setCancelLoading(orders.map((o) => o.orderId));
      await cancelOrder(orders.map((o) => o.cancelOrderParams));
      toast.success(t('Order cancelled'));
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'An error occurred');
      console.error(err);
    } finally {
      setCancelLoading([]);
    }
  }, [orders, cancelOrder, t]);

  const positionColumns = useMemo(() => {
    return [
      {
        header: <DateTimeHeader title={t('Time')} />,
        cell: (row: OpenOrderItem) => (
          <DateTimeCell unixTimestamp={row.timestamp} />
        ),
        getRawHeader: () => t('Time'),
      },
      {
        header: <TradeSideHeader />,
        cell: (row: OpenOrderItem) => <TradeSideCell isBuy={row.isBuy} />,
        getRawHeader: () => t('Side'),
      },
      {
        header: <TokenNameHeader />,
        cell: (row: OpenOrderItem) => {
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
        getRawHeader: () => t('Coin'),
      },
      {
        header: <BasicNumberHeader title={t('Size')} align="left" />,
        cell: (row: OpenOrderItem) => {
          return (
            <BasicNumberCell
              amount={row.amountInNative}
              suffix={` ${row.symbol}`}
              align="left"
              decimalsCount="all"
            />
          );
        },
      },
      {
        header: <PriceOrMarketCapHeader align="left" />,
        cell: (row: OpenOrderItem) => (
          <PriceOrMarketCapCell
            priceUsd={row.priceInUsd}
            marketCapUsd={row.marketCapInUsd}
            isBuy={row.isBuy}
            align="left"
          />
        ),
        getRawHeader: () => t('Price'),
      },
      {
        header: () => (
          <div className="flex items-center justify-start px-3">
            <Button
              variant="destructive"
              className="h-auto rounded-md px-1.5 py-0.5 text-xs"
              onClick={handleCancelAllOrders}
            >
              {t('Cancel All')}
            </Button>
          </div>
        ),
        cell: (row: OpenOrderItem) => {
          return (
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
          );
        },
      },
    ];
  }, [cancelLoading, handleCancelAllOrders, handleCancelOrder, t]);

  return positionColumns;
}
