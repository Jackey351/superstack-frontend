import { useCallback, useEffect, useMemo, useState } from 'react';
import { Loader2 } from 'lucide-react';
import { toast } from 'sonner';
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
import ReversePositionButton from '../../cells/ReversePositionButton';
import { useTranslations } from 'next-intl';
import { PerpsFundingCell, PerpsFundingHeader } from '../../cells/PerpsFunding';
import {
  PerpsTradingTablesSource,
  TradingTablesColumn,
} from '../../context/types';
import { usePerpsPositionDataSource } from '../../datasource/perps/usePositionDataSource';
import { IS_PROD_ENV } from '@/constants';

export interface PositionItem {
  id: string;
  symbol: string;
  displayName: string;
  leverage: number;
  isLong: boolean;
  chain: TokenChain;
  onClick: () => void;
  amountInNative: number;
  amountInUsd: number;
  entryPriceInUSD: number;
  markPriceInUSD: number;
  sizeDecimals: number;
  pnlInUSD: number;
  pnlPercentage: number;
  liquidationPriceInUSD: string | null;
  marginUsedInUSD: string;
  marginType: string;
  funding: {
    allTime: number | undefined;
    sinceChange: number;
    sinceOpen: number | undefined;
  };
  tpTriggerPriceInUSD: string | undefined;
  slTriggerPriceInUSD: string | undefined;
}

