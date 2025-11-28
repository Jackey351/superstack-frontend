// LiquidationHeatMap.tsx
import React, { useEffect, useMemo, useRef } from 'react';
import * as echarts from 'echarts';
import { formatNumber } from '@/components/DisplayNumber';
import { CoinglassLiquidationData } from '@/api/perps';
import { useAtom } from 'jotai';
import {
  CoinglassHeatmapTimeRange,
  thresholdAtom,
  thresholdValueAtom,
  timeRangeAtom,
} from './LiquidationHeatMapToolBar';

// Component props
interface LiquidationHeatMapProps {
  liquidationData?: CoinglassLiquidationData;
  containerWidth: number;
  containerHeight: number;
}

function formatFullTimeLabel(ts: number | string) {
  if (ts == null) return '';
  let ms = Number(ts);
  if (Number.isNaN(ms)) {
    const parsed = Date.parse(String(ts));
    if (!Number.isFinite(parsed)) return String(ts);
    ms = parsed;
  }
  if (ms < 1e12 && ms > 1e9) ms = ms * 1000;

  const d = new Date(ms);
  const day = d.getDate();
  const month = d.toLocaleString('en-US', { month: 'short' });
  const year = d.getFullYear();
  const hh = String(d.getHours()).padStart(2, '0');
  const mm = String(d.getMinutes()).padStart(2, '0');

  return `${day} ${month} ${year}, ${hh}:${mm}`;
}

function formatTimeLabelByRange(
  ts: number | string,
  timeRange: CoinglassHeatmapTimeRange,
) {
  if (ts == null) return '';
  let ms = Number(ts);
  if (Number.isNaN(ms)) {
    const parsed = Date.parse(String(ts));
    if (!Number.isFinite(parsed)) return String(ts);
    ms = parsed;
  }
  if (ms < 1e12 && ms > 1e9) ms = ms * 1000;

  const d = new Date(ms);
  const day = d.getDate();
  const month = d.getMonth() + 1;
  // const year = d.getFullYear();
  const hh = String(d.getHours()).padStart(2, '0');
  const mm = String(d.getMinutes()).padStart(2, '0');

  if (timeRange === '12h' || timeRange === '24h') {
    return `${hh}:${mm}`;
  }

  if (timeRange === '3d' || timeRange === '7d') {
    return `${month}-${day} ${hh}:${mm}`;
  }

  if (
    timeRange === '30d' ||
    timeRange === '90d' ||
    timeRange === '180d' ||
    timeRange === '1y'
  ) {
    return `${month}-${day}`;
  }

  return `${month}-${day} ${hh}:${mm}`;
}

function fillHeatmapMatrix(
  liquidation_leverage_data: [number, number, number][],
  xMax: number,
  yMax: number,
  minColor: string = '#0B1420',
): Array<
  | { value: [number, number, number]; itemStyle: { color: string } }
  | [number, number, number]
> {
  // Create a map of existing data points for quick lookup
  const dataMap = new Map<string, number>();
  for (const [x, y, value] of liquidation_leverage_data) {
    const key = `${x},${y}`;
    // Keep the maximum value if there are duplicates
    const existing = dataMap.get(key);
    if (existing === undefined || value > existing) {
      dataMap.set(key, value);
    }
  }

  // Generate complete matrix
  const filledData: Array<
    | { value: [number, number, number]; itemStyle: { color: string } }
    | [number, number, number]
  > = [];

  for (let x = 0; x <= xMax; x++) {
    for (let y = 0; y <= yMax; y++) {
      const key = `${x},${y}`;
      const existingValue = dataMap.get(key);

      if (existingValue !== undefined && existingValue > 0) {
        // Use existing data point with non-zero value - use simple array format
        filledData.push([x, y, existingValue]);
      } else {
        // Fill missing coordinate or zero value with object format
        filledData.push({
          value: [x, y, 0],
          itemStyle: {
            color: minColor,
          },
        });
      }
    }
  }

  return filledData;
}

/* ---------- component ---------- */

