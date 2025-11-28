// TypeScript 类型定义
type HistoryEntry = [number, string]; // [timestamp, value]

interface PortfolioData {
  pnlHistory: HistoryEntry[];
  accountValueHistory: HistoryEntry[];
}

/**
 * 计算投资组合的最大回撤
 * @param portfolioData 投资组合数据，包含PnL历史和账户价值历史
 * @param timeFilter 可选的时间过滤器，只计算指定时间之后的数据
 * @returns 最大回撤比例 (0-1之间的数值)
 */
export function calculateMaxDrawdown(
  portfolioData: PortfolioData,
  timeFilter?: number,
): number {
  let maxPnl: number = 0; // 历史最高盈亏值
  let maxAccountValue: number = 0; // 对应的账户价值
  let maxDrawdown: number = 0; // 最大回撤比例

  // 遍历 PnL 历史记录
  portfolioData.pnlHistory.forEach((pnlEntry: HistoryEntry, index: number) => {
    const [timestamp, currentPnl]: [number, string] = pnlEntry;

    // 检查时间过滤条件
    const isWithinTimeFilter: boolean = !(timeFilter && timeFilter > timestamp);

    if (isWithinTimeFilter) {
      // 计算当前回撤比例
      const currentDrawdownRatio: number =
        maxAccountValue === 0
          ? 0
          : (maxPnl - Number(currentPnl)) / maxAccountValue;

      // 更新最大回撤
      maxDrawdown = Math.max(maxDrawdown, currentDrawdownRatio);

      // 如果当前PnL创新高，更新记录
      if (Number(currentPnl) >= maxPnl) {
        maxPnl = Number(currentPnl);

        // 获取对应的账户价值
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

  // 返回最大回撤比例
  return maxDrawdown;
}