export function usePerpsPositionTable({
  walletAddress,
  tradable,
  source,
  selectedRowIds = [],
}: {
  walletAddress: string | undefined;
  tradable: boolean;
  source: PerpsTradingTablesSource;
  selectedRowIds?: string[];
}) {
  const t = useTranslations();
  const perpsPositionsData = usePerpsPositionDataSource({ walletAddress });
  const [closeLoading, setCloseLoading] = useState<string[]>([]);
  const closePosition = useClosePosition();

  const handleCloseAllPositions = useCallback(async () => {
    // Determine which positions to close
    const positionsToClose =
      selectedRowIds.length > 0
        ? perpsPositionsData.filter((row) => selectedRowIds.includes(row.id))
        : perpsPositionsData;

    if (positionsToClose.length === 0) return;

    try {
      setCloseLoading(positionsToClose.map((row) => row.symbol));
      await Promise.all(
        positionsToClose.map(async (row) => {
          await closePosition({
            symbol: row.symbol,
            chain: TokenChain.HyperPerps,
            type: 'market',
            limitPriceInUSD: String(row.entryPriceInUSD),
            percent: '100',
          });
        }),
      );
      if (selectedRowIds.length > 0) {
        if (selectedRowIds.length === 1) {
          toast.success(t('Position closed'));
        } else {
          toast.success(`${selectedRowIds.length} ${t('Positions closed')}`);
        }
      } else {
        toast.success(t('Position closed'));
      }
    } catch (error) {
      console.error(error);
      toast.error(error instanceof Error ? error.message : 'An error occurred');
    } finally {
      setCloseLoading([]);
    }
  }, [closePosition, perpsPositionsData, selectedRowIds, t]);

  const positionColumns = useMemo<TradingTablesColumn[]>(() => {
    const columns: TradingTablesColumn[] = [
      {
        header: <TokenNameHeader />,
        cell: (row: PositionItem) => {
          return (
            <TokenNameCell
              symbol={row.symbol}
              displayName={row.displayName}
              leverage={row.leverage}
              usePerpsIcon
              isBuy={row.isLong}
              onClick={row.onClick}
              chain={!IS_PROD_ENV ? row.chain : undefined}
            />
          );
        },
        getRawHeader: () => t('Coin'),
      },
      {
        header: <AmountOrUSDAmountHeader align="left" />,
        cell: (row: PositionItem) => (
          <AmountOrUSDAmountCell
            amountUsd={row.amountInUsd}
            amountNative={row.amountInNative}
            align="left"
          />
        ),
        getRawHeader: () => t('Size'),
      },
      {
        header: <BasicNumberHeader title={t('Entry Price')} align="left" />,
        cell: (row: PositionItem) => (
          <BasicNumberCell
            amount={row.entryPriceInUSD}
            decimalsCount="all"
            prefix="$"
            align="left"
          />
        ),
      },
      {
        header: <BasicNumberHeader title={t('Mark Price')} align="left" />,
        cell: (row: PositionItem) => {
          return (
            <BasicNumberCell
              align="left"
              amount={row.markPriceInUSD}
              decimalsCount="all"
              prefix="$"
            />
          );
        },
      },
      {
        header: <PnLHeader align="left" />,
        cell: (row: PositionItem) => {
          return (
            <PnLCell
              shareable={source !== PerpsTradingTablesSource.VaultDetail}
              data={{
                type: 'perp',
                symbol: row.symbol,
                entrySide: row.isLong ? 'long' : 'short',
                leverage: row.leverage,
                entryPriceInUSD: row.entryPriceInUSD,
                markPriceInUSD: row.markPriceInUSD,
                sizeDecimals: row.sizeDecimals,
                pnlInUSD: row.pnlInUSD,
                pnlPercentage: row.pnlPercentage,
              }}
              align="left"
            />
          );
        },
        getRawHeader: () => t('PnL'),
      },
      {
        header: <BasicNumberHeader title={t('Liq_Price')} align="left" />,
        cell: (row: PositionItem) => {
          return !!row.liquidationPriceInUSD ? (
            <BasicNumberCell
              amount={row.liquidationPriceInUSD}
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
        cell: (row: PositionItem) => {
          return (
            <div className="flex flex-wrap items-center justify-start gap-1 sm:flex-nowrap">
              <span className="font-mono break-all">
                $
                {numbro(row.marginUsedInUSD).format({
                  thousandSeparated: true,
                })}
              </span>
              <span className="font-sans text-[13px]"> ({row.marginType})</span>
            </div>
          );
        },
      },
      {
        header: <PerpsFundingHeader align="left" />,
        cell: (row: PositionItem) => (
          <PerpsFundingCell
            allTime={row.funding.allTime}
            sinceChange={row.funding.sinceChange}
            sinceOpen={row.funding.sinceOpen}
            align="left"
          />
        ),
        getRawHeader: () => t('Funding'),
      },
      {
        header: <TPSLHeader align="left" />,
        cell: (row: PositionItem) => {
          return (
            <TPSLCell
              symbol={row.symbol}
              tpUsd={row.tpTriggerPriceInUSD}
              slUsd={row.slTriggerPriceInUSD}
              editable={tradable}
              amountInUSD={String(row.amountInUsd)}
              entryPriceInUSD={String(row.entryPriceInUSD)}
              isPositionTPSL
              positionSide={row.isLong ? TradeSide.Long : TradeSide.Short}
              align="left"
            />
          );
        },
        getRawHeader: () => t('TP/SL'),
      },
    ];
    if (tradable) {
      columns.push({
        header: () => {
          const buttonText =
            selectedRowIds.length > 0
              ? selectedRowIds.length === 1
                ? t('Close Selected')
                : `${t('Close Selected')} (${selectedRowIds.length})`
              : t('Close All');

          return (
            <div className="flex items-center justify-start px-3">
              <Button
                variant="destructive"
                className="h-auto rounded-md px-1.5 py-0.5 text-xs"
                onClick={handleCloseAllPositions}
              >
                {buttonText}
              </Button>
            </div>
          );
        },
        cell: (row: PositionItem) => {
          return (
            <div
              onClick={(e) => e.stopPropagation()}
              className="flex items-center justify-start gap-2 sm:px-3"
            >
              {closeLoading.some((r) => isEqual(r, row.symbol)) ? (
                <Loader2 className="size-4 animate-spin text-red-500" />
              ) : (
                <>
                  <ClosePositionButton
                    orderType={OrderType.MARKET}
                    tradeAction={{
                      side: row.isLong ? TradeSide.Short : TradeSide.Long,
                      intent: TradeIntent.Close,
                    }}
                    payToken={{
                      symbol: row.symbol,
                      chain: TokenChain.HyperPerps,
                    }}
                    receiveToken={{ baseToken: BaseToken.HyperPerpsUSDC }}
                    entryPriceInUSD={String(row.entryPriceInUSD)}
                  />
                  <ClosePositionButton
                    orderType={OrderType.LIMIT}
                    tradeAction={{
                      side: row.isLong ? TradeSide.Short : TradeSide.Long,
                      intent: TradeIntent.Close,
                    }}
                    payToken={{
                      symbol: row.symbol,
                      chain: TokenChain.HyperPerps,
                    }}
                    receiveToken={{ baseToken: BaseToken.HyperPerpsUSDC }}
                    entryPriceInUSD={String(row.entryPriceInUSD)}
                  />
                  <ReversePositionButton
                    orderType={OrderType.MARKET}
                    tradeAction={{
                      side: row.isLong ? TradeSide.Short : TradeSide.Long,
                      intent: TradeIntent.Open,
                    }}
                    payToken={{ baseToken: BaseToken.HyperPerpsUSDC }}
                    receiveToken={{
                      symbol: row.symbol,
                      chain: TokenChain.HyperPerps,
                    }}
                    currentPositionSize={String(row.amountInNative)}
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
    selectedRowIds,
    t,
    tradable,
    source,
  ]);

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
