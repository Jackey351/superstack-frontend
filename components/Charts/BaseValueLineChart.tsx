import dayjs from 'dayjs';
import * as echarts from 'echarts';
import ReactECharts, { EChartsOption } from 'echarts-for-react';
import { FC, useMemo } from 'react';

export interface BaseValueLinePoint extends Array<number> {
  0: number; // timestamp (ms)
  1: number; // value
  2: number; // percentage change relative to baseline
}

export const BaseValueLineChart: FC<{
  data: BaseValueLinePoint[];
  hoveredIndex: number | null;
  isUpdating: boolean;
  onHover: (payload: {
    value: number;
    time: string;
    percentage: number;
    index: number;
  }) => void;
  dateFormat?: string;
  style?: React.CSSProperties;
}> = ({
  data,
  hoveredIndex,
  isUpdating,
  onHover,
  dateFormat = 'MM/DD/YYYY, HH:mm:ss A',
  style,
}) => {
  const option = useMemo<EChartsOption>(() => {
    const segments = [...data];
    const leftData =
      hoveredIndex !== null ? segments.slice(0, hoveredIndex + 1) : segments;

    return {
      grid: {
        show: false,
        top: '0%',
        left: '0%',
        right: '0%',
        bottom: '0%',
        containLabel: false,
      },
      tooltip: {
        trigger: 'axis',
        show: !isUpdating,
        padding: 0,
        borderWidth: 0,
        borderRadius: 4,
        backgroundColor: 'rgba(34, 35, 38, 1)',
        formatter: (
          params: Array<{ data: BaseValueLinePoint; dataIndex: number }>,
        ) => {
          if (isUpdating) return '';

          const datum = params[0]?.data;
          const dataIndex = params[0]?.dataIndex;

          if (datum && typeof dataIndex === 'number') {
            const value = datum[1];
            const percentage = datum[2];
            const time = dayjs(datum[0]).format(dateFormat);
            onHover({ value, time, percentage, index: dataIndex });

            return `
              <div class="hidden flex-col gap-1 text-xs p-2">
                <div class="text-slate-50">$${value.toFixed(6)}</div>
                <div class="text-slate-500">${time}</div>
              </div>
            `;
          }
          return '';
        },
      },
      xAxis: [
        {
          type: 'time',
          boundaryGap: false,
          axisTick: { show: false },
          axisLabel: { show: false },
          splitLine: { show: false },
          animation: true,
        },
      ],
      yAxis: [
        {
          type: 'value',
          axisTick: { show: false },
          axisLabel: { show: false },
          splitLine: { show: false },
          min: ({ min }: { min: number; max: number }) => min * 0.9,
          max: ({ max }: { min: number; max: number }) => max * 1.1,
          animation: false,
        },
      ],
      series: [
        {
          id: 'default-series',
          type: 'line',
          connectNulls: true,
          lineStyle: {
            width: 2,
            color: '#0092FF',
            opacity: 0.2,
          },
          itemStyle: {
            color: '#0092FF',
            opacity: 0.2,
          },
          showSymbol: false,
          areaStyle: {
            color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
              {
                offset: 0,
                color: 'rgba(0, 146, 255, 0.01)',
              },
              {
                offset: 1,
                color: 'rgba(23, 207, 115, 0)',
              },
            ]),
          },
          emphasis: { focus: 'none' },
          data: segments,
          animation: false,
        },
        {
          id: 'left-series',
          type: 'line',
          connectNulls: true,
          lineStyle: {
            width: 2,
            color: '#0092FF',
          },
          itemStyle: {
            color: '#0092FF',
          },
          showSymbol: false,
          areaStyle: {
            opacity: 1,
            color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
              {
                offset: 0,
                color: 'rgba(0, 146, 255, 0.05)',
              },
              {
                offset: 1,
                color: 'rgba(23, 207, 115, 0)',
              },
            ]),
          },
          emphasis: { focus: 'none' },
          data: leftData,
          animation: false,
        },
      ],
    };
  }, [data, hoveredIndex, isUpdating, dateFormat, onHover]);

  return (
    <ReactECharts
      option={option}
      notMerge={false}
      lazyUpdate={false}
      style={style ?? { width: '100%', height: '100%' }}
    />
  );
};

export default BaseValueLineChart;
