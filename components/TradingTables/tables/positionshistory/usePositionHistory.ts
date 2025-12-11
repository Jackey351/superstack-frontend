import { TokenChain } from '@/services/OrderService/types';
import { useRouter } from 'next/navigation';
import { useMemo } from 'react';
// import { usePerpsPositionDataSource } from '../../datasource/perps/usePositionDataSource';
import { usePerpsFillHistoryDataSource } from './usePerpsFillHistoryDataSource';

export interface PositionHistoryItem {
  id: string;
  symbol: string;
  displayName: string;
  chain: TokenChain;
  isLong: boolean;
  // Timestamps (in seconds)
  openedAt: number | null;
  closedAt: number | null; // null means still open
  // Position details
  sizeInNative: number;
  sizeInUsd: number;
  entryPriceInUsd: number;
  exitPriceInUsd: number | null; // null if still open
  markPriceInUsd: number | null; // null if not closed
  // PnL
  pnlInUsd: number;
  pnlPercentage: number | null;
  // Margin info
  liquidationPriceInUsd: string | null;
  // Navigation
  onClick: () => void;
}

interface PositionTracker {
  coin: string;
  displayName: string;
  chain: TokenChain;
  isLong: boolean;
  openedAt: number; // in seconds
  totalSize: number;
  totalCost: number; // weighted entry price calculation
  fills: Array<{
    time: number;
    size: number;
    price: number;
    dir: string;
    pnl: number;
  }>;
}

/**
 * This hook computes position history by analyzing fills data.
 *
 * Logic:
 * 1. Process fills in chronological order (oldest first)
 * 2. Track position state for each coin
 * 3. When a position closes (size goes to 0), record it as a closed position
 * 4. Current open positions from usePerpsPositionDataSource are also included
 */
