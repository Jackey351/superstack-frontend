import ReactECharts, { EChartsOption } from 'echarts-for-react';
import { CSSProperties, FC, useMemo, useState } from 'react';
import { cn } from '@/lib/utils';
import dayjs from 'dayjs';
import * as echarts from 'echarts';
import DisplayNumber from '@/components/DisplayNumber';
import { RowSkeleton } from '@/components/TradingPage/components/DetailsInfo/components/Row';
import PolygonFilledIcon from '@/public/PolygonFilled.svg';

const DateFormat = 'MM/DD/YYYY, HH:mm:ss A';

export const BasePnlChart: FC<{
  className?: string;
  data: [number, number, number, number][]; // [timestamp, pnl, cumulativePnl, percentage]
  loading?: boolean;
  showHeader?: boolean;
  wallet?: unknown;
  notMerge?: boolean;
  lazyUpdate?: boolean;
  style?: CSSProperties;
  isVault?: boolean;
}> = ({
  className,
  data,
  loading = false,
  showHeader = true,
  wallet,
  notMerge = true,
  lazyUpdate = true,
  style,
  isVault = false,
}) => {
  const [hoveredData, setHoveredData] = useState<{
    value: number;
    time: string;
  } | null>(null);

  const aggregatedData = useMemo(
    () =>
      data.map((item) => ({
        time: dayjs.unix(item[0]).format(DateFormat),
        value: item[1],
        cumulativeValue: item[2],
      })),
    [data],
  );

  const barOptions = useMemo<EChartsOption>(() => {
    return {
      grid: {
        show: false,
        top: '5%',
        left: '0%',
        right: '0%',
        bottom: '5%',
        containLabel: false,
      },
      tooltip: {
        trigger: 'axis',
        show: true,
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
          params: Array<{
            value: number;
            name: string;
            data: {
              value: number;
              percentage?: number;
            };
          }>,
        ) => {
          const d = params[0];
          if (d) {
            const value = d.value;
            const time = d.name;
            setHoveredData({ value, time });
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
      xAxis: {
        type: 'category',
        data: aggregatedData.map((item) => item.time),
        axisTick: { show: false },
        axisLabel: { show: false },
        splitLine: { show: false },
        axisLine: { show: false },
      },
      yAxis: {
        type: 'value',
        axisTick: { show: false },
        axisLabel: { show: false },
        splitLine: { show: false },
        axisLine: { show: false },
      },
      series: [
        {
          type: 'bar',
          data: aggregatedData.map((item) => ({
            value: item.value,
            itemStyle: {
              color: new echarts.graphic.LinearGradient(0, 0, 0, 1, [
                {
                  offset: 0,
                  color:
                    item.value >= 0
                      ? 'rgba(23, 207, 115, 1)'
                      : 'rgba(255, 87, 101, 0.80)',
                },
                {
                  offset: 1,
                  color:
                    item.value >= 0
                      ? 'rgba(23, 207, 115, 0.8)'
                      : 'rgba(255, 87, 101, 1)',
                },
              ]),
            },
          })),
          barMaxWidth: '100%',
          barCategoryGap: '1px',
          itemStyle: { opacity: 1 },
          animation: false,
        },
      ],
    };
  }, [aggregatedData]);

  // Calculate display values
  const displayValue = useMemo(() => {
    return hoveredData?.value ?? (data[data.length - 1]?.[2] || 0); // Use cumulativePnl for display
  }, [hoveredData, data]);

  const displayPercentage = useMemo(() => {
    // If hovered, don't show percentage
    return hoveredData ? undefined : data[data.length - 1]?.[3] || 0;
  }, [hoveredData, data]);

  const displayTime = hoveredData?.time;
  const isZero = displayValue === 0;

  return (
    <div
      className={cn('relative flex w-full flex-1 flex-col gap-4', className)}
    >
      {showHeader && (
        <div className="mt-3 px-4 pb-4">
          {loading && !!wallet ? (
            <RowSkeleton className="h-6" />
          ) : (
            <div className={cn('flex h-6 flex-row gap-2', 'items-center')}>
              {!wallet && !isVault ? (
                ''
              ) : (
                <div className="flex items-center gap-3">
                  <DisplayNumber
                    amount={displayValue}
                    colored
                    trimMantissa={false}
                    className={cn(
                      'font-mono text-[17px] sm:text-[19px]',
                      isZero && 'text-slate-500',
                    )}
                    prefix="$"
                    showSign={true}
                  />
                  {displayPercentage !== undefined &&
                    isFinite(displayPercentage) && (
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
                    )}
                </div>
              )}
              {displayTime && (
                <div className="text-xs text-slate-500">{displayTime}</div>
              )}
            </div>
          )}
        </div>
      )}
      <div className="flex h-full w-full items-center justify-center">
        <div
          className="h-full w-full"
          onMouseLeave={() => {
            setHoveredData(null);
          }}
        >
          {aggregatedData.length === 0 && (
            <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
              {/* the user requested a bg-white-100 line in the middle */}
              <div className="bg-white-100 h-px w-full" />
            </div>
          )}

          <ReactECharts
            option={barOptions}
            notMerge={notMerge}
            lazyUpdate={lazyUpdate}
            style={{ width: '100%', height: '100%', ...style }}
          />
        </div>
      </div>
    </div>
  );
};
