import { useCallback, useEffect, useMemo, useState } from 'react';
import { isEqual } from 'lodash-es';
import { DateTimeCell, DateTimeHeader } from '../../cells/DateTime';
import { BasicTextCell, BasicTextHeader } from '../../cells/BasicText';
import { TokenNameCell, TokenNameHeader } from '../../cells/TokenName';
import { TokenChain, TradeSide } from '@/services/OrderService/types';
import numbro from 'numbro';
import { useCancelOrder } from '@/services/OrderService/hooks/order/useCancelOrder';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';
import { Loader2 } from 'lucide-react';
import { TPSLCell, TPSLHeader } from '../../cells/TPSL';
import { useTranslations } from 'next-intl';
import { TradingTablesColumn } from '../../context/types';
import { useIsMobile } from '@/hooks/use-mobile';
import { useOpenOrdersDataSource } from '../../datasource/perps/useOpenOrdersDataSource';

export interface OpenOrderItem {
  orderId: string;
  chain: TokenChain;
  filled: number;
  unixTimestamp: number;
  orderType: string;
  symbol: string;
  displayName: string;
  isLong: boolean;
  onClick: () => void;
  amountInNative: string | null;
  limitPriceInUSD: string | null;
  reduceOnly: boolean;
  triggerCondition: string;
  tpsl: {
    symbol: string;
    tpPriceInUSD: string | undefined;
    slPriceInUSD: string | undefined;
    amountInUSD: string | undefined;
    entryPriceInUSD: string | undefined;
    positionSide: TradeSide | undefined;
    isPositionTPSL: boolean;
  };
}

export interface OpenOrderItem {
  orderId: string;
  chain: TokenChain;
  filled: number;
  unixTimestamp: number;
  orderType: string;
  symbol: string;
  displayName: string;
  isLong: boolean;
  onClick: () => void;
  amountInNative: string | null;
  limitPriceInUSD: string | null;
  reduceOnly: boolean;
  triggerCondition: string;
  tpsl: {
    symbol: string;
    tpPriceInUSD: string | undefined;
    slPriceInUSD: string | undefined;
    amountInUSD: string | undefined;
    entryPriceInUSD: string | undefined;
    positionSide: TradeSide | undefined;
    isPositionTPSL: boolean;
  };
}

export interface OpenOrderItem {
  orderId: string;
  chain: TokenChain;
  filled: number;
  unixTimestamp: number;
  orderType: string;
  symbol: string;
  displayName: string;
  isLong: boolean;
  onClick: () => void;
  amountInNative: string | null;
  limitPriceInUSD: string | null;
  reduceOnly: boolean;
  triggerCondition: string;
  tpsl: {
    symbol: string;
    tpPriceInUSD: string | undefined;
    slPriceInUSD: string | undefined;
    amountInUSD: string | undefined;
    entryPriceInUSD: string | undefined;
    positionSide: TradeSide | undefined;
    isPositionTPSL: boolean;
  };
}

