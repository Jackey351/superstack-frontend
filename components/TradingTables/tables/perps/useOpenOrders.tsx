import { useCallback, useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { isEqual } from 'lodash-es';
import { DateTimeCell, DateTimeHeader } from '../../cells/DateTime';
import { BasicTextCell, BasicTextHeader } from '../../cells/BasicText';
import { TokenNameCell, TokenNameHeader } from '../../cells/TokenName';
import { getHyperliquidCoinInfo } from '@/services/OrderService/utils/getHyperliquidCoinInfo';
import { TokenChain, TradeSide } from '@/services/OrderService/types';
import { useHyperliquidMarketData } from '@/hooks/use-hyperliquid-market-data';
import numbro from 'numbro';
import { useCancelOrder } from '@/services/OrderService/hooks/order/useCancelOrder';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';
import { Loader2 } from 'lucide-react';
import { TPSLCell, TPSLHeader } from '../../cells/TPSL';
import BigNumber from 'bignumber.js';
import { useTranslations } from 'next-intl';
import { TradingTablesColumn } from '../../context/types';
import { useHyperliquidUserData } from '@/hooks/use-hyperliquid-user-data';
import { FrontendOpenOrdersResponse } from '@nktkas/hyperliquid';
import { useIsMobile } from '@/hooks/use-mobile';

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
  const router = useRouter();
  const [perpsOpenOrdersData, setPerpsOpenOrdersData] =
    useState<FrontendOpenOrdersResponse>([]);
  const [cancelLoading, setCancelLoading] = useState<number[]>([]);
  const cancelOrder = useCancelOrder();
  const { hyperCoreMarketData, perpsMarketData } = useHyperliquidMarketData();
  const { hyperliquidUserData } = useHyperliquidUserData(walletAddress);

  const isMobile = useIsMobile();

  const handleCancelOrder = useCallback(
    (order: FrontendOpenOrdersResponse[number]) =>
      async (e: React.MouseEvent<Element>) => {
        e.stopPropagation();
        try {
          setCancelLoading((prev) => [...prev, order.oid]);
          await cancelOrder(
            (() => {
              if (order.coin.startsWith('@')) {
                return [
                  {
                    universeName: order.coin,
                    orderId: order.oid,
                    orderMethod: TokenChain.HyperCore,
                  },
                ] as const;
              } else {
                return [
                  {
                    tokenId: order.coin,
                    orderId: order.oid,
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
          setCancelLoading((prev) => prev.filter((id) => id !== order.oid));
        }
      },
    [cancelOrder, t],
  );
  const handleCancelAllOrders = useCallback(async () => {
    if (perpsOpenOrdersData.length === 0) return;
    try {
      setCancelLoading(perpsOpenOrdersData.map((o) => o.oid));
      const params = perpsOpenOrdersData.map((order) => {
        if (order.coin.startsWith('@')) {
          return {
            universeName: order.coin,
            orderId: order.oid,
            orderMethod: TokenChain.HyperCore,
          } as const;
        } else {
          return {
            tokenId: order.coin,
            orderId: order.oid,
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
  }, [perpsOpenOrdersData, cancelOrder, t]);
  const handleOpenOrdersRowClick = useCallback(
    (row: FrontendOpenOrdersResponse[number]) => {
      const data = getHyperliquidCoinInfo({
        symbol: row.coin,
        chain: TokenChain.HyperPerps,
        perpsPositions: hyperliquidUserData?.perpsPositions ?? [],
        perpsMarketDataList: perpsMarketData,
        activeAssetData: undefined,
      });
      if (row.coin.startsWith('@')) {
        router.push(`/spot/${data?.address}`);
      } else {
        router.push(`/perps/${data?.symbol}`);
      }
    },
    [hyperliquidUserData, perpsMarketData, router],
  );
  const openOrdersColumns = useMemo(() => {
    const columns: TradingTablesColumn[] = [
      {
        header: <DateTimeHeader />,
        cell: (row: FrontendOpenOrdersResponse[number]) => {
          return <DateTimeCell unixTimestamp={row.timestamp / 1000} />;
        },
        getRawHeader: () => t('Date'),
      },
      {
        header: <BasicTextHeader title={t('Type')} align="left" />,
        cell: (row: FrontendOpenOrdersResponse[number]) => {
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
        cell: (row: FrontendOpenOrdersResponse[number]) => {
          const data = getHyperliquidCoinInfo({
            symbol: row.coin,
            chain: TokenChain.HyperPerps,
            perpsPositions: hyperliquidUserData?.perpsPositions ?? [],
            perpsMarketDataList: perpsMarketData,
            activeAssetData: undefined,
          });
          return (
            <TokenNameCell
              symbol={data?.symbol ?? ''}
              displayName={data?.displaySymbol ?? ''}
              isBuy={row.side === 'B'}
              onClick={() => handleOpenOrdersRowClick(row)}
              usePerpsIcon
            />
          );
        },
        getRawHeader: () => t('Coin'),
      },
      {
        header: <BasicTextHeader title={t('Size')} align="left" />,
        cell: (row: FrontendOpenOrdersResponse[number]) =>
          row.isPositionTpsl && BigNumber(row.sz).eq(0) ? (
            <BasicTextCell text="-" align="left" className="text-slate-500" />
          ) : (
            <BasicTextCell
              text={`${numbro(row.origSz).format({
                thousandSeparated: true,
              })}`}
              align="left"
            />
          ),
      },
      {
        header: <BasicTextHeader title={t('Price')} align="left" />,
        cell: (row: FrontendOpenOrdersResponse[number]) => {
          return (
            <BasicTextCell
              text={
                row.orderType.includes('Market')
                  ? 'Market'
                  : `$${numbro(row.limitPx).format({
                      thousandSeparated: true,
                    })}`
              }
              className={
                row.orderType.includes('Market')
                  ? 'font-sans text-sm'
                  : undefined
              }
              align="left"
            />
          );
        },
      },
      {
        header: <BasicTextHeader title={t('Reduce Only')} align="left" />,
        cell: (row: FrontendOpenOrdersResponse[number]) => (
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
        cell: (row: FrontendOpenOrdersResponse[number]) => (
          <BasicTextCell
            text={row.triggerCondition}
            className={`font-sans text-sm! ${row.triggerCondition === 'N/A' ? 'text-slate-500' : ''}`}
            align="left"
          />
        ),
      },
      {
        header: <TPSLHeader align="left" />,
        cell: (row: FrontendOpenOrdersResponse[number]) => {
          // const editable = tradable && ['Limit'].includes(row.orderType);
          const editable = false;
          return (
            <TPSLCell
              symbol={row.coin}
              tpUsd={
                (
                  row.children.find((i) =>
                    (
                      i as FrontendOpenOrdersResponse[number]
                    )?.orderType?.includes('Take Profit'),
                  ) as FrontendOpenOrdersResponse[number] | undefined
                )?.triggerPx
              }
              slUsd={
                (
                  row.children.find((i) =>
                    (
                      i as FrontendOpenOrdersResponse[number]
                    )?.orderType?.includes('Stop'),
                  ) as FrontendOpenOrdersResponse[number] | undefined
                )?.triggerPx
              }
              amountInUSD={String(Number(row.sz) * Number(row.limitPx))}
              entryPriceInUSD={row.limitPx}
              positionSide={row.side === 'B' ? TradeSide.Long : TradeSide.Short}
              isPositionTPSL={false}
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
        cell: (row: FrontendOpenOrdersResponse[number]) => {
          return (
            <div className="flex items-center justify-start sm:px-3">
              {cancelLoading.some((r) => isEqual(r, row.oid)) ? (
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
    handleOpenOrdersRowClick,
    hyperliquidUserData?.perpsPositions,
    isMobile,
    perpsMarketData,
    t,
    tradable,
  ]);

  useEffect(() => {
    setPerpsOpenOrdersData((prev) => {
      const perpsOpenOrders = hyperliquidUserData?.openOrders?.filter(
        (i: FrontendOpenOrdersResponse[number]) => {
          const tokenInfo = getHyperliquidCoinInfo({
            symbol: i.coin,
            chain: TokenChain.HyperPerps,
            perpsPositions: hyperliquidUserData?.perpsPositions ?? [],
            perpsMarketDataList: perpsMarketData,
            activeAssetData: undefined,
          });
          return !!tokenInfo;
        },
      );
      if (isEqual(prev, perpsOpenOrders)) {
        return prev;
      }
      return perpsOpenOrders ?? [];
    });
  }, [hyperCoreMarketData, hyperliquidUserData, perpsMarketData]);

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
    openOrdersData: perpsOpenOrdersData,
    openOrdersLoading: false,
    openOrdersError: null,
    handleCancelAllOrders,
  };
}
