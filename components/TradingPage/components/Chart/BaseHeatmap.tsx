import { formatNumber } from '@/components/DisplayNumber';
import BigNumber from 'bignumber.js';
import {
  EChartsOption,
  default as EChartsReact,
  default as ReactECharts,
} from 'echarts-for-react';
import numbro from 'numbro';
import { FC, useEffect, useMemo, useRef } from 'react';
import { useMeasure } from 'react-use';

const BaseHeatmap: FC<{
  bids: Array<{
    price: number;
    size: number;
  }>;
  asks?: Array<{
    price: number;
    size: number;
  }>;
  tooltipXLabel?: string;
  tooltipYLabel?: string;
  tooltipXUnit?: string;
  tooltipYUnit?: string;
  xValueMultiplier?: number;
  widthFactor?: number;
  heightFactor?: number;
}> = ({
  bids,
  asks,
  tooltipXLabel = 'Price',
  tooltipYLabel = 'Size',
  tooltipXUnit = '',
  tooltipYUnit = '',
  xValueMultiplier = 1,
  widthFactor = 1.1,
  heightFactor = 0.75,
}) => {
  const echartsRef = useRef<EChartsReact>(null);
  const [ref, { width, height }] = useMeasure<HTMLDivElement>();

  const options = useMemo<EChartsOption>(() => {
    const data = [bids];
    if (asks) {
      data.push(asks);
    }

    const markLinePosition =
      asks && asks[0] && bids[bids.length - 1]
        ? BigNumber(bids[bids.length - 1].price)
            .plus(asks[0].price)
            .div(2)
            .toNumber()
        : bids[bids.length - 1]?.price || 0;

    const allData = data.flat();
    const minPrice = Math.min(...allData.map((item) => item.price)) ?? 0;
    const maxPrice = Math.max(...allData.map((item) => item.price)) ?? 0;
    const minDistance = BigNumber(markLinePosition).minus(minPrice);
    const maxDistance = BigNumber(maxPrice).minus(markLinePosition);

    const expandedDistance = (
      minDistance.gt(maxDistance) ? minDistance : maxDistance
    ).multipliedBy(widthFactor);

    const expandedMin = BigNumber(markLinePosition)
      .minus(expandedDistance)
      .toNumber();
    const expandedMax = BigNumber(markLinePosition)
      .plus(expandedDistance)
      .toNumber();

    // record boundary points
    const boundaryPoints = new Set<string>();
    const series = data.map((segment, index) => {
      const color =
        data.length === 1 ? '#0092FF' : index === 0 ? '#17CF73' : '#D9304D';
      const segmentData = segment.map((item) => [item.price, item.size]);

      if (data.length !== 1 && index === 0 && segmentData.length > 0) {
        segmentData.unshift([expandedMin, segmentData[0][1]]);
        boundaryPoints.add(`${expandedMin},${segmentData[0][1]}`);
        const lastPrice = segmentData[segmentData.length - 1][0];
        segmentData.push([lastPrice, 0]);
      }
      if (data.length !== 1 && index === 1 && segmentData.length > 0) {
        const firstPrice = segmentData[0][0];
        segmentData.unshift([firstPrice, 0]);
        segmentData.push([expandedMax, segmentData[segmentData.length - 1][1]]);
        boundaryPoints.add(
          `${expandedMax},${segmentData[segmentData.length - 1][1]}`,
        );
      }

      return {
        type: 'line',
        step: data.length === 1 ? 'middle' : index === 0 ? 'start' : 'end',
        smooth: false,
        connectNulls: true,
        lineStyle: {
          width: 1,
          color,
        },
        itemStyle: {
          color,
        },
        symbol: 'none',
        showSymbol: false,
        areaStyle: {
          opacity: 0.1,
          color,
        },
        animation: true,
        animationDuration: 100,
        animationEasing: 'cubicInOut',
        data: segmentData,
        markLine: {
          data:
            index === 0 && data.flat().length > 0
              ? [{ xAxis: markLinePosition }]
              : [],
          symbol: 'none',
          lineStyle: {
            color: '#868686',
            width: 1,
          },
          precision: 8,
          label: {
            color: '#fff',
            formatter: () => {
              return BigNumber(markLinePosition / xValueMultiplier)
                .decimalPlaces(7)
                .toString();
            },
          },
          emphasis: {
            disabled: true,
          },
        },
      };
    });

    return {
      grid: {
        show: false,
        top: '5%',
        left: '0%',
        right: '0%',
        bottom: '1.5%',
        containLabel: true,
      },
      tooltip: {
        trigger: 'axis',
        show: true,
        axisPointer: {
          type: 'line',
          snap: true,
          axis: 'x',
        },
        borderWidth: 1,
        borderRadius: 8,
        padding: [12, 12],
        backgroundColor: 'hsl(0, 0%, 100%, 0.04)',
        borderColor: 'hsl(0, 0%, 100%, 0.04)',
        extraCssText: `
          backdrop-filter: blur(50px);
          -webkit-backdrop-filter: blur(50px);
        `,
        textStyle: {
          color: '#fff',
          fontFamily: 'var(--font-sans)',
          fontSize: 14,
        },
        formatter: (params: Array<{ data: [number, number] }>) => {
          let targetData = params[0]?.data;
          for (const param of params) {
            if (param.data[1] !== 0) {
              targetData = param.data;
              break;
            }
          }

          if (targetData) {
            // check if it is a boundary point
            const pointKey = `${targetData[0]},${targetData[1]}`;
            if (boundaryPoints.has(pointKey)) {
              return '';
            }

            if (targetData[1] === 0) {
              return '';
            }

            const x = formatNumber({
              amount: targetData[0] / xValueMultiplier,
              decimalsCount: targetData[0] / xValueMultiplier > 1 ? 2 : 4,
            });
            const y = formatNumber({
              amount: targetData[1],
              decimalsCount: targetData[1] > 1 ? 2 : 4,
            });
            const diff = BigNumber(targetData[0])
              .minus(markLinePosition)
              .div(markLinePosition)
              .times(100)
              .toNumber();
            const xUnit = tooltipXUnit ? `${tooltipXUnit}` : '';
            const yUnit = tooltipYUnit ? `${tooltipYUnit}` : '';
            return `
              <div class="flex flex-col gap-1 text-xs">
                <div class="text-white">
                  <span class="text-slate-500">${tooltipXLabel}:</span> ${xUnit}${x}
                </div>
                <div class="text-white">
                  <span class="text-slate-500">${tooltipYLabel}:</span> ${yUnit}${y}
                  <span class="${diff > 0 ? 'text-green-500' : 'text-red-500'}">
                    ${diff > 0 ? '+' : ''}${diff.toFixed(2)}%
                  </span>
                </div>
              </div>
            `;
          }
          return '';
        },
      },
      xAxis: [
        {
          type: 'value',
          min: 'dataMin',
          max: 'dataMax',
          boundaryGap: false,
          axisLine: { show: false },
          axisTick: { show: false },
          axisLabel: {
            show: true,
            color: '#fff',
            showMinLabel: false,
            formatter: (value: number) =>
              BigNumber(value / xValueMultiplier)
                .decimalPlaces(7)
                .toString(),
          },
          splitLine: { show: false },
        },
      ],
      yAxis: [
        {
          type: 'value',
          position: 'right',
          max: (value: { max: number }) => {
            return value.max / heightFactor;
          },
          axisLine: { show: false },
          axisTick: { show: false },
          axisLabel: {
            show: true,
            color: '#fff',
            fontFamily: 'monospace',
            formatter: (value: number) => {
              if (typeof value !== 'number') return '';
              try {
                return numbro(value)
                  .format({
                    thousandSeparated: true,
                    mantissa: 1,
                    average: true,
                  })
                  .padEnd(6, ' ');
              } catch {
                return '';
              }
            },
          },
          splitLine: { show: false },
        },
      ],
      animation: true,
      animationDuration: 100,
      animationEasing: 'cubicInOut',
      series,
    };
  }, [
    bids,
    asks,
    widthFactor,
    xValueMultiplier,
    tooltipXUnit,
    tooltipYUnit,
    tooltipXLabel,
    tooltipYLabel,
    heightFactor,
  ]);

  useEffect(() => {
    const resize = () => {
      if (echartsRef.current) {
        echartsRef.current.getEchartsInstance().resize();
      }
    };
    resize();
    window.addEventListener('resize', resize);
    return () => {
      window.removeEventListener('resize', resize);
    };
  }, [echartsRef]);

  return (
    <div ref={ref} className="absolute inset-0 h-full w-full overflow-hidden">
      <ReactECharts
        ref={echartsRef}
        option={options}
        notMerge={false}
        lazyUpdate={true}
        style={{ width, height, overflow: 'hidden' }}
      />
    </div>
  );
};

export default BaseHeatmap;
