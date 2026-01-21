// TypeScript type definitions
type HistoryEntry = [number, string]; // [timestamp, value]

interface PortfolioData {
  pnlHistory: HistoryEntry[];
  accountValueHistory: HistoryEntry[];
}

/**
 * Calculate maximum drawdown of portfolio
 * @param portfolioData Portfolio data containing PnL history and account value history
 * @param timeFilter Optional time filter, only calculate data after specified time
 * @returns Maximum drawdown ratio (value between 0-1)
 */
export function calculateMaxDrawdown(
  portfolioData: PortfolioData,
  timeFilter?: number,
): number {
  let maxPnl: number = 0; // Historical highest PnL value
  let maxAccountValue: number = 0; // Corresponding account value
  let maxDrawdown: number = 0; // Maximum drawdown ratio

  // Iterate through PnL history records
  portfolioData.pnlHistory.forEach((pnlEntry: HistoryEntry, index: number) => {
    const [timestamp, currentPnl]: [number, string] = pnlEntry;

    // Check time filter condition
    const isWithinTimeFilter: boolean = !(timeFilter && timeFilter > timestamp);

    if (isWithinTimeFilter) {
      // Calculate current drawdown ratio
      const currentDrawdownRatio: number =
        maxAccountValue === 0
          ? 0
          : (maxPnl - Number(currentPnl)) / maxAccountValue;

      // Update maximum drawdown
      maxDrawdown = Math.max(maxDrawdown, currentDrawdownRatio);

      // If current PnL reaches new high, update record
      if (Number(currentPnl) >= maxPnl) {
        maxPnl = Number(currentPnl);

        // Get corresponding account value
        const correspondingAccountValue: HistoryEntry | undefined =
          portfolioData.accountValueHistory[index];

        if (correspondingAccountValue === undefined) {
          console.error('Missing corresponding account value for pnl history');
        } else {
          maxAccountValue = Number(correspondingAccountValue[1]);
        }
      }
    }
  });

  // Return maximum drawdown ratio
  return maxDrawdown;
}
