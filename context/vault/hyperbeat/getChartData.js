const getFundingRateData = async (startTime, coin) => {
  let r = await fetch('https://api.hyperliquid.xyz/info', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      type: 'fundingHistory',
      coin: coin,
      startTime: startTime,
    }),
  });
  if (!r.ok) throw Error('Failed to fetch funding rate history');
  return await r.json();
};

let e0 = (e) => {
  let t = new Date(e);
  return (t.setUTCHours(0, 0, 0, 0), t.getTime());
};

export const getChartData = async (
  tvlData,
  timeRange,
  apyData,
  strategyConfig,
) => {
  // 如果没有 TVL 数据，直接返回空数组
  if (!tvlData || tvlData.length === 0) {
    return [];
  }

  // 处理 APY 数据
  let processedApyData = apyData
    ? apyData
        .map((item) => ({
          timestamp:
            item.timestamp > 1e12 ? item.timestamp : item.timestamp * 1000, // 确保时间戳是毫秒
          apy: getApyByTimeRange(item, timeRange),
          date: item.date,
        }))
        .sort((a, b) => a.timestamp - b.timestamp)
        .filter(
          (item) =>
            item.apy != null &&
            item.apy !== undefined &&
            item.apy > 0.1 &&
            !Number.isNaN(item.apy),
        )
    : [];

  // 根据时间范围获取对应的 APY 值
  function getApyByTimeRange(data, timeRange) {
    switch (timeRange) {
      case 'hourly':
        return Number.parseFloat(data.apy_1d);
      case '7d':
      default:
        return Number.parseFloat(data.apy_7d);
      case '20d':
      case '30d':
        return Number.parseFloat(data.apy_30d);
      case 'all':
        return Number.parseFloat(data.apy_since_launch);
    }
  }

  // 获取资金费率数据
  let fundingRateData = [];
  if (strategyConfig?.strategyToken && timeRange !== 'all') {
    try {
      let currentTime = Date.now();
      let startTime;

      if (timeRange === '7d') {
        startTime = currentTime - 604800000; // 7天
      } else if (timeRange === '20d') {
        startTime = currentTime - 1728000000; // 20天
      } else if (timeRange === '30d') {
        startTime = currentTime - 2592000000; // 30天
      } else {
        startTime = currentTime - 1728000000; // 默认20天
      }

      let fetchedData = await getFundingRateData(
        startTime,
        strategyConfig.strategyToken,
      );

      if (fetchedData && Array.isArray(fetchedData)) {
        fundingRateData = fetchedData
          .filter((item) => item.coin === strategyConfig.strategyToken)
          .map((item) => ({
            timestamp: item.time,
            fundingRate: parseFloat(item.fundingRate) * 24 * 365, // 年化
          }))
          .filter((item) => !Number.isNaN(item.fundingRate))
          .sort((a, b) => a.timestamp - b.timestamp);
      }
    } catch (error) {
      console.warn(
        `⚠️ Failed to fetch funding rate for ${strategyConfig?.strategyToken}:`,
        error,
      );
    }
  }

  let chartData = [];

  // 如果有策略配置且有资金费率数据
  if (strategyConfig && fundingRateData.length > 0) {
    // 创建 TVL 数据的日期映射（每天取最新值）
    let tvlByDate = new Map();
    for (let item of tvlData) {
      let date = new Date(item.timestamp).toISOString().split('T')[0];
      let existing = tvlByDate.get(date);

      if (!existing || item.timestamp > existing.timestamp) {
        tvlByDate.set(date, {
          tvl: item.tvl,
          tvlRaw: item.tvlRaw,
          timestamp: e0(date), // e0 应该是日期转时间戳的函数
        });
      }
    }

    // 创建资金费率的日期映射（每天取最新值）
    let fundingRateByDate = new Map();
    for (let item of fundingRateData) {
      let date = new Date(item.timestamp).toISOString().split('T')[0];
      let existing = fundingRateByDate.get(date);

      if (!existing || item.timestamp > existing.timestamp) {
        fundingRateByDate.set(date, {
          fundingRate: item.fundingRate,
          timestamp: e0(date),
        });
      }
    }

    // 合并所有日期
    let allDates = new Set([
      ...Array.from(tvlByDate.keys()),
      ...Array.from(fundingRateByDate.keys()),
    ]);

    // 用于填充缺失的 TVL 数据
    let lastTvlData = null;

    for (let date of Array.from(allDates).sort()) {
      let tvlInfo = tvlByDate.get(date);
      let fundingRateInfo = fundingRateByDate.get(date);

      // 如果有 TVL 数据，更新 lastTvlData
      if (tvlInfo) {
        lastTvlData = {
          tvl: tvlInfo.tvl,
          tvlRaw: tvlInfo.tvlRaw,
        };
      }

      // 使用最近的 TVL 数据或第一个数据点
      let tvlToUse = lastTvlData || {
        tvl: tvlData[0]?.tvl || 0,
        tvlRaw: tvlData[0]?.tvlRaw || 0,
      };

      let timestamp = e0(date);

      chartData.push({
        date: date,
        timestamp: timestamp,
        tvl: tvlToUse.tvl,
        tvlRaw: tvlToUse.tvlRaw,
        apy: 0,
        fundingRate: fundingRateInfo?.fundingRate,
      });
    }
  } else {
    // 没有资金费率数据的情况
    let tvlByDate = new Map();
    let apyByDate = new Map();
    let dailyTvlStats = new Map();

    // 按日期聚合 TVL 数据（计算平均值）
    for (let item of tvlData) {
      let date = new Date(item.timestamp).toISOString().split('T')[0];
      let stats = dailyTvlStats.get(date);

      if (stats) {
        stats.sum += item.tvl;
        stats.sumRaw += item.tvlRaw;
        stats.count += 1;
      } else {
        dailyTvlStats.set(date, {
          sum: item.tvl,
          sumRaw: item.tvlRaw,
          count: 1,
        });
      }
    }

    // 计算每日平均 TVL
    for (let [date, stats] of dailyTvlStats) {
      tvlByDate.set(date, {
        timestamp: e0(date),
        tvl: stats.sum / stats.count,
        tvlRaw: stats.sumRaw / stats.count,
      });
    }

    // 按日期映射 APY 数据（每天取最新值）
    let apyTimestamps = new Map();
    for (let item of processedApyData) {
      let date = item.date;
      let existingTimestamp = apyTimestamps.get(date);

      if (!apyByDate.has(date) || item.timestamp > (existingTimestamp || 0)) {
        apyByDate.set(date, item.apy);
        apyTimestamps.set(date, item.timestamp);
      }
    }

    // 合并所有日期
    let allDates = Array.from(
      new Set([
        ...Array.from(tvlByDate.keys()),
        ...Array.from(apyByDate.keys()),
      ]),
    ).sort();

    for (let date of allDates) {
      let tvlInfo = tvlByDate.get(date);
      let apy = apyByDate.get(date);

      if (tvlInfo) {
        chartData.push({
          date: date,
          timestamp: e0(date),
          tvl: tvlInfo.tvl,
          tvlRaw: tvlInfo.tvlRaw,
          apy: apy || 0,
        });
      }
    }
  }

  // 排序并去重
  let sortedUniqueData = chartData
    .sort((a, b) => a.timestamp - b.timestamp)
    .filter(
      (item, index, array) =>
        index === 0 || item.timestamp !== array[index - 1].timestamp,
    );

  // 根据时间范围过滤数据
  let currentTime = Date.now();
  let filteredData = sortedUniqueData;

  if (timeRange === '7d') {
    let startTime = currentTime - 604800000; // 7天
    filteredData = sortedUniqueData.filter(
      (item) => item.timestamp >= startTime,
    );
  } else if (timeRange === '20d') {
    let startTime = currentTime - 1728000000; // 20天
    filteredData = sortedUniqueData.filter(
      (item) => item.timestamp >= startTime,
    );
  } else if (timeRange === '30d') {
    let startTime = currentTime - 2592000000; // 30天
    filteredData = sortedUniqueData.filter(
      (item) => item.timestamp >= startTime,
    );
  }

  return filteredData;
};
