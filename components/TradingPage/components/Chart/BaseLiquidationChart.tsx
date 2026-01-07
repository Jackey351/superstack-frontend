'use client';

import ReactECharts from 'echarts-for-react';
import React, { memo, useEffect, useRef, useState, useMemo } from 'react';

/**
 * LiquidationDistribution Component
 *
 * A comprehensive chart component that visualizes cryptocurrency liquidation data
 * using ECharts. It displays both individual liquidation volumes as bars and
 * cumulative liquidation amounts as lines for both long and short positions.
 *
 * Features:
 * - Interactive zoom and pan functionality
 * - Real-time price line indicator
 * - Dual-axis display (volume and cumulative)
 * - Responsive tooltip with formatted values
 * - Automatic price range calculation based on current price
 *
 * Data Format: [[price, liquidationAmount], ...]
 * - price: number - The price level
 * - liquidationAmount: number - Positive for long liquidations, negative for short liquidations
 */

// Type definitions

/** Represents the zoom range with start and end percentages (0-100) */
interface ZoomRange {
  start: number;
  end: number;
}

/** Array format: [price, liquidationAmount] */
type LiquidationData = [number, number][];

/** Processed bar chart data point */
interface BarData {
  price: number;
  longVolume: number;
  shortVolume: number;
}

/** Complete processed liquidation data structure */
interface ProcessedData {
  bars: BarData[];
  longCumulative: [number, number][]; // [price, cumulativeVolume] pairs
  shortCumulative: [number, number][];
}

/** Props for the LiquidationDistribution component */
interface LiquidationDistributionProps {
  liquidationData: LiquidationData;
  containerWidth: number;
  containerHeight: number;
  ticker: string;
  currentPrice: number;
}

/** ECharts datazoom event structure */
interface DataZoomEvent {
  batch?: Array<{ start: number; end: number }>;
  start?: number;
  end?: number;
}

/** ECharts series data for tooltip */
interface SeriesData {
  axisValue?: string | number;
  seriesName?: string;
  value?: number | number[];
}

const colors = {
  long: '#D9304D',
  short: '#17CF73',
  cumulativeLong: '#D9304D',
  cumulativeShort: '#17CF73',
};

/**
 * LiquidationDistribution Chart Component
 *
 * Renders an interactive ECharts visualization showing cryptocurrency liquidation data.
 * Displays both bar charts for individual liquidation volumes and line charts for
 * cumulative liquidation amounts across different price levels.
 *
 * @param props - Component properties
 * @param props.liquidationData - Raw liquidation data as array of [price, liquidationAmount] pairs
 * @param props.containerWidth - Chart container width in pixels
 * @param props.containerHeight - Chart container height in pixels
 * @param props.ticker - Currency ticker symbol (e.g., "BTC", "ETH")
 * @param props.currentPrice - Current market price for the asset
 * @returns React component
 */
