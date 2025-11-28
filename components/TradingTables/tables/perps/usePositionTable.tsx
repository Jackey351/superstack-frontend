import { useCallback, useEffect, useMemo, useState } from 'react';
import { Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import { useRouter } from 'next/navigation';
import { isEqual } from 'lodash-es';
import numbro from 'numbro';
import { useClosePosition } from '@/services/OrderService/hooks/order/useClosePosition';
import {
  BaseToken,
  OrderType,
  TokenChain,
  TradeIntent,
  TradeSide,
} from '@/services/OrderService/types';
import { TokenNameCell, TokenNameHeader } from '../../cells/TokenName';
import {
  AmountOrUSDAmountCell,
  AmountOrUSDAmountHeader,
} from '../../cells/AmountOrUSDAmount';
import { BasicTextCell, BasicTextHeader } from '../../cells/BasicText';
import { BasicNumberCell, BasicNumberHeader } from '../../cells/BasicNumber';
import { PnLCell, PnLHeader } from '../../cells/PnL';
import { Button } from '@/components/ui/button';
import { TPSLCell, TPSLHeader } from '../../cells/TPSL';
import ClosePositionButton from '../../cells/ClosePositionButton';
import { useHyperliquidMarketData } from '@/hooks/use-hyperliquid-market-data';
import { useTranslations } from 'next-intl';
import { PerpsFundingCell, PerpsFundingHeader } from '../../cells/PerpsFunding';
import { getHyperliquidCoinInfo } from '@/services/OrderService/utils/getHyperliquidCoinInfo';
import {
  PerpsTradingTablesSource,
  TradingTablesColumn,
} from '../../context/types';
import { useHyperliquidUserData } from '@/hooks/use-hyperliquid-user-data';
import {
  FrontendOpenOrdersResponse,
  WsWebData2Event,
} from '@nktkas/hyperliquid';

export function usePerpsPositionTable({
  walletAddress,
  tradable,
  source,
}: {
  walletAddress: string | undefined;
  tradable: boolean;
  source: PerpsTradingTablesSource;
}) {
  const t = useTranslations();
  const router = useRouter();
  const [perpsPositionsData, setPerpsPositionsData] = useState<
    WsWebData2Event['clearinghouseState']['assetPositions']
  >([]);
  const [perpsOpenOrdersData, setPerpsOpenOrdersData] =
    useState<FrontendOpenOrdersResponse>([]);
  const { hyperliquidUserData } = useHyperliquidUserData(walletAddress);
  const { perpsMarketData } = useHyperliquidMarketData();
  const [closeLoading, setCloseLoading] = useState<string[]>([]);
  const closePosition = useClosePosition();

  const handlePositionTableRowClick = useCallback(
    (row: WsWebData2Event['clearinghouseState']['assetPositions'][number]) => {
      router.push(`/perps/${row.position.coin}`);
    },
    [router],
  );

  const handleCloseAllPositions = useCallback(async () => {
    try {
      if (perpsPositionsData.length === 0) return;
      setCloseLoading(perpsPositionsData.map((row) => row.position.coin));
      await Promise.all(
        perpsPositionsData.map(async (row) => {
          await closePosition({
            symbol: row.position.coin,
            chain: TokenChain.HyperPerps,
            type: 'market',
            limitPriceInUSD: row.position.entryPx,
            percent: '100',
          });
        }),
      );
      toast.success(t('Position closed'));
    } catch (error) {
      console.error(error);
      toast.error(error instanceof Error ? error.message : 'An error occurred');
    } finally {
      setCloseLoading([]);
    }
  }, [closePosition, perpsPositionsData, t]);

  const positionColumns = useMemo<TradingTablesColumn[]>(() => {
    const columns: TradingTablesColumn[] = [
      {
        header: <TokenNameHeader />,
        cell: (
          row: WsWebData2Event['clearinghouseState']['assetPositions'][number],
        ) => {
          return (
            <TokenNameCell
              symbol={row.position.coin}
              displayName={
                row.position.coin.startsWith('xyz:')
                  ? row.position.coin.slice(4)
                  : row.position.coin
              }
              leverage={row.position.leverage.value}
              usePerpsIcon
              isBuy={Number(row.position.szi) > 0}
              onClick={() => handlePositionTableRowClick(row)}
            />
          );
        },
        getRawHeader: () => t('Coin'),
      },
      {
        header: <AmountOrUSDAmountHeader align="left" />,
        cell: (
          row: WsWebData2Event['clearinghouseState']['assetPositions'][number],
        ) => (
          <AmountOrUSDAmountCell
            amountUsd={Number(row.position.positionValue)}
            amountNative={Math.abs(Number(row.position.szi))}
            symbol={row.position.coin}
            align="left"
          />
        ),
        getRawHeader: () => t('Size'),
      },
      {
        header: <BasicNumberHeader title={t('Entry Price')} align="left" />,
        cell: (
          row: WsWebData2Event['clearinghouseState']['assetPositions'][number],
        ) => (
          <BasicNumberCell
            amount={row.position.entryPx}
            decimalsCount="all"
            prefix="$"
            align="left"
          />
        ),
      },
      {
        header: <BasicNumberHeader title={t('Mark Price')} align="left" />,
        cell: (
          row: WsWebData2Event['clearinghouseState']['assetPositions'][number],
        ) => {
          const marketData = perpsMarketData.find(
            (market) => market.name === row.position.coin,
          );
          return (
            <BasicNumberCell
              align="left"
              amount={marketData?.markPx || '0'}
              decimalsCount="all"
              prefix="$"
            />
          );
        },
      },
      {
        header: <PnLHeader align="left" />,
        cell: (
          row: WsWebData2Event['clearinghouseState']['assetPositions'][number],
        ) => {
          const marketData = perpsMarketData.find(
            (market) => market.name === row.position.coin,
          );
          return (
            <PnLCell
              shareable={source !== PerpsTradingTablesSource.VaultDetail}
              data={{
                type: 'perp',
                symbol: row.position.coin,
                entrySide: Number(row.position.szi) > 0 ? 'long' : 'short',
                leverage: row.position.leverage.value,
                entryPriceInUSD: Number(row.position.entryPx),
                markPriceInUSD: Number(marketData?.markPx ?? 0),
                sizeDecimals: marketData?.szDecimals ?? 0,
                pnlInUSD: Number(row.position.unrealizedPnl),
                pnlPercentage:
                  (Number(row.position.unrealizedPnl) /
                    Number(row.position.marginUsed)) *
                  100,
              }}
              align="left"
            />
          );
        },
        getRawHeader: () => t('PnL'),
      },
      {
        header: <BasicNumberHeader title={t('Liq_Price')} align="left" />,
        cell: (
          row: WsWebData2Event['clearinghouseState']['assetPositions'][number],
        ) => {
          return !!row.position.liquidationPx ? (
            <BasicNumberCell
              amount={row.position.liquidationPx}
              prefix="$"
              align="left"
              noAbbreviationBelow={1000000000000000000}
            />
          ) : (
            <BasicTextCell text="-" align="left" className="text-slate-500" />
          );
        },
      },
      {
        header: <BasicTextHeader title={t('Margin')} align="left" />,
        cell: (
          row: WsWebData2Event['clearinghouseState']['assetPositions'][number],
        ) => {
          return (
            <div className="flex flex-wrap items-center justify-start gap-1 sm:flex-nowrap">
              <span className="font-mono break-all">
                $
                {numbro(row.position.marginUsed).format({
                  thousandSeparated: true,
                })}
              </span>
              <span className="font-sans text-[13px]">
                {' '}
                (
                {row.position.leverage.type.charAt(0).toUpperCase() +
                  row.position.leverage.type.slice(1)}
                )
              </span>
            </div>
          );
        },
      },
      {
        header: <PerpsFundingHeader align="left" />,
        cell: (
          row: WsWebData2Event['clearinghouseState']['assetPositions'][number],
        ) => (
          <PerpsFundingCell
            allTime={row.position.cumFunding.allTime}
            sinceChange={row.position.cumFunding.sinceChange}
            sinceOpen={row.position.cumFunding.sinceOpen}
            align="left"
          />
        ),
        getRawHeader: () => t('Funding'),
      },
      {
        header: <TPSLHeader align="left" />,
        cell: (
          row: WsWebData2Event['clearinghouseState']['assetPositions'][number],
        ) => {
          const tpTriggerPriceInUSD = perpsOpenOrdersData.find(
            (i) =>
              i.coin === row.position.coin &&
              i.orderType.includes('Take Profit'),
          )?.triggerPx;
          const slTriggerPriceInUSD = perpsOpenOrdersData.find(
            (i) => i.coin === row.position.coin && i.orderType.includes('Stop'),
          )?.triggerPx;
          return (
            <TPSLCell
              symbol={row.position.coin}
              tpUsd={tpTriggerPriceInUSD}
              slUsd={slTriggerPriceInUSD}
              editable={tradable}
              amountInUSD={row.position.positionValue}
              entryPriceInUSD={row.position.entryPx}
              isPositionTPSL
              positionSide={
                Number(row.position.szi) > 0 ? TradeSide.Long : TradeSide.Short
              }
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
              onClick={handleCloseAllPositions}
            >
              {t('Close All')}
            </Button>
          </div>
        ),
        cell: (
          row: WsWebData2Event['clearinghouseState']['assetPositions'][number],
        ) => {
          const isLongPosition = Number(row.position.szi) > 0;
          return (
            <div
              onClick={(e) => e.stopPropagation()}
              className="flex items-center justify-start gap-2 sm:px-3"
            >
              {closeLoading.some((r) => isEqual(r, row.position.coin)) ? (
                <Loader2 className="size-4 animate-spin text-red-500" />
              ) : (
                <>
                  <ClosePositionButton
                    orderType={OrderType.MARKET}
                    tradeAction={{
                      side: isLongPosition ? TradeSide.Short : TradeSide.Long,
                      intent: TradeIntent.Close,
                    }}
                    payToken={{
                      symbol: row.position.coin,
                      chain: TokenChain.HyperPerps,
                    }}
                    receiveToken={{ baseToken: BaseToken.HyperliquidUSDC }}
                    entryPriceInUSD={row.position.entryPx}
                  />
                  <ClosePositionButton
                    orderType={OrderType.LIMIT}
                    tradeAction={{
                      side: isLongPosition ? TradeSide.Short : TradeSide.Long,
                      intent: TradeIntent.Close,
                    }}
                    payToken={{
                      symbol: row.position.coin,
                      chain: TokenChain.HyperPerps,
                    }}
                    receiveToken={{ baseToken: BaseToken.HyperliquidUSDC }}
                    entryPriceInUSD={row.position.entryPx}
                  />
                </>
              )}
            </div>
          );
        },
      });
    }
    return columns;
  }, [
    closeLoading,
    handleCloseAllPositions,
    handlePositionTableRowClick,
    perpsMarketData,
    perpsOpenOrdersData,
    t,
    tradable,
    source,
  ]);

  useEffect(() => {
    setPerpsPositionsData((prev) => {
      if (
        isEqual(prev, hyperliquidUserData?.clearinghouseState?.assetPositions)
      ) {
        return prev;
      }
      return hyperliquidUserData?.clearinghouseState?.assetPositions ?? [];
    });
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
  }, [hyperliquidUserData, perpsMarketData]);

  useEffect(() => {
    window.addEventListener(
      'close-all-perps-positions',
      handleCloseAllPositions,
    );
    return () => {
      window.removeEventListener(
        'close-all-perps-positions',
        handleCloseAllPositions,
      );
    };
  }, [handleCloseAllPositions]);

  return {
    positionColumns,
    positionsData: perpsPositionsData,
    positionsLoading: false,
    positionsError: null,
    handleCloseAllPositions,
  };
}
