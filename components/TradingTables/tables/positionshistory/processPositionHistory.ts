import { TokenChain } from '@/services/OrderService/types';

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
}

export interface FillData {
  coin: string;
  displayName: string;
  px: string;
  sz: string;
  side: 'A' | 'B'; // A = sell, B = buy
  time: number; // in milliseconds
  startPosition: string;
  dir: string;
  closedPnl: string;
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
 * Process fill history data and compute position history.
 *
 * Logic:
 * 1. Process fills in chronological order (oldest first)
 * 2. Track position state for each coin
 * 3. When a position closes (size goes to 0), record it as a closed position
 *
 * @param fills - Array of fill data
 * @returns Array of closed position history items, sorted by opened time descending
 */
export function processPositionHistory(
  fills: FillData[],
): PositionHistoryItem[] {
  const positionHistory: PositionHistoryItem[] = [];

  // Sort fills by time ascending (oldest first) for proper tracking
  const sortedFills = [...fills].sort((a, b) => a.time - b.time);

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
        console.log('isFullyClosed', tracker);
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
          // Reducing or flipping position
          const remainingSize = fillSize - tracker.totalSize;

          if (remainingSize > 0) {
            // Position flip: close current position and open reverse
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
            });

            // Start new position in opposite direction
            tracker.isLong = !tracker.isLong;
            tracker.openedAt = fillTimeInSeconds;
            tracker.totalSize = remainingSize;
            tracker.totalCost = remainingSize * fillPrice;
            tracker.fills = [
              {
                time: fillTimeInSeconds,
                size: remainingSize,
                price: fillPrice,
                dir: fill.dir,
                // New position starts with 0 PnL (the closedPnl from this fill
                // belongs to the closed position, not the new one)
                pnl: 0,
              },
            ];
          } else {
            // Partial close (no flip)
            const closedSize = fillSize;
            const ratio = closedSize / tracker.totalSize;
            tracker.totalSize -= closedSize;
            tracker.totalCost *= 1 - ratio;
          }
        }
      }
    }
  }

  // Sort by opened time descending (most recent first), null openedAt comes first
  positionHistory.sort((a, b) => {
    if (a.openedAt === null && b.openedAt === null) return 0;
    if (a.openedAt === null) return -1;
    if (b.openedAt === null) return 1;
    return b.openedAt - a.openedAt;
  });

  return positionHistory;
}
