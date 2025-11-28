import { Button } from '@/components/ui/button';
import {
  IClosePositionParams,
  useClosePosition,
} from '@/services/OrderService/hooks/order/useClosePosition';
import {
  OrderType,
  TokenChain,
  TradeIntent,
  TradeSide,
} from '@/services/OrderService/types';
import { toast } from 'sonner';
import {
  BaseTokenParams,
  TradingTokenParams,
} from '@/services/OrderService/hooks/useToken/types';
import { isEqual } from 'lodash-es';
import { Loader2 } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { BasicNumberCell, BasicNumberHeader } from '../../cells/BasicNumber';
import ClosePositionButton from '../../cells/ClosePositionButton';
import { PnLCell, PnLHeader } from '../../cells/PnL';
import { TokenNameCell, TokenNameHeader } from '../../cells/TokenName';
import { useHyperliquidMarketData } from '@/hooks/use-hyperliquid-market-data';
import { calculatePnlPercentage } from '@/lib/utils';

export interface PositionItem {
  address?: string;
  symbol: string;
  chain: string;
  imageUrl: string;
  tokenMint: string | undefined;
  onClick: () => void;
  amountInNative: number;
  amountInUsd: number;
  boughtInNative: number;
  boughtInUsd: number;
  soldInNative: number;
  soldInUsd: number;
  remainingInNative: number;
  remainingInUsd: number;
  pnlInUsd: number;
  entryPriceInUSD: number;
  payTokenForClose: TradingTokenParams;
  receiveTokenForClose: BaseTokenParams;
  currentPriceInUSD: number;
  // for usdc spot
  isUsdcSpot?: boolean;
}

export function usePositionTableColumns(positionItems: PositionItem[]) {
  const t = useTranslations();
  const [closeLoading, setCloseLoading] = useState<string[]>([]);
  const closePosition = useClosePosition();
  const { hyperCoreMarketData } = useHyperliquidMarketData();

  const findSpotTokenDecimals = useCallback(
    (item: PositionItem) => {
      if (!item.address) return 6;
      return (
        hyperCoreMarketData.tokens.find(
          (token) => token.tokenId === item.address,
        )?.szDecimals ?? 6
      );
    },
    [hyperCoreMarketData],
  );

  const handleCloseAllPositions = useCallback(async () => {
    try {
      if (positionItems.length === 0) return;
      const allPositions = positionItems.filter((row) => !row.isUsdcSpot);
      setCloseLoading(allPositions.map((row) => row.symbol));
      await Promise.all(
        allPositions.map(async (row) => {
          let params: IClosePositionParams | undefined;
          switch (row.payTokenForClose.chain) {
            case TokenChain.HyperCore: {
              params = {
                pairName: row.payTokenForClose.pairName,
                chain: TokenChain.HyperCore,
                type: 'market',
                limitPriceInUSD: row.entryPriceInUSD.toString(),
                percent: '100',
              };
              break;
            }
            case TokenChain.Solana: {
              params = {
                tokenMint: row.payTokenForClose.tokenMint,
                chain: TokenChain.Solana,
                type: 'market',
                limitPriceInUSD: row.entryPriceInUSD.toString(),
                percent: '100',
              };
              break;
            }
          }
          if (!params) return;
          await closePosition(params);
        }),
      );
      toast.success(t('Position closed'));
    } catch (error) {
      console.error(error);
      toast.error(error instanceof Error ? error.message : 'An error occurred');
    } finally {
      setCloseLoading([]);
    }
  }, [closePosition, positionItems, t]);

  useEffect(() => {
    window.addEventListener('sell-all-spot-positions', handleCloseAllPositions);
    return () => {
      window.removeEventListener(
        'sell-all-spot-positions',
        handleCloseAllPositions,
      );
    };
  }, [handleCloseAllPositions]);

  const positionColumns = useMemo(() => {
    return [
      {
        header: <TokenNameHeader />,
        cell: (row: PositionItem) => {
          return (
            <TokenNameCell
              symbol={row.symbol}
              chain={row.chain}
              onClick={row.onClick}
              imageUrl={row.imageUrl}
              tokenMint={row.tokenMint}
            />
          );
        },
        getRawHeader: () => t('Coin'),
      },
      {
        header: <BasicNumberHeader title={t('Balance')} align="left" />,
        cell: (row: PositionItem) => (
          <BasicNumberCell
            amount={row.amountInNative}
            decimalsCount="all"
            align="left"
          />
        ),
        disabled: false,
      },
      {
        header: <BasicNumberHeader title={t('Value')} align="left" />,
        cell: (row: PositionItem) => (
          <BasicNumberCell
            amount={row.amountInUsd}
            decimalsCount="all"
            prefix="$"
            align="left"
          />
        ),
        disabled: false,
      },
      {
        header: <PnLHeader align="left" />,
        cell: (row: PositionItem) => {
          if (row.isUsdcSpot) return '-';
          return (
            <PnLCell
              data={{
                type: 'spot',
                symbol: row.symbol,
                entryPriceInUSD: Number(row.entryPriceInUSD),
                markPriceInUSD: Number(row.currentPriceInUSD),
                sizeDecimals: findSpotTokenDecimals(row),
                pnlInUSD: Number(row.pnlInUsd),
                pnlPercentage:
                  calculatePnlPercentage(
                    Number(row.pnlInUsd),
                    Number(row.amountInUsd),
                  ) * 100,
                tokenMint: row.tokenMint ?? '',
                imageUrl: row.imageUrl,
                chain: row.chain,
              }}
              align="left"
            />
          );
        },
        getRawHeader: () => t('PnL'),
        disabled: false,
      },
      {
        header: () => (
          <div className="flex items-center justify-start px-3">
            <Button
              variant="destructive"
              className="h-auto rounded-md px-1.5 py-0.5 text-xs"
              onClick={handleCloseAllPositions}
            >
              {t('Sell All')}
            </Button>
          </div>
        ),
        getRawHeader: () => '' as string,
        cell: (row: PositionItem) => {
          if (row.isUsdcSpot) return null;

          return (
            <div className="flex items-center justify-start gap-2 lg:px-3">
              {closeLoading.some((r) => isEqual(r, row.symbol)) ? (
                <Loader2 className="size-4 animate-spin text-red-500" />
              ) : (
                <>
                  <ClosePositionButton
                    orderType={OrderType.MARKET}
                    tradeAction={{
                      side: TradeSide.Short,
                      intent: TradeIntent.Close,
                    }}
                    payToken={row.payTokenForClose}
                    receiveToken={row.receiveTokenForClose}
                    entryPriceInUSD={String(row.entryPriceInUSD)}
                  />
                  <ClosePositionButton
                    orderType={OrderType.LIMIT}
                    tradeAction={{
                      side: TradeSide.Short,
                      intent: TradeIntent.Close,
                    }}
                    payToken={row.payTokenForClose}
                    receiveToken={row.receiveTokenForClose}
                    entryPriceInUSD={String(row.entryPriceInUSD)}
                  />
                </>
              )}
            </div>
          );
        },
      },
    ];
  }, [closeLoading, findSpotTokenDecimals, handleCloseAllPositions, t]);

  return positionColumns;
}
