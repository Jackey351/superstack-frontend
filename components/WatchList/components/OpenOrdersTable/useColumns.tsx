import DisplayNumber from '@/components/DisplayNumber';
import PerpsIcon from '@/components/PerpsIcon';
import { DefaultSkeleton } from '@/components/Skeleton/DefaultSkeleton';
import { TokenSkeleton } from '@/components/Skeleton/TokenSkeleton';
import TokenAvatar from '@/components/TokenAvatar';
import { BasicTextCell } from '@/components/TradingTables/cells/BasicText';
import { TradeSideCell } from '@/components/TradingTables/cells/TradeSide';
import { Button } from '@/components/ui/button';
import {
  ICancelOrderParams,
  useCancelOrder,
} from '@/services/OrderService/hooks/order/useCancelOrder';
import { TokenChain } from '@/services/OrderService/types';
import { isEqual } from 'lodash-es';
import { Loader2 } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useCallback, useMemo, useState } from 'react';
import { toast } from 'sonner';
import { IterableElement } from 'type-fest';

export interface OpenOrderItem {
  id: string;
  orderMethod: TokenChain;
  orderType: string;
  size: string | undefined;
  filledPercentage: number;
  symbol: string;
  imageUrl: string;
  tokenMint: string | undefined;
  isBuy: boolean;
  onClick: () => void;
  cancelOrderParams: IterableElement<ICancelOrderParams>;
}

export function useColumns(orders: OpenOrderItem[], isPerps: boolean) {
  const t = useTranslations();
  const [cancelLoading, setCancelLoading] = useState<string[]>([]);
  const cancelOrder = useCancelOrder();

  const handleCancelOrder = useCallback(
    (order: OpenOrderItem) => async (e: React.MouseEvent<Element>) => {
      e.stopPropagation();
      try {
        setCancelLoading((prev) => [...prev, order.id]);
        await cancelOrder([order.cancelOrderParams]);
        toast.success(t('Order cancelled'));
      } catch (err) {
        toast.error(err instanceof Error ? err.message : 'An error occurred');
        console.error(err);
      } finally {
        setCancelLoading((prev) => prev.filter((id) => id !== order.id));
      }
    },
    [cancelOrder, t],
  );
  const handleCancelAllOrders = useCallback(async () => {
    if (orders.length === 0) return;
    try {
      setCancelLoading(orders.map((o) => o.id));
      const params = orders.map((order) => order.cancelOrderParams);
      await cancelOrder(params);
      toast.success(t('Order cancelled'));
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'An error occurred');
      console.error(err);
    } finally {
      setCancelLoading([]);
    }
  }, [orders, cancelOrder, t]);

  const columns = useMemo(() => {
    return [
      {
        header: () => (
          <div className="flex items-center gap-1">
            <span className="whitespace-nowrap">
              {isPerps ? t('Perps') : t('Crypto')}
            </span>
          </div>
        ),
        skeleton: <TokenSkeleton />,
        cell: (row: OpenOrderItem) => {
          return (
            <div className="flex items-center gap-3 text-sm">
              {[TokenChain.HyperPerps, TokenChain.LighterPerps].includes(
                row.orderMethod,
              ) ? (
                <PerpsIcon
                  coin={row.symbol}
                  chain={row.orderMethod}
                  className="size-8 rounded-full"
                />
              ) : (
                <TokenAvatar
                  tokenMint={row.tokenMint ?? ''}
                  src={row.imageUrl}
                  alt={row.symbol}
                  className="size-8 rounded-full bg-gray-600"
                />
              )}
              <div className="flex flex-col gap-0.5 pl-1">
                <span className="text-[15px] text-slate-50">{row.symbol}</span>
                <div className="flex items-center gap-2">
                  <div className="text-xs text-slate-500">{row.orderType}</div>
                  <TradeSideCell
                    useLongShort={[
                      TokenChain.HyperPerps,
                      TokenChain.LighterPerps,
                    ].includes(row.orderMethod)}
                    isBuy={row.isBuy}
                    className="text-xs"
                    isTPSL={[
                      'Stop Market',
                      'Stop Limit',
                      'Take Profit Market',
                      'Take Profit Limit',
                    ].includes(row.orderType)}
                  />
                </div>
              </div>
            </div>
          );
        },
        mobile: {
          position: 'topLeft',
        },
      },
      {
        header: () => (
          <div className="flex items-center justify-end gap-1">
            <span>{t('Size/%Filled')}</span>
          </div>
        ),
        skeleton: <DefaultSkeleton />,
        cell: (row: OpenOrderItem) => {
          if (row.size === undefined) {
            return <BasicTextCell text="-" />;
          }
          return (
            <div className="flex flex-col items-end gap-1 font-mono text-[11px]">
              <DisplayNumber
                prefix="$"
                amount={row.size}
                className="text-right text-[13px]"
              />
              <span className="text-slate-500">
                {row.filledPercentage.toFixed(2)}%
              </span>
            </div>
          );
        },
        mobile: {
          position: 'topRight',
        },
      },
      {
        header: () => (
          <div className="flex items-center justify-end">
            <Button
              variant="destructive"
              className="h-auto rounded-md px-1.5 py-0.5 text-xs"
              onClick={handleCancelAllOrders}
            >
              {t('Cancel All')}
            </Button>
          </div>
        ),
        mobile: {
          position: 'topRight',
        },
        skeleton: <DefaultSkeleton />,
        cell: (row: OpenOrderItem) => {
          return (
            <div className="flex items-center justify-end">
              {cancelLoading.some((r) => isEqual(r, row.id)) ? (
                <Loader2 className="size-4 animate-spin text-red-500" />
              ) : (
                <Button
                  variant="redText"
                  className="text-sm"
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
  }, [isPerps, t, handleCancelAllOrders, cancelLoading, handleCancelOrder]);

  return columns;
}
