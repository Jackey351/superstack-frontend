import { Button } from '@/components/ui/button';
import { useIsMobile } from '@/hooks/use-mobile';
import { useCancelOrder } from '@/services/OrderService/hooks/order/useCancelOrder';
import { TokenChain } from '@/services/OrderService/types';
import { isEqual } from 'lodash-es';
import { Loader2 } from 'lucide-react';
import { useTranslations } from 'next-intl';
import numbro from 'numbro';
import { useCallback, useMemo, useState } from 'react';
import { toast } from 'sonner';
import { BasicTextCell } from '../../cells/BasicText';
import { DateTimeCell } from '../../cells/DateTime';
import { TokenNameWithLeverageCell } from '../../cells/TokenName';
import { TPSLCell } from '../../cells/TPSL';
import { useOpenOrdersDataSource } from '../../datasource/perps/useOpenOrdersDataSource';
import { TradeSideCell } from '../../cells/TradeSide';
import { FilledInPercentageCell } from '../../cells/FilledInPercentage';

export function usePerpsOpenOrdersTableData({
  walletAddress,
  tradable,
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  enabled = true,
}: {
  walletAddress: string | undefined;
  tradable: boolean;
  enabled: boolean;
}) {
  const t = useTranslations();
  const [cancelLoading, setCancelLoading] = useState<string[]>([]);
  const cancelOrder = useCancelOrder();
  const openOrdersDataSource = useOpenOrdersDataSource({ walletAddress });
  const isMobile = useIsMobile();

  const handleCancelOrder = useCallback(
    (orderId: string, chain: TokenChain, symbol: string) =>
      async (e: React.MouseEvent<Element>) => {
        e.stopPropagation();
        try {
          setCancelLoading((prev) => [...prev, orderId]);
          await cancelOrder(
            (() => {
              if (chain === TokenChain.LighterPerps) {
                return [
                  {
                    tokenId: symbol,
                    orderId: orderId,
                    orderMethod: TokenChain.LighterPerps,
                  },
                ] as const;
              } else {
                return [
                  {
                    tokenId: symbol,
                    orderId: Number(orderId),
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
          setCancelLoading((prev) => prev.filter((id) => id !== orderId));
        }
      },
    [cancelOrder, t],
  );

  const handleCancelAllOrders = useCallback(async () => {
    if (openOrdersDataSource.length === 0) return;

    let isSuccess = false;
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
      // toast.success(t('Order cancelled'));
      isSuccess = true;
    } catch (err) {
      isSuccess = false;
      toast.error(err instanceof Error ? err.message : 'An error occurred');
      console.error(err);
    } finally {
      setCancelLoading([]);
    }

    return isSuccess;
  }, [openOrdersDataSource, cancelOrder]);

  const data = useMemo(
    () =>
      openOrdersDataSource.map((row) => ({
        unixTimestamp: row.unixTimestamp,
        symbol: row.symbol,
        isBuy: row.isLong,
        useLongShort: true,
        time: <DateTimeCell unixTimestamp={row.unixTimestamp} />,
        type: (
          <BasicTextCell
            align="left"
            className="font-sans text-sm!"
            text={row.orderType}
          />
        ),
        coin: (
          <TokenNameWithLeverageCell
            symbol={row.symbol}
            displayName={row.displayName}
            isBuy={row.isLong}
            usePerpsIcon
            onClick={row.onClick}
            chain={row.chain}
          />
        ),
        direction: <TradeSideCell isBuy={row.isLong} useLongShort />,
        size:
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
        filled: (
          <FilledInPercentageCell
            filledInPercentage={row.filled * 100}
            align="left"
          />
        ),
        price: (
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
        ),
        reduceOnly: (
          <BasicTextCell
            text={row.reduceOnly ? 'Yes' : 'No'}
            className="font-sans text-sm!"
            align="left"
          />
        ),
        triggerCondition: (
          <BasicTextCell
            text={row.triggerCondition}
            className={`font-sans text-sm! ${row.triggerCondition === 'N/A' ? 'text-slate-500' : ''}`}
            align="left"
          />
        ),
        tpSl: (
          <TPSLCell
            symbol={row.tpsl.symbol}
            tpUsd={row.tpsl.tpPriceInUSD}
            slUsd={row.tpsl.slPriceInUSD}
            amountInUSD={row.tpsl.amountInUSD}
            entryPriceInUSD={row.tpsl.entryPriceInUSD}
            positionSide={row.tpsl.positionSide}
            isPositionTPSL={row.tpsl.isPositionTPSL}
            editable={false}
            align="left"
          />
        ),
        action: tradable ? (
          <div className="flex items-center justify-start sm:px-3">
            {cancelLoading.some((r) => isEqual(r, row.orderId)) ? (
              <Loader2 className="size-4 animate-spin text-red-500" />
            ) : isMobile ? (
              <Button
                variant="secondary"
                className="h-[30px] rounded-md bg-white/4 px-3 font-sans text-xs text-slate-50"
                onClick={handleCancelOrder(row.orderId, row.chain, row.symbol)}
              >
                {t('Cancel')}
              </Button>
            ) : (
              <Button
                variant="destructive"
                className="h-6 px-2 font-sans text-xs"
                onClick={handleCancelOrder(row.orderId, row.chain, row.symbol)}
              >
                {t('Cancel')}
              </Button>
            )}
          </div>
        ) : null,
      })),
    [
      openOrdersDataSource,
      cancelLoading,
      handleCancelOrder,
      tradable,
      isMobile,
      t,
    ],
  );

  return useMemo(
    () => ({
      data,
      loading: false,
      error: null,
      handleCancelAllOrders,
    }),
    [data, handleCancelAllOrders],
  );
}