export const LiquidationDistribution = memo(
  (props: LiquidationDistributionProps) => {
    // Destructure props for easier access
    const {
      liquidationData,
      containerWidth,
      containerHeight,
      ticker,
      currentPrice,
    } = props;

    // Chart reference for ECharts instance access
    const chartRef = useRef<ReactECharts | null>(null);

    // Current zoom range state (null = auto-calculated initial range)
    const [zoomRange, setZoomRange] = useState<ZoomRange | null>(null);

    // Flag to track if this is the initial load (affects zoom behavior)
    const isInitialLoadRef = useRef<boolean>(true);

    // Reset zoom state when ticker changes (switching between different assets)
    useEffect(() => {
      setZoomRange(null);
      isInitialLoadRef.current = true;
    }, [ticker]);

    // Set up chart event listeners for zoom interactions
    useEffect(() => {
      let chartRefTemp;
      const chartInstance =
        null === (chartRefTemp = chartRef.current) || undefined === chartRefTemp
          ? undefined
          : chartRefTemp.getEchartsInstance();
      if (!chartInstance) return;

      /**
       * Handles datazoom events from ECharts to sync zoom state
       * @param eventData - Zoom event data from ECharts
       */
      const handleDataZoom = (eventData: unknown) => {
        let startValue: number | undefined, endValue: number | undefined;
        const data = eventData as DataZoomEvent;
        if (data?.batch?.[0]) {
          startValue = data.batch[0].start;
          endValue = data.batch[0].end;
        } else if (
          typeof data?.start === 'number' &&
          typeof data?.end === 'number'
        ) {
          startValue = data.start;
          endValue = data.end;
        }

        if (typeof startValue === 'number' && typeof endValue === 'number') {
          setZoomRange((prevRange) =>
            !prevRange ||
            Math.abs(prevRange.start - startValue) > 0.01 ||
            Math.abs(prevRange.end - endValue) > 0.01
              ? { start: startValue, end: endValue }
              : prevRange,
          );
          isInitialLoadRef.current = false;
        }
      };
      chartInstance.on('datazoom', handleDataZoom);

      return () => {
        // eslint-disable-next-line react-hooks/exhaustive-deps
        const tempChartRef = chartRef.current;
        if (tempChartRef) {
          const tempChartInstance = tempChartRef.getEchartsInstance();
          if (tempChartInstance) {
            tempChartInstance.off('datazoom', handleDataZoom);
          }
        }
      };
    }, []);

    /**
     * Calculates the price range radius based on current price
     * Higher multipliers for lower prices to ensure reasonable zoom ranges
     * @param price - Current market price
     * @returns Radius value for calculating price range bounds
     */
    const calculateRadius = (price: number): number =>
      price < 0.01
        ? 2.5 * price
        : price < 1
          ? 1.5 * price
          : price < 100
            ? 0.9 * price
            : 0.6 * price;

    /**
     * Processes raw liquidation data into chart-ready format
     * Groups liquidations by price levels and calculates cumulative values
     * @param data - Array of [price, liquidationAmount] pairs
     * @returns Memoized function that processes liquidation data
     */
    const processLiquidationData = useMemo(
      () =>
        (data: LiquidationData): ProcessedData => {
          // Return empty data if no input provided
          if (!data)
            return {
              bars: [],
              longCumulative: [],
              shortCumulative: [],
            };

          // Calculate price range bounds based on current price
          // Different multipliers for different price ranges to ensure good visualization
          const { min: minPriceRange, max: maxPriceRange } = ((price) =>
            price < 0.01
              ? {
                  min: 0.005 * price,
                  max: 8 * price,
                }
              : price < 1
                ? {
                    min: 0.025 * price,
                    max: 5 * price,
                  }
                : {
                    min: 0.025 * price,
                    max: 3 * price,
                  })(currentPrice);

          // Check if there's any data within the calculated price range
          if (
            0 ===
            data
              .map(([price]) => price)
              .filter(
                (price) =>
                  price > minPriceRange &&
                  price < maxPriceRange &&
                  price < 1000000,
              ).length
          )
            return {
              bars: [],
              longCumulative: [],
              shortCumulative: [],
            };
          // Initialize data containers
          const bars: BarData[] = [],
            longCumulative: [number, number][] = [],
            shortCumulative: [number, number][] = [];

          // Calculate appropriate price step for grouping liquidations
          // Smaller steps for lower prices to maintain precision
          const priceStep = ((price) =>
            price < 0.01
              ? Math.max(0.001 * price, 0.00005)
              : price < 0.1
                ? Math.max(0.001 * price, 0.0001)
                : price < 1
                  ? Math.max(0.001 * price, 0.001)
                  : price < 10
                    ? Math.max(0.001 * price, 0.01)
                    : price < 100
                      ? Math.max(0.001 * price, 0.5)
                      : price < 1000
                        ? Math.max(0.001 * price, 1)
                        : price < 10000
                          ? Math.max(0.001 * price, 10)
                          : Math.max(0.001 * price, 100))(currentPrice);

          // Map to group liquidations by rounded price levels
          const priceMap = new Map();
          // Process each price level's liquidation data
          data.forEach(([price, volume]) => {
            // Skip invalid price entries
            if (isNaN(price)) return;

            // Round price to the calculated step for grouping
            const roundedPrice = Math.round(price / priceStep) * priceStep;

            // Initialize price level if not exists
            if (!priceMap.has(roundedPrice)) {
              priceMap.set(roundedPrice, {
                long: 0,
                short: 0,
              });
            }

            const liquidationData = priceMap.get(roundedPrice);

            // Sum up liquidation volumes by type (positive = long, negative = short)
            if (typeof volume === 'number') {
              if (volume > 0) {
                liquidationData.long += volume;
              } else {
                liquidationData.short += Math.abs(volume);
              }
            }
          });
          // Initialize cumulative sum trackers
          let longCumulativeSum = 0,
            shortCumulativeSum = 0;

          // Sort price entries for cumulative calculation
          const sortedEntries = Array.from(priceMap.entries()).sort((a, b) => {
            const [priceA] = a,
              [priceB] = b;
            return priceA - priceB;
          });

          // Calculate cumulative liquidations

          // Process longs: prices <= current price (going down from current price)
          sortedEntries
            .filter((entry) => {
              const [price] = entry;
              return price <= currentPrice;
            })
            .reverse() // Start from highest price going down
            .forEach((entry) => {
              const [price, { long: volume }] = entry;
              longCumulativeSum += volume;
              longCumulative.unshift([price, longCumulativeSum]);
            });

          // Process shorts: prices > current price (going up from current price)
          sortedEntries
            .filter((entry) => {
              const [price] = entry;
              return price > currentPrice;
            })
            .forEach((entry) => {
              const [price, { short: volume }] = entry;
              shortCumulativeSum += volume;
              shortCumulative.push([price, shortCumulativeSum]);
            });

          // Add current price to long cumulative if needed
          if (longCumulative.length > 0) {
            const lastEntry = longCumulative[longCumulative.length - 1];
            const lastPrice = lastEntry ? lastEntry[0] : null;
            const lastVolume = lastEntry ? lastEntry[1] : 0;

            if (lastPrice !== currentPrice) {
              longCumulative.push([currentPrice, lastVolume]);
            }
          } else {
            longCumulative.push([currentPrice, 0]);
          }

          // Add current price to short cumulative if needed
          if (shortCumulative.length > 0) {
            const firstEntry = shortCumulative[0];
            const firstPrice = firstEntry ? firstEntry[0] : null;

            if (firstPrice !== currentPrice) {
              shortCumulative.unshift([currentPrice, 0]);
            }
          } else {
            shortCumulative.push([currentPrice, 0]);
          }

          // Convert price map entries to bars
          sortedEntries.forEach((entry) => {
            const [price, { long: longVolume, short: shortVolume }] = entry;
            if (longVolume > 0 || shortVolume > 0) {
              bars.push({
                price: price,
                longVolume: longVolume,
                shortVolume: shortVolume,
              });
            }
          });

          return {
            bars: bars,
            longCumulative: longCumulative,
            shortCumulative: shortCumulative,
          };
        },
      [currentPrice],
    );

    /**
     * Generates the complete ECharts configuration object
     * Memoized to prevent unnecessary re-renders when dependencies haven't changed
     */
    const chartConfig = useMemo(() => {
      // Process the raw liquidation data
      const {
        bars: barsData,
        longCumulative: longCumulativeData,
        shortCumulative: shortCumulativeData,
      } = processLiquidationData(liquidationData);

      // Calculate price range bounds
      const radius = calculateRadius(currentPrice),
        diameter = 2 * radius,
        minRange = Math.max(0, currentPrice - diameter),
        maxRange = currentPrice + diameter,
        // Calculate default zoom range (smaller than full range)
        minZoom = Math.max(0, currentPrice - radius),
        maxZoom = currentPrice + radius;

      // Initialize zoom percentages
      let startPercent = 0,
        endPercent = 100;
      if (maxRange > minRange) {
        startPercent = Math.max(
          0,
          Math.min(100, ((minZoom - minRange) / (maxRange - minRange)) * 100),
        );
        endPercent = Math.max(
          0,
          Math.min(100, ((maxZoom - minRange) / (maxRange - minRange)) * 100),
        );
      }
      // Determine zoom range (use saved range if available, otherwise use calculated range)
      const hasZoomRange = zoomRange && !isInitialLoadRef.current;
      const zoomStart = hasZoomRange ? zoomRange.start : startPercent;
      const zoomEnd = hasZoomRange ? zoomRange.end : endPercent;
      // Calculate maximum values for axis scaling
      const maxVolume = Math.max(
        ...barsData.map((bar) => Math.max(bar.longVolume, bar.shortVolume)),
        0,
      );
      const maxCumulative = Math.max(
        longCumulativeData.length > 0
          ? Math.max(
              ...longCumulativeData.map((item) => {
                const [, volume] = item;
                return volume;
              }),
            )
          : 0,
        shortCumulativeData.length > 0
          ? Math.max(
              ...shortCumulativeData.map((item) => {
                const [, volume] = item;
                return volume;
              }),
            )
          : 0,
      );
      /**
       * Formats numbers for display with appropriate units (K, M)
       * @param value - Numeric value to format
       * @returns Formatted string with units
       */
      const formatNumber = (value: number, max: number): string => {
        if (value === 0) return '0';
        if (max >= 1000000 * 100) {
          return `${(value / 1000000).toFixed(0)}M`;
        } else if (value >= 1000000) {
          return `${(value / 1000000).toFixed(1)}M`;
        } else if (max >= 1000 * 100) {
          return `${(value / 1000).toFixed(0)}K`;
        } else if (value >= 1000) {
          return `${(value / 1000).toFixed(1)}K`;
        } else if (max >= 100) {
          return value.toFixed(0);
        } else if (value >= 10) {
          return value.toFixed(1);
        } else if (value >= 1) {
          return value.toFixed(2);
        } else if (value >= 0.01) {
          return value.toFixed(3);
        } else {
          return value.toExponential(2);
        }
      };

      return {
        backgroundColor: '#14151B',
        animation: false,
        progressive: 200,
        progressiveThreshold: 3000,
        tooltip: {
          trigger: 'axis',
          axisPointer: {
            type: 'cross',
          },
          backgroundColor: 'hsl(0, 0%, 100%, 0.04)',
          borderColor: 'hsl(0, 0%, 100%, 0.04)',
          extraCssText: `
            backdrop-filter: blur(50px);
            -webkit-backdrop-filter: blur(50px);
          `,
          borderWidth: 1,
          borderRadius: 8,
          padding: [12, 12],
          textStyle: {
            color: '#fff',
            fontFamily: 'var(--font-sans)',
            fontSize: 14,
          },
          formatter: (seriesData: unknown) => {
            if (!Array.isArray(seriesData)) return '';
            // Extract price value from first series
            const firstSeries = seriesData[0] as SeriesData;
            const axisValue = firstSeries?.axisValue;
            const priceValue = axisValue ? String(axisValue) : '';
            if (priceValue === '') return '';
            let tooltipHTML = `<div><span class="text-slate-400">Price:</span> $${parseFloat(priceValue).toFixed(2)}</div>`;
            // Process each series to build tooltip content
            seriesData.forEach((series) => {
              const seriesItem = series as SeriesData;
              if (seriesItem.value === undefined || seriesItem.value === null)
                return;

              const seriesName = seriesItem.seriesName || '';
              const seriesColor = seriesName.includes('Long')
                ? colors.long
                : seriesName.includes('Short')
                  ? colors.short
                  : '#ffffff';
              const seriesValue = Array.isArray(seriesItem.value)
                ? seriesItem.value[1]
                : seriesItem.value;

              if (
                typeof seriesValue === 'number' &&
                Math.abs(seriesValue) > 0.000000001
              ) {
                tooltipHTML += `
                <div>
                  <span class="text-slate-400">${seriesName}:</span> <span style="color: ${seriesColor}">${Number(seriesValue).toFixed(2)} ${ticker}</span>
                </div>
              `;
              }
            });

            return `
              <div class="flex flex-col gap-1 text-xs">
                ${tooltipHTML}
              </div>
            `;
          },
        },
        legend: {
          top: 10,
          data: [
            'Long Liquidations',
            'Short Liquidations',
            'Cumulative Longs',
            'Cumulative Shorts',
          ],
          textStyle: {
            color: 'rgba(255, 255, 255, 0.7)',
            fontFamily: 'var(--font-menlo)',
          },
        },
        grid: {
          top: '56px',
          left: '30px',
          right: '26px',
          bottom: '56px',
          containLabel: true,
        },
        xAxis: {
          type: 'value',
          name: 'Price',
          nameLocation: 'middle',
          nameGap: 30,
          min: minRange,
          max: maxRange,
          axisLabel: {
            fontFamily: 'var(--font-sans)',
            color: 'rgba(255, 255, 255, 0.7)',
            formatter: (value: number) =>
              value >= 1000
                ? `$${(value / 1000).toFixed(1)}k`
                : `$${value.toFixed(2)}`,
          },
          axisLine: {
            lineStyle: {
              color: 'rgba(64, 64, 64, 0.5)',
            },
          },
          splitLine: {
            lineStyle: {
              color: 'rgba(64, 64, 64, 0.3)',
            },
          },
        },
        yAxis: [
          {
            type: 'value',
            name: `Volume (${ticker})`,
            nameLocation: 'middle',
            nameGap: 44,
            position: 'left',
            axisLabel: {
              color: 'rgba(255, 255, 255, 0.7)',
              formatter: (value: number) => formatNumber(value, maxVolume),
            },
            axisLine: {
              lineStyle: {
                color: 'rgba(64, 64, 64, 0.5)',
              },
            },
            splitLine: {
              lineStyle: {
                color: 'rgba(64, 64, 64, 0.3)',
              },
            },
            max: 1.05 * maxVolume,
            min: 0,
            splitNumber: 5,
          },
          {
            type: 'value',
            name: `Cumulative (${ticker})`,
            nameLocation: 'middle',
            nameGap: 43,
            position: 'right',
            axisLabel: {
              color: 'rgba(255, 255, 255, 0.7)',
              formatter: (value: number) => formatNumber(value, maxCumulative),
            },
            axisLine: {
              lineStyle: {
                color: 'rgba(64, 64, 64, 0.5)',
              },
            },
            splitLine: {
              show: false,
            },
            max: 1.05 * maxCumulative,
            min: 0,
            splitNumber: 5,
          },
        ],
        dataZoom: [
          {
            type: 'inside',
            xAxisIndex: 0,
            start: zoomStart,
            end: zoomEnd,
            minSpan: 1,
            maxSpan: 100,
            zoomLock: false,
            throttle: 40,
            zoomOnMouseWheel: true,
            moveOnMouseMove: true,
            moveOnMouseDown: true,
            preventDefaultMouseWheel: true,
            filterMode: 'filter',
          },
          {
            type: 'slider',
            xAxisIndex: 0,
            start: zoomStart,
            end: zoomEnd,
            height: 20,
            bottom: 5,
            borderColor: 'rgba(64, 64, 64, 0.5)',
            backgroundColor: 'rgba(64, 64, 64, 0.2)',
            fillerColor: 'rgba(64, 64, 64, 0.3)',
            handleStyle: {
              color: '#fff',
              borderWidth: 0,
            },
            handleSize: '100%',
            textStyle: {
              color: 'rgba(255, 255, 255, 0.7)',
              fontSize: 10,
            },
            zoomLock: false,
            throttle: 50,
            showDataShadow: false,
            filterMode: 'filter',
          },
        ],
        series: [
          {
            name: 'Current Price',
            type: 'line',
            silent: true,
            markLine: {
              silent: true,
              precision: 8,
              symbol: ['none', 'none'],
              label: {
                formatter: `Current: $${currentPrice.toFixed(2)}`,
                position: 'start',
                color: '#ffffff',
                fontSize: 10,
                fontFamily: 'var(--font-menlo)',
                backgroundColor: 'rgba(0, 0, 0, 0.6)',
                padding: [2, 5],
              },
              data: [
                {
                  xAxis: currentPrice,
                },
              ],
              lineStyle: {
                color: '#ffffff',
                type: 'dashed',
                width: 1,
              },
              animation: false,
            },
            data: [],
          },
          {
            name: 'Long Liquidations',
            type: 'bar',
            data: barsData.map((bar) => [bar.price, bar.longVolume]),
            itemStyle: {
              color: 'rgba(248, 113, 113, 0.5)',
              borderColor: colors.long,
              borderWidth: 1,
            },
            barWidth: '100%',
            barGap: 0,
            barCategoryGap: '0%',
            z: 2,
          },
          {
            name: 'Short Liquidations',
            type: 'bar',
            data: barsData.map((bar) => [bar.price, bar.shortVolume]),
            itemStyle: {
              color: 'rgba(52, 211, 153, 0.5)',
              borderColor: colors.short,
              borderWidth: 1,
            },
            barWidth: '100%',
            barGap: 0,
            barCategoryGap: '0%',
            z: 2,
          },
          {
            name: 'Cumulative Longs',
            type: 'line',
            smooth: true,
            showSymbol: false,
            data: longCumulativeData,
            yAxisIndex: 1,
            lineStyle: {
              color: colors.cumulativeLong,
              width: 1.5,
              opacity: 0.8,
            },
            areaStyle: {
              opacity: 0.1,
              color: colors.cumulativeLong,
            },
            z: 1,
          },
          {
            name: 'Cumulative Shorts',
            type: 'line',
            smooth: true,
            showSymbol: false,
            data: shortCumulativeData,
            yAxisIndex: 1,
            lineStyle: {
              color: colors.cumulativeShort,
              width: 1.5,
              opacity: 0.8,
            },
            areaStyle: {
              opacity: 0.1,
              color: colors.cumulativeShort,
            },
            z: 1,
          },
        ],
      };
    }, [
      liquidationData,
      currentPrice,
      ticker,
      zoomRange,
      processLiquidationData,
    ]);

    // Render the chart component
    return (
      <ReactECharts
        ref={chartRef}
        option={chartConfig}
        style={{
          height: containerHeight,
          width: containerWidth,
        }}
        opts={{
          renderer: 'canvas',
          devicePixelRatio: window.devicePixelRatio,
        }}
      />
    );
  },
);

// Set display name for debugging purposes
LiquidationDistribution.displayName = 'LiquidationDistribution';

// Export as default for easy importing
export default LiquidationDistribution;
