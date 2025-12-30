import DisplayNumber from '@/components/DisplayNumber';
import PerpsIcon from '@/components/PerpsIcon';
import { DefaultSkeleton } from '@/components/Skeleton/DefaultSkeleton';
import { TokenSkeleton } from '@/components/Skeleton/TokenSkeleton';
import TokenAvatar from '@/components/TokenAvatar';
import ClosePositionButton from '@/components/TradingTables/cells/ClosePositionButton';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import {
  IClosePositionParams,
  useClosePosition,
} from '@/services/OrderService/hooks/order/useClosePosition';
import {
  BaseTokenParams,
  TradingTokenParams,
} from '@/services/OrderService/hooks/useToken/types';
import {
  TokenChain,
  TradeSide,
  TradeIntent,
  OrderType,
} from '@/services/OrderService/types';
import { isEqual } from 'lodash-es';
import { Loader2 } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useCallback, useMemo, useState } from 'react';
import { toast } from 'sonner';

export interface PositionItem {
  id: string;
  symbol: string;
  imageUrl: string;
  tokenMint: string | undefined;
  isLongPosition: boolean;
  leverage: number;
  orderMethod: TokenChain;
  pnlInUsd: number;
  liqPricePercent: number | undefined;
  entryPriceInUSD: string;
  payTokenForClose: TradingTokenParams;
  receiveTokenForClose: BaseTokenParams;
  closeParams: IClosePositionParams;
  onClick: () => void;
}

export function useColumns(positions: PositionItem[], isPerps: boolean) {
  const t = useTranslations();
  const [closeLoading, setCloseLoading] = useState<string[]>([]);
  const closePosition = useClosePosition();

  const handleCloseAllPositions = useCallback(async () => {
    try {
      if (positions.length === 0) return;
      setCloseLoading(positions.map((row) => row.id));
      await Promise.all(
        positions.map(async (row) => {
          return closePosition(row.closeParams);
        }),
      );
      toast.success(t('Position closed'));
    } catch (error) {
      console.error(error);
      toast.error(
        error instanceof Error ? error.message : t('An error occurred'),
      );
    } finally {
      setCloseLoading([]);
    }
  }, [closePosition, positions, t]);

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
        cell: (row: PositionItem) => {
          return (
            <div className="flex items-center gap-3 text-sm">
              {[TokenChain.HyperPerps, TokenChain.LighterPerps].includes(
                row.orderMethod,
              ) ? (
                <PerpsIcon
                  coin={row.symbol}
                  chain={row.orderMethod}
                  imageUrl={row.imageUrl}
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
                {[TokenChain.HyperPerps, TokenChain.LighterPerps].includes(
                  row.orderMethod,
                ) && (
                  <span
                    className={cn(
                      'text-xs text-slate-50',
                      row.isLongPosition ? 'text-green-500' : 'text-red-500',
                    )}
                  >
                    {row.isLongPosition ? 'Long ' : 'Short '}
                    {row.leverage}x
                  </span>
                )}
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
            <span>{isPerps ? t('pnL_or_liq_price') : t('PnL')}</span>
          </div>
        ),
        skeleton: <DefaultSkeleton />,
        cell: (row: PositionItem) => {
          return (
            <div className="flex flex-col items-end gap-1 font-mono text-[11px]">
              <DisplayNumber
                prefix="$"
                amount={row.pnlInUsd}
                className="text-right text-[13px]"
                colored
                showSign
              />
              {isPerps ? (
                row.liqPricePercent === undefined ? (
                  <span className="text-slate-400">-</span>
                ) : (
                  <span
                    className={cn(
                      Math.abs(row.liqPricePercent) >= 0
                        ? 'text-slate-500'
                        : 'text-red-500',
                    )}
                  >
                    {Math.abs(row.liqPricePercent).toFixed(2)}%
                  </span>
                )
              ) : null}
              {}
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
              onClick={handleCloseAllPositions}
            >
              {t('Close All')}
            </Button>
          </div>
        ),
        mobile: {
          position: 'topRight',
        },
        skeleton: <DefaultSkeleton />,
        cell: (row: PositionItem) => {
          return (
            <div className="flex items-center justify-end gap-2">
              {closeLoading.some((r) => isEqual(r, row.id)) ? (
                <Loader2 className="size-4 animate-spin text-red-500" />
              ) : (
                <>
                  <ClosePositionButton
                    orderType={OrderType.MARKET}
                    tradeAction={{
                      side: row.isLongPosition
                        ? TradeSide.Short
                        : TradeSide.Long,
                      intent: TradeIntent.Close,
                    }}
                    payToken={row.payTokenForClose}
                    receiveToken={row.receiveTokenForClose}
                    entryPriceInUSD={row.entryPriceInUSD}
                  />
                  <ClosePositionButton
                    orderType={OrderType.LIMIT}
                    tradeAction={{
                      side: row.isLongPosition
                        ? TradeSide.Short
                        : TradeSide.Long,
                      intent: TradeIntent.Close,
                    }}
                    payToken={row.payTokenForClose}
                    receiveToken={row.receiveTokenForClose}
                    entryPriceInUSD={row.entryPriceInUSD}
                  />
                </>
              )}
            </div>
          );
        },
      },
    ];
  }, [isPerps, t, handleCloseAllPositions, closeLoading]);

  return columns;
}
