import ReactECharts, { EChartsOption } from 'echarts-for-react';
import { CSSProperties, FC, useMemo, useState } from 'react';
import { cn } from '@/lib/utils';
import dayjs from 'dayjs';
import * as echarts from 'echarts';
import DisplayNumber from '@/components/DisplayNumber';
import { RowSkeleton } from '@/components/TradingPage/components/DetailsInfo/components/Row';
import PolygonFilledIcon from '@/public/PolygonFilled.svg';

export const BaseLineChart: FC<{
  className?: string;
  dateFormat?: string;
  currentData?: [number, number, number] | [number, number];
  data: [number, number, number][] | [number, number][]; // [timestamp, value, percentage] or [timestamp, value]
  isUpdating?: boolean;
  loading?: boolean;
  showHeader?: boolean;
  notMerge?: boolean;
  lazyUpdate?: boolean;
  style?: CSSProperties;
  type:
    | 'walletAccountValue'
    | 'vaultAccountValue'
    | 'apy'
    | 'tvl'
    | 'fundingRate';
}> = ({
  type,
  className,
  currentData,
  data,
  dateFormat = 'MM/DD/YYYY, HH:mm:ss A',
  isUpdating = false,
  loading = false,
  showHeader = true,
  notMerge = false,
  lazyUpdate = false,
  style,
}) => {
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);
  const [hoveredData, setHoveredData] = useState<{
    value: number;
    time: string;
  } | null>(null);

  // detect whether every data point has value === 0 and (if present) percentage === 0
  const isEmpty = useMemo(() => {
    if (!data || data.length === 0) return true;
    return data.every((d) => d[1] === 0 && d[2] === 0);
  }, [data]);

  const lineOptions = useMemo<EChartsOption>(() => {
    const segments = [...data];
    const leftData =
      hoveredIndex !== null ? segments.slice(0, hoveredIndex + 1) : segments;

    return {
      grid: {
        show: false,
        top: 4,
        left: 2,
        right: 2,
        bottom: 4,
        containLabel: false,
      },
      tooltip: {
        trigger: 'axis',
        show: !isUpdating,
        padding: 0,
        borderWidth: 0,
        borderRadius: 4,
        backgroundColor: 'rgba(34, 35, 38, 1)',
        axisPointer: {
          type: 'line',
          lineStyle: {
            color: 'rgba(255, 255, 255, 0.2)',
            type: 'dashed',
          },
        },
        formatter: (
          params: Array<{ data: [number, number, number]; dataIndex: number }>,
        ) => {
          if (isUpdating) return '';
          const d = params[0]?.data;
          const dataIndex = params[0]?.dataIndex;

          if (d && typeof dataIndex === 'number') {
            const value = d[1];
            const time = dayjs(d[0]).format(dateFormat);
            setHoveredData({ value, time });
            // setHoveredIndex(dataIndex);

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
          axisLine: { show: false },
          splitLine: { show: false },
          animation: true,
        },
      ],
      yAxis: [
        {
          type: 'value',
          axisTick: { show: false },
          axisLabel: { show: false },
          axisLine: { show: false },
          splitLine: { show: false },
          min: 'dataMin',
          max: 'dataMax',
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
              { offset: 0, color: 'rgba(0, 146, 255, 0.01)' },
              { offset: 1, color: 'rgba(23, 207, 115, 0)' },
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
          itemStyle: { color: '#0092FF' },
          showSymbol: false,
          areaStyle: {
            opacity: 1,
            color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
              { offset: 0, color: 'rgba(0, 146, 255, 0.05)' },
              { offset: 1, color: 'rgba(23, 207, 115, 0)' },
            ]),
          },
          emphasis: { focus: 'none' },
          data: leftData,
          animation: false,
        },
      ],
    };
  }, [data, dateFormat, hoveredIndex, isUpdating]);

  // Calculate display values
  const displayValue = useMemo(() => {
    return (
      hoveredData?.value ??
      currentData?.[1] ??
      (data[data.length - 1]?.[1] || 0)
    );
  }, [hoveredData?.value, currentData, data]);

  const displayPercentage = useMemo(() => {
    // If hovered, don't show percentage
    return hoveredData
      ? undefined
      : (currentData?.[2] ?? (data[data.length - 1]?.[2] || 0));
  }, [hoveredData, currentData, data]);

  const displayTime = hoveredData?.time;
  const isZero = displayValue === 0;

  return (
    <div
      className={cn('relative flex w-full flex-1 flex-col gap-4', className)}
    >
      {showHeader && (
        <div className="mt-3 px-4 pb-4">
          {loading ? (
            <RowSkeleton className="h-6" />
          ) : (
            <div className="flex flex-col gap-1">
              <div className={cn('flex h-6 flex-row gap-2', 'items-center')}>
                {
                  <div className="flex items-center gap-3">
                    <DisplayNumber
                      amount={displayValue}
                      colored
                      trimMantissa={false}
                      className={cn(
                        'font-mono text-[17px] sm:text-[19px]',
                        'text-slate-50',
                        isZero && 'text-slate-500',
                      )}
                      {...{
                        prefix: ['apy', 'fundingRate'].includes(type)
                          ? undefined
                          : '$',
                        suffix: ['apy', 'fundingRate'].includes(type)
                          ? '%'
                          : undefined,
                      }}
                      showSign={false}
                    />
                    {displayPercentage !== undefined &&
                      !['apy', 'tvl', 'fundingRate'].includes(type) && (
                        <div className="flex justify-end gap-1">
                          <DisplayNumber
                            className={cn(
                              'flex items-center gap-1 font-mono text-[11px]',
                              isZero && 'text-slate-500',
                            )}
                            trimMantissa={false}
                            amount={displayPercentage * 100}
                            suffix="%"
                            colored
                            prefix={
                              <PolygonFilledIcon
                                className={cn(
                                  'h-2 w-2',
                                  displayPercentage > 0
                                    ? 'text-green-400'
                                    : displayPercentage < 0
                                      ? 'rotate-180 text-red-400'
                                      : 'hidden',
                                )}
                              />
                            }
                          />
                        </div>
                      )}
                  </div>
                }
                {displayTime && (
                  <div className="text-xs text-slate-500">{displayTime}</div>
                )}
              </div>
            </div>
          )}
        </div>
      )}
      <div className="mt-auto flex h-full w-full items-center justify-center">
        <div
          className="h-full w-full"
          onMouseLeave={() => {
            setHoveredData(null);
            setHoveredIndex(null);
          }}
        >
          {isEmpty && (
            <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
              <div className="bg-white-100 h-px w-full" />
            </div>
          )}

          {!isEmpty && (
            <ReactECharts
              option={lineOptions}
              notMerge={notMerge}
              lazyUpdate={lazyUpdate}
              style={{ width: '100%', height: '100%', ...style }}
            />
          )}
        </div>
      </div>
    </div>
  );
};