export const LiquidationHeatMap: React.FC<LiquidationHeatMapProps> = ({
  liquidationData,
  containerWidth,
  containerHeight,
}) => {
  const domRef = useRef<HTMLDivElement | null>(null);
  const chartRef = useRef<echarts.EChartsType | null>(null);
  const [threshold] = useAtom(thresholdAtom);
  const [, setThresholdValue] = useAtom(thresholdValueAtom);
  const [timeRange] = useAtom(timeRangeAtom);

  const option = useMemo(() => {
    const liquidation_leverage_data =
      liquidationData?.liquidation_leverage_data ?? [];
    const candleData = liquidationData?.price_candlesticks ?? [];

    // Find max x and y indices to determine matrix size
    let maxX = 0;
    let maxY = 0;
    for (const [x, y] of liquidation_leverage_data) {
      if (x > maxX) maxX = x;
      if (y > maxY) maxY = y;
    }

    // Determine square matrix size based on:
    // - Max x/y from liquidation_leverage_data
    // - Number of price_candlesticks (x-axis length)
    // - Number of y_axis items (y-axis length)
    const xAxisLength = candleData.length > 0 ? candleData.length - 1 : maxX;
    const yAxisLength = liquidationData?.y_axis?.length
      ? liquidationData.y_axis.length - 1
      : maxY;
    const matrixSize = Math.max(maxX, maxY, xAxisLength, yAxisLength);

    // Fill the matrix with missing coordinates
    const filledHeatmapData = fillHeatmapMatrix(
      liquidation_leverage_data,
      matrixSize,
      matrixSize,
    );

    const liquidation_leverage_data_min =
      liquidation_leverage_data.length > 0
        ? Math.min(
            ...liquidation_leverage_data.map((item: number[]) => item[2]),
          )
        : 0;

    const liquidation_leverage_data_max =
      liquidation_leverage_data.length > 0
        ? Math.max(
            ...liquidation_leverage_data.map((item: number[]) => item[2]),
          )
        : 0;

    const thresholdPercent = threshold[0];
    const thresholdValue = liquidation_leverage_data_max * thresholdPercent;
    setThresholdValue(thresholdValue);

    const liquidation_leverage_y_min =
      liquidation_leverage_data.length > 0
        ? Math.min(
            ...liquidation_leverage_data.map((item: number[]) => item[1]),
          )
        : 0;

    const liquidation_leverage_y_max =
      liquidation_leverage_data.length > 0
        ? Math.max(
            ...liquidation_leverage_data.map((item: number[]) => item[1]),
          )
        : 0;

    const liquidation_leverage_y_range =
      liquidation_leverage_y_max - liquidation_leverage_y_min;

    const y_axis_min = liquidationData?.y_axis
      ? Math.min(...liquidationData?.y_axis)
      : 0;

    const y_axis_max = liquidationData?.y_axis
      ? Math.max(...liquidationData?.y_axis)
      : 0;

    const y_axis_range = y_axis_max - y_axis_min;

    const merged = {
      // legend: {
      //   itemWidth: 10,
      //   itemHeight: 10,
      //   itemGap: 13,
      //   textStyle: {
      //     fontSize: 12,
      //   },
      //   icon: 'rect',
      //   type: 'scroll',
      //   data: [
      //     {
      //       name: 'Liquidation Leverage',
      //       itemStyle: {
      //         color: '#400d57',
      //       },
      //     },
      //     {
      //       name: 'Supercharts',
      //       itemStyle: {
      //         color: '#0ecb81',
      //         borderWidth: 0,
      //       },
      //     },
      //   ],
      // },
      grid: {
        bottom: '50px',
        left: '70px',
        right: '20px',
        containLabel: true,
        top: '40px',
      },
      dataZoom: [
        {
          realtime: false,
          type: 'inside',
          start: 0,
          end: 100,
          xAxisIndex: 0,
        },
        {
          fillerColor: 'transparent',
          borderColor: 'transparent',
          borderWidth: 0,
          dataBackground: {
            lineStyle: {
              color: '#4070de',
            },
            areaStyle: {
              color: '#4070de90',
            },
          },
          brushSelect: false,
          realtime: false,
          start: 0,
          end: 100,
          handleSize: 23,
          height: 40,
          bottom: 10,
          handleIcon:
            'image://data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAABYAAAAhCAMAAADqFascAAAA0lBMVEUAAAAAAAAAAP8A//+AgIBVVVVVVapAQIBAgIBmZplVVYBVgIBJbW1tbZJgYIBVVXFVcY5dXXRddItVaoBOYnZbbYBQYIBaaXhVY4A5QlU+Plg8RFVVYH1VYHpYY31cZoBaZH1OVmdMVGhQVGtPU200NkozNko2OUo1OEk+Q1Y7QVU9RFc9QVYzNUYzNUY2PE43O003PE04PE44PU84PFAxNkcyNkczN0kzN0g0Nkg0N0gyNkYyNkcyNUYyNUYzNkczNkYyNUYyNUaRl6qhp7v///809jEBAAAAQnRSTlMAAQEBAgMDBAQFBgYHBwgJCQsLDA0OEBESGx0eLTAxMjM+QENEWVpaW3N1dXaGh5aYmJqbnM/Q1tfY2PPz9PX19v5XLLB9AAAAAWJLR0RFjrOoVwAAAQhJREFUKM/F0sFOwzAQBNCZXScpFySQygEh+P//4sChQCVArRvvDoemUZCCOLIn+8n2yvYQAACCBCBB0xwAjSQIQVJqYjr9ZrsZcDzu3kMhgADd/PGuAwCML8+RITjoVp7u/dzDr/kpCg63cvswKcDhWAUZ6WXbYa5hW5w0kH6FRW2chJHGfsk9jTSC5kvujNNFLhe7jM5n8yeThGG1/pWF6Wf+4nG5f5y5rbCkuuQqCSYJ+8XyuockE5Sn3dxMb2MKchhdGf35zU+vHzVappNGKg6UqX7tDjVapAi30hcfSEJSjXZqGQXJGCFNHDGGEgUKNJWkAUhFiwzNGaSRkFJzBn9L7Eq+vwFtWpUWc3amiAAAAABJRU5ErkJggg==',
        },
      ],
      tooltip: {
        trigger: 'item',
        axisPointer: {
          type: 'radius',
        },
        extraCssText: `
          backdrop-filter: blur(50px);
          -webkit-backdrop-filter: blur(50px);
          background: rgba(255,255,255,0.08); 
          border: none;
          border-radius: 8px;`,
        formatter: function (params: {
          componentSubType: string;
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          data: any;
          name: string;
          dataIndex?: number;
        }) {
          // Get full time from price_candlesticks for tooltip
          let fullTime = '';

          if (params.componentSubType === 'heatmap') {
            // For heatmap, data is [xIndex, yIndex, value] or {value: [xIndex, yIndex, value]}
            const xIndex = params.data.value?.[0] ?? params.data[0];
            if (typeof xIndex === 'number' && candleData[xIndex]) {
              const timestamp = candleData[xIndex][0];
              fullTime = formatFullTimeLabel(timestamp);
            } else if (params.name) {
              // Fallback: try to parse name as time
              fullTime = formatFullTimeLabel(params.name);
            }
          } else if (params.componentSubType === 'candlestick') {
            // For candlestick, use dataIndex or name
            if (
              params.dataIndex !== undefined &&
              candleData[params.dataIndex]
            ) {
              const timestamp = candleData[params.dataIndex][0];
              fullTime = formatFullTimeLabel(timestamp);
            } else if (params.name) {
              fullTime = formatFullTimeLabel(params.name);
            }
          }

          if (params.componentSubType === 'heatmap') {
            const price =
              ((params.data.value?.[1] ?? params.data[1]) /
                liquidation_leverage_y_range) *
                y_axis_range +
              y_axis_min;

            return `
            <div style="padding:2px;">
              <div style="font-size:12px;"><span style="color:#C7C9D1; font-weight:500;">Price: </span> <span style="color:#fff;">${formatNumber(
                {
                  amount: price,
                  output: 'currency',
                  noAbbreviationBelow: 10000000000000000000,
                },
              )}</span></div>
              <div style="font-size:12px;"><span style="color:#C7C9D1; font-weight:500;">Liquidation Leverage: </span><span style="color:#fff;">${formatNumber({ amount: params.data.value?.[2] ?? params.data[2], output: 'currency' })}</span></div>
              <div style="font-size:10px; color:#9396A7;">${fullTime || params.name}</div>
            </div>
          `;
          } else if (params.componentSubType === 'candlestick') {
            return `
            <div style="padding:2px; font-size:12px;">
              <div><span style="color:#C7C9D1; font-weight:500;">Open:</span> <span style="color:#fff;">${formatNumber({ amount: params.data[1], output: 'currency', noAbbreviationBelow: 10000000000000000000 })}</span></div>
              <div><span style="color:#C7C9D1; font-weight:500;">High:</span> <span style="color:#fff;">${formatNumber({ amount: params.data[4], output: 'currency', noAbbreviationBelow: 10000000000000000000 })}</span></div>
              <div><span style="color:#C7C9D1; font-weight:500;">Low:</span> <span style="color:#fff;">${formatNumber({ amount: params.data[3], output: 'currency', noAbbreviationBelow: 10000000000000000000 })}</span></div>
              <div><span style="color:#C7C9D1; font-weight:500;">Close:</span> <span style="color:#fff;">${formatNumber({ amount: params.data[2], output: 'currency', noAbbreviationBelow: 10000000000000000000 })}</span></div>
              <div style="font-size:10px; color:#9396A7;">${fullTime || params.name}</div>
            </div>
          `;
          }
          return '';
        },
      },
      xAxis: [
        {
          axisLabel: {
            textStyle: {
              color: '#ccc',
              fontSize: 11,
            },
            formatter: function (value: string, index: number) {
              // Use the timestamp from price_candlesticks to format based on timeRange
              if (candleData[index]) {
                const timestamp = candleData[index][0];
                return formatTimeLabelByRange(timestamp, timeRange);
              }
              return value;
            },
            interval: (index: number) => {
              const total = candleData.length;
              if (timeRange === '12h' || timeRange === '24h') {
                return index % Math.max(2, Math.floor(total / 10)) === 0;
              }
              if (timeRange === '3d' || timeRange === '7d') {
                return index % Math.max(3, Math.floor(total / 5)) === 0;
              }
              return index % Math.max(8, Math.floor(total / 11)) === 0;
            },
          },
          data: candleData.map((c) => formatTimeLabelByRange(c[0], timeRange)),
        },
      ],
      yAxis: [
        {
          type: 'category',
          data: liquidationData?.y_axis ?? [],
          axisLabel: {
            show: false,
            inside: false,
          },
          splitLine: {
            lineStyle: {
              type: 'dashed',
            },
          },
        },
        {
          type: 'value',
          min: y_axis_min,
          max: y_axis_max,
          splitLine: {
            show: false,
            lineStyle: {
              type: 'dashed',
            },
            lineStyleAuto: true,
          },
          axisLabel: {
            textStyle: {
              color: '#CCC',
              fontSize: 11,
            },
          },
        },
      ],
      visualMap: {
        hoverLink: false,
        seriesIndex: 0,
        min: liquidation_leverage_data_min,
        max: thresholdValue,
        textStyle: {
          color: '#FAFAFA',
          fontSize: 10,
        },
        text: [
          formatNumber({
            amount:
              liquidation_leverage_data.length > 0
                ? Math.max(
                    ...liquidation_leverage_data.map(
                      (item: number[]) => item[2],
                    ),
                  )
                : 0,
          }),
          0,
        ],
        calculable: false,
        handleIcon: 'none',
        inRange: {
          // color: ['#46035c', '#297090', '#1fa084', '#49c161', '#f2e805'],
          color: [
            '#0B1420',
            '#3D176D',
            '#4A2672',
            '#572560',
            '#6B2B58',
            '#7A325E',
            '#AD4B6A',
            '#D15E6B',
            '#E57D73',
            '#F1BE9C',
            '#FAF1BD',
          ],
        },
        top: '40px',
        itemHeight: (domRef.current?.clientHeight ?? 500) * 0.65,
      },
      series: [
        {
          name: 'Liquidation',
          type: 'heatmap',
          smooth: true,
          progressive: 0,
          large: true,
          data: filledHeatmapData,
          emphasis: {
            itemStyle: {
              borderColor: '#FFF',
              borderWidth: 1,
            },
          },
          showSymbol: false,
          itemStyle: {
            borderWidth: 0,
          },
        },
        {
          large: true,
          name: 'Supercharts',
          yAxisIndex: 1,
          label: {
            show: true,
          },
          type: 'candlestick',
          data: candleData.map((item) => [item[1], item[4], item[3], item[2]]),
          showSymbol: false,
          smooth: true,
          itemStyle: {
            color: '#00b578',
            color0: '#ff4d4f',
            borderColor: '#00b578',
            borderColor0: '#ff4d4f',
          },
        },
      ],
    };
    return merged;
  }, [
    liquidationData?.liquidation_leverage_data,
    liquidationData?.price_candlesticks,
    liquidationData?.y_axis,
    setThresholdValue,
    threshold,
    timeRange,
  ]);

  // echarts lifecycle
  useEffect(() => {
    const el = domRef.current;
    if (!el) return;
    let chart = chartRef.current;
    if (!chart) {
      chart = echarts.init(el, undefined, {
        renderer: 'canvas',
        width: containerWidth,
        height: containerHeight,
      });
      chartRef.current = chart;
    }
    try {
      chart.setOption(option, true);
    } catch (_err) {
      // re-init fallback
      try {
        chart.dispose();
      } catch (_) {}
      chart = echarts.init(el, undefined, {
        renderer: 'canvas',
        width: containerWidth,
        height: containerHeight,
      });
      chartRef.current = chart;
      chart.setOption(option, true);
    }
    chart.resize({ width: containerWidth, height: containerHeight });
    return () => {
      // keep instance until unmount cleanup below
    };
  }, [option, containerWidth, containerHeight]);

  useEffect(() => {
    return () => {
      if (chartRef.current) {
        try {
          chartRef.current.dispose();
        } catch (_) {}
        chartRef.current = null;
      }
    };
  }, []);

  // Threshold is always 0-1 (percentage), no need to calculate max

  return (
    <div
      className="relative"
      style={{
        width: containerWidth,
        height: containerHeight,
      }}
    >
      <div ref={domRef} className="h-full w-full" />
    </div>
  );
};

export default LiquidationHeatMap;