export function usePositionHistoryDataSource({
  walletAddress,
  vaultChildAddresses,
  enabled,
}: {
  walletAddress: string | undefined;
  vaultChildAddresses?: string[];
  enabled: boolean;
}) {
  const router = useRouter();
  const {
    tradeHistoryData,
    isLoading: fillsLoading,
    error: fillsError,
  } = usePerpsFillHistoryDataSource({
    walletAddress,
    vaultChildAddresses,
    enabled,
  });

  // const currentPositions = usePerpsPositionDataSource({ walletAddress });

  return useMemo(() => {
    const positionHistory: PositionHistoryItem[] = [];

    // Sort fills by time ascending (oldest first) for proper tracking
    const sortedFills = [...tradeHistoryData].sort((a, b) => a.time - b.time);

    // Track active positions by coin
    const activePositions = new Map<string, PositionTracker>();

    for (const fill of sortedFills) {
      const key = `${TokenChain.HyperPerps}-${fill.coin}`;
      const startPosition = Number(fill.startPosition);
      const fillSize = Number(fill.sz);
      const fillPrice = Number(fill.px);
      const fillPnl = Number(fill.closedPnl);
      const fillTimeInSeconds = fill.time / 1000;

      // Opening position: startPosition is 0
      const isOpening = startPosition === 0;
      // Fully closed: startPosition equals sz (position fully exited)
      const isFullyClosed =
        (fill.side === 'A' && startPosition === fillSize) ||
        (fill.side === 'B' && startPosition === -1 * fillSize);
      // Determine if this is a long position based on startPosition or side
      // If opening, side B = long, side A = short
      // If closing, the position direction is opposite to the trade side
      const isLong = isOpening ? fill.side === 'B' : startPosition > 0;

      let tracker = activePositions.get(key);

      if (isOpening) {
        // Starting a new position
        tracker = {
          coin: fill.coin,
          displayName: fill.displayName,
          chain: TokenChain.HyperPerps,
          isLong,
          openedAt: fillTimeInSeconds,
          totalSize: fillSize,
          totalCost: fillSize * fillPrice,
          fills: [
            {
              time: fillTimeInSeconds,
              size: fillSize,
              price: fillPrice,
              dir: fill.dir,
              pnl: fillPnl,
            },
          ],
        };
        activePositions.set(key, tracker);
      } else if (tracker) {
        // Adding to position or closing
        tracker.fills.push({
          time: fillTimeInSeconds,
          size: fillSize,
          price: fillPrice,
          dir: fill.dir,
          pnl: fillPnl,
        });

        if (isFullyClosed) {
          // Position fully closed
          const totalPnl = tracker.fills.reduce((sum, f) => sum + f.pnl, 0);

          positionHistory.push({
            id: `${key}-${tracker.openedAt}`,
            symbol: tracker.coin,
            displayName: tracker.displayName,
            chain: tracker.chain,
            isLong: tracker.isLong,
            openedAt: tracker.openedAt,
            closedAt: fillTimeInSeconds,
            sizeInNative: tracker.totalSize,
            sizeInUsd: tracker.totalCost,
            entryPriceInUsd: tracker.totalCost / tracker.totalSize,
            exitPriceInUsd: fillPrice,
            markPriceInUsd: null,
            pnlInUsd: totalPnl,
            pnlPercentage: null,
            liquidationPriceInUsd: null,
            onClick: () => router.push(`/perps/${fill.coin}`),
          });

          activePositions.delete(key);
        } else {
          // Adding to position or partial close
          const isSameDirection =
            (tracker.isLong && fill.side === 'B') ||
            (!tracker.isLong && fill.side === 'A');

          if (isSameDirection) {
            // Adding to position
            tracker.totalSize += fillSize;
            tracker.totalCost += fillSize * fillPrice;
          } else {
            // Partial close
            const closedSize = Math.min(fillSize, tracker.totalSize);
            const ratio = closedSize / tracker.totalSize;
            tracker.totalSize -= closedSize;
            tracker.totalCost *= 1 - ratio;
          }
        }
      }
    }

    // Add unclosed positions from fills (for comparison with current positions)
    // for (const [key, tracker] of activePositions) {
    //   // Skip if totalSize is 0 or negative (shouldn't happen but just in case)
    //   if (tracker.totalSize <= 0) {
    //     continue;
    //   }

    //   const totalPnl = tracker.fills.reduce((sum, f) => sum + f.pnl, 0);
    //   const estimatedMargin = tracker.totalCost / 10;
    //   const entryPrice = tracker.totalCost / tracker.totalSize;
    //   const lastFillPrice = tracker.fills[tracker.fills.length - 1]?.price ?? 0;

    //   positionHistory.push({
    //     id: `${key}-fills`,
    //     symbol: tracker.coin,
    //     displayName: `${tracker.displayName} (fills)`,
    //     chain: tracker.chain,
    //     isLong: tracker.isLong,
    //     openedAt: tracker.openedAt,
    //     closedAt: null,
    //     sizeInNative: tracker.totalSize,
    //     sizeInUsd: tracker.totalCost,
    //     entryPriceInUsd: entryPrice,
    //     markPriceInUsd: lastFillPrice,
    //     exitPriceInUsd: null,
    //     pnlInUsd: totalPnl,
    //     pnlPercentage: (totalPnl / estimatedMargin) * 100,
    //     liquidationPriceInUsd: null,
    //     onClick: () => router.push(`/perps/${tracker.coin}`),
    //   });
    // }

    // Sort by opened time descending (most recent first), null openedAt comes first
    positionHistory.sort((a, b) => {
      if (a.openedAt === null && b.openedAt === null) return 0;
      if (a.openedAt === null) return -1;
      if (b.openedAt === null) return 1;
      return b.openedAt - a.openedAt;
    });

    // Add current open positions from the positions data source
    // These have more accurate leverage, margin, and liquidation price info
    // for (const position of currentPositions) {
    //   const key = `${position.chain}-${position.symbol}`;
    //   const tracker = activePositions.get(key);
    //   positionHistory.unshift({
    //     id: `${position.chain}-${position.symbol}-position`,
    //     symbol: position.symbol,
    //     displayName: position.displayName,
    //     chain: position.chain,
    //     isLong: position.isLong,
    //     openedAt: tracker?.openedAt ?? null,
    //     closedAt: null,
    //     sizeInNative: position.amountInNative,
    //     sizeInUsd: position.amountInUsd,
    //     entryPriceInUsd: position.entryPriceInUSD,
    //     exitPriceInUsd: null,
    //     markPriceInUsd: position.markPriceInUSD,
    //     pnlInUsd: position.pnlInUSD,
    //     pnlPercentage: position.pnlPercentage,
    //     liquidationPriceInUsd: position.liquidationPriceInUSD,
    //     onClick: position.onClick,
    //   });
    // }

    return {
      positionHistoryData: positionHistory,
      isLoading: fillsLoading,
      error: fillsError,
    };
  }, [tradeHistoryData, fillsLoading, fillsError, router]);
}