export function usePerpsOpenOrdersTable({
  walletAddress,
  tradable,
}: {
  walletAddress: string | undefined;
  tradable: boolean;
}) {
  const t = useTranslations();
  const [cancelLoading, setCancelLoading] = useState<string[]>([]);
  const cancelOrder = useCancelOrder();
  const openOrdersDataSource = useOpenOrdersDataSource({ walletAddress });

  const isMobile = useIsMobile();

  const handleCancelOrder = useCallback(
    (order: OpenOrderItem) => async (e: React.MouseEvent<Element>) => {
      e.stopPropagation();
      try {
        setCancelLoading((prev) => [...prev, order.orderId]);
        await cancelOrder(
          (() => {
            if (order.chain === TokenChain.LighterPerps) {
              return [
                {
                  tokenId: order.symbol,
                  orderId: order.orderId,
                  orderMethod: TokenChain.LighterPerps,
                },
              ] as const;
            } else {
              return [
                {
                  tokenId: order.symbol,
                  orderId: Number(order.orderId),
                  orderMethod: TokenChain.HyperPerps,
                },
              ] as const;
            }
          })(),
        );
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
    if (openOrdersDataSource.length === 0) return;
    try {
      setCancelLoading(openOrdersDataSource.map((o) => o.orderId));
      const params = openOrdersDataSource.map((order) => {
        if (order.chain === TokenChain.LighterPerps) {
          return {
            tokenId: order.symbol,
            orderId: order.orderId,
            orderMethod: TokenChain.LighterPerps,
          } as const;
        } else {
          return {
            tokenId: order.symbol,
            orderId: Number(order.orderId),
            orderMethod: TokenChain.HyperPerps,
          } as const;
        }
      });
      await cancelOrder(params);
      toast.success(t('Order cancelled'));
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'An error occurred');
      console.error(err);
    } finally {
      setCancelLoading([]);
    }
  }, [openOrdersDataSource, cancelOrder, t]);
  const openOrdersColumns = useMemo(() => {
    const columns: TradingTablesColumn[] = [
      {
        header: <DateTimeHeader />,
        cell: (row: OpenOrderItem) => {
          return <DateTimeCell unixTimestamp={row.unixTimestamp} />;
        },
        getRawHeader: () => t('Date'),
      },
      {
        header: <BasicTextHeader title={t('Type')} align="left" />,
        cell: (row: OpenOrderItem) => {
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
        cell: (row: OpenOrderItem) => {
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
      },
      {
        header: <BasicTextHeader title={t('Size')} align="left" />,
        cell: (row: OpenOrderItem) =>
          row.amountInNative === null ? (
            <BasicTextCell text="-" align="left" className="text-slate-500" />
          ) : (
            <BasicTextCell
              text={`${numbro(row.amountInNative).format({
                thousandSeparated: true,
              })}`}
              align="left"
            />
          ),
      },
      {
        header: <BasicTextHeader title={t('Price')} align="left" />,
        cell: (row: OpenOrderItem) => {
          return (
            <BasicTextCell
              text={
                row.limitPriceInUSD === null
                  ? 'Market'
                  : `$${numbro(row.limitPriceInUSD).format({
                      thousandSeparated: true,
                    })}`
              }
              className={
                row.limitPriceInUSD === null ? 'font-sans text-sm' : undefined
              }
              align="left"
            />
          );
        },
      },
      {
        header: <BasicTextHeader title={t('Reduce Only')} align="left" />,
        cell: (row: OpenOrderItem) => (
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
        cell: (row: OpenOrderItem) => (
          <BasicTextCell
            text={row.triggerCondition}
            className={`font-sans text-sm! ${row.triggerCondition === 'N/A' ? 'text-slate-500' : ''}`}
            align="left"
          />
        ),
      },
      {
        header: <TPSLHeader align="left" />,
        cell: (row: OpenOrderItem) => {
          // const editable = tradable && ['Limit'].includes(row.orderType);
          const editable = false;
          return (
            <TPSLCell
              symbol={row.tpsl.symbol}
              tpUsd={row.tpsl.tpPriceInUSD}
              slUsd={row.tpsl.slPriceInUSD}
              amountInUSD={row.tpsl.amountInUSD}
              entryPriceInUSD={row.tpsl.entryPriceInUSD}
              positionSide={row.tpsl.positionSide}
              isPositionTPSL={row.tpsl.isPositionTPSL}
              editable={editable}
              align="left"
            />
          );
        },
        getRawHeader: () => t('TP/SL'),
      },
    ];
    if (tradable) {
      columns.push({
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
            <div className="flex items-center justify-start sm:px-3">
              {cancelLoading.some((r) => isEqual(r, row.orderId)) ? (
                <Loader2 className="size-4 animate-spin text-red-500" />
              ) : isMobile ? (
                <Button
                  variant="secondary"
                  className="h-[30px] rounded-md bg-white/4 px-3 font-sans text-xs text-slate-50"
                  onClick={handleCancelOrder(row)}
                >
                  {t('Cancel')}
                </Button>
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
      });
    }
    return columns;
  }, [
    cancelLoading,
    handleCancelAllOrders,
    handleCancelOrder,
    isMobile,
    t,
    tradable,
  ]);

  useEffect(() => {
    window.addEventListener('cancel-all-perps-orders', handleCancelAllOrders);
    return () => {
      window.removeEventListener(
        'cancel-all-perps-orders',
        handleCancelAllOrders,
      );
    };
  }, [handleCancelAllOrders]);

  return {
    openOrdersColumns,
    openOrdersData: openOrdersDataSource,
    openOrdersLoading: false,
    openOrdersError: null,
    handleCancelAllOrders,
  };
}
