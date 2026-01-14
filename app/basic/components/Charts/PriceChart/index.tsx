/* eslint-disable @typescript-eslint/no-explicit-any */
'use client';

import {
  Chart,
  ChartModel,
  ChartModelParams,
  ChartHoverData,
  ChartColors,
} from '../ChartModel';
import {
  RoundedCandleSeries,
  RoundedCandleSeriesOptions,
} from './RoundedCandlestickSeries/rounded-candles-series';
import { getCandlestickPriceBounds } from './utils';
import { PriceChartType } from '../utils';
import {
  AreaData,
  AreaSeries,
  AreaSeriesPartialOptions,
  BarPrice,
  CandlestickData,
  IPriceLine,
  ISeriesApi,
  LineStyle,
  LineType,
  PriceLineOptions,
  UTCTimestamp,
} from 'lightweight-charts';
import { useMemo } from 'react';
import { cn } from '@/lib/utils';
import numbro from 'numbro';

export type PriceChartData = CandlestickData<UTCTimestamp> &
  AreaData<UTCTimestamp>;

interface PriceChartModelParams extends ChartModelParams<PriceChartData> {
  type: PriceChartType;
  hideYAxis?: boolean;
  yAxisFormatter?: (price: number) => string;
}

const LOW_PRICE_RANGE_THRESHOLD = 0.2;
const LOW_PRICE_RANGE_SCALE_FACTOR = 1000000000;

const defaultColors: ChartColors = {
  accent1: '#0092FF',
  neutral1: '#f1f5f9',
  neutral2: '#94a3b8',
  surface1: '#0f172a',
  surface2: '#1e293b',
  surface3: '#334155',
  statusSuccess: '#22c55e',
  statusCritical: '#ef4444',
};

export class PriceChartModel extends ChartModel<PriceChartData> {
  protected series: ISeriesApi<any>;
  private originalData: PriceChartData[];
  private lowPriceRangeScaleFactor = 1;
  private type: PriceChartType;
  private minPriceLine: IPriceLine | undefined;
  private maxPriceLine: IPriceLine | undefined;
  private priceLineOptions: Partial<PriceLineOptions> | undefined;
  private min: number;
  private max: number;

  getLastPointCoordinates(): { x: number; y: number } | null {
    if (this.type === PriceChartType.CANDLESTICK) {
      return null;
    }

    if (this.data.length === 0) {
      return null;
    }

    const lastDataPoint = this.data[this.data.length - 1];
    const xCoordinate = this.api
      .timeScale()
      .timeToCoordinate(lastDataPoint.time);
    const yCoordinate = this.series.priceToCoordinate(
      (lastDataPoint as AreaData<UTCTimestamp>).value,
    );

    if (xCoordinate == null || yCoordinate == null) {
      return null;
    }

    return {
      x: Number(xCoordinate) + this.api.priceScale('left').width(),
      y: Number(yCoordinate),
    };
  }

  override getHoverCoordinates(): { x: number; y: number } | null {
    if (this.type === PriceChartType.CANDLESTICK) {
      return null;
    }

    const hoverData = (this as any)._hoverData;
    if (!hoverData || !hoverData.item) {
      return null;
    }

    const xCoordinate = this.api
      .timeScale()
      .timeToCoordinate(hoverData.item.time);
    const yCoordinate = this.series.priceToCoordinate(
      (hoverData.item as AreaData<UTCTimestamp>).value,
    );

    if (xCoordinate == null || yCoordinate == null) {
      return null;
    }

    return {
      x: Number(xCoordinate) + this.api.priceScale('left').width(),
      y: Number(yCoordinate),
    };
  }

  constructor(chartDiv: HTMLDivElement, params: PriceChartModelParams) {
    super(chartDiv, params);
    this.originalData = this.data;

    const { adjustedData, lowPriceRangeScaleFactor, min, max } =
      PriceChartModel.getAdjustedPrices(params.data);
    this.data = adjustedData;
    this.lowPriceRangeScaleFactor = lowPriceRangeScaleFactor;
    this.min = min;
    this.max = max;

    this.type = params.type;

    this.series =
      this.type === PriceChartType.LINE
        ? this.api.addSeries(AreaSeries)
        : this.api.addSeries(new RoundedCandleSeries() as any);
    this.series.setData(this.data);
    this.updateOptions(params);
    this.fitContent();
  }

  private static applyPriceScaleFactor(
    data: PriceChartData,
    scaleFactor: number,
  ): PriceChartData {
    return {
      time: data.time,
      value: (data.value || data.close) * scaleFactor,
      open: data.open * scaleFactor,
      close: data.close * scaleFactor,
      high: data.high * scaleFactor,
      low: data.low * scaleFactor,
    };
  }

  private static getAdjustedPrices(data: PriceChartData[]) {
    let lowPriceRangeScaleFactor = 1;
    let adjustedData = data;
    let { min, max } = getCandlestickPriceBounds(data);

    if (max - min < LOW_PRICE_RANGE_THRESHOLD) {
      lowPriceRangeScaleFactor = LOW_PRICE_RANGE_SCALE_FACTOR;
      adjustedData = data.map((point) =>
        this.applyPriceScaleFactor(point, lowPriceRangeScaleFactor),
      );
      min = min * lowPriceRangeScaleFactor;
      max = max * lowPriceRangeScaleFactor;
    }

    return { adjustedData, lowPriceRangeScaleFactor, min, max };
  }

  updateOptions(params: PriceChartModelParams) {
    const {
      data,
      colors = {},
      type,
      locale = 'en-US',
      hideYAxis,
      yAxisFormatter,
    } = params;

    const mergedColors = { ...defaultColors, ...colors };

    super.updateOptions(params, {
      localization: {
        locale,
        priceFormatter: (price: BarPrice) => {
          const originalPrice = Number(price) / this.lowPriceRangeScaleFactor;

          if (yAxisFormatter) {
            return yAxisFormatter(originalPrice);
          }

          return formatPrice(originalPrice);
        },
      },
      rightPriceScale: {
        borderVisible: false,
        ...(hideYAxis && { visible: false, minimumWidth: 0 }),
      },
    });

    if (this.type !== type) {
      this.type = params.type;
      this.api.removeSeries(this.series);

      if (this.type === PriceChartType.CANDLESTICK) {
        this.series = this.api.addSeries(new RoundedCandleSeries() as any);
      } else {
        this.series = this.api.addSeries(AreaSeries);
      }
      this.series.setData(this.data);
    }

    if (this.originalData !== data) {
      this.originalData = data;
      const { adjustedData, lowPriceRangeScaleFactor, min, max } =
        PriceChartModel.getAdjustedPrices(data);
      this.data = adjustedData;
      this.lowPriceRangeScaleFactor = lowPriceRangeScaleFactor;
      this.min = min;
      this.max = max;

      this.series.setData(this.data);
      this.fitContent();
    }

    const lineColor = mergedColors.accent1;

    this.series.applyOptions({
      priceLineVisible: false,
      lastValueVisible: false,

      // Line-specific options:
      lineType: data.length < 20 ? LineType.WithSteps : LineType.Curved,
      lineWidth: 2,
      lineColor,
      topColor: lineColor,
      bottomColor: 'rgba(0, 146, 255, 0)',
      crosshairMarkerRadius: 0,

      // Candlestick-specific options:
      upColor: mergedColors.statusSuccess,
      wickUpColor: mergedColors.statusSuccess,
      downColor: mergedColors.statusCritical,
      wickDownColor: mergedColors.statusCritical,
      borderVisible: false,
    } as Partial<RoundedCandleSeriesOptions> & AreaSeriesPartialOptions);

    this.priceLineOptions = {
      color: mergedColors.surface3,
      lineWidth: 2,
      lineStyle: LineStyle.Dashed,
      axisLabelColor: mergedColors.surface3,
      axisLabelTextColor: mergedColors.neutral1,
    };
    this.minPriceLine?.applyOptions({
      price: this.min,
      ...this.priceLineOptions,
    });
    this.maxPriceLine?.applyOptions({
      price: this.max,
      ...this.priceLineOptions,
    });
  }

  override onSeriesHover(hoverData?: ChartHoverData<CandlestickData>) {
    if (hoverData) {
      const originalItem = this.originalData[hoverData.logicalIndex];
      const updatedHoverData = { ...hoverData, item: originalItem };
      super.onSeriesHover(updatedHoverData);
    } else {
      super.onSeriesHover(undefined);
    }

    if (hoverData === undefined) {
      if (this.minPriceLine && this.maxPriceLine) {
        this.series.removePriceLine(this.minPriceLine);
        this.series.removePriceLine(this.maxPriceLine);
        this.minPriceLine = undefined;
        this.maxPriceLine = undefined;
      }
    } else if (
      !this.minPriceLine &&
      !this.maxPriceLine &&
      this.min &&
      this.max
    ) {
      this.minPriceLine = this.series.createPriceLine({
        price: this.min,
        ...this.priceLineOptions,
      });
      this.maxPriceLine = this.series.createPriceLine({
        price: this.max,
        ...this.priceLineOptions,
      });
    }
  }
}

function formatPrice(price: number): string {
  if (price === 0) return '$0.00';
  if (price < 0.01) {
    return numbro(price).format({
      prefix: '$',
      mantissa: 6,
      trimMantissa: true,
    });
  }
  if (price < 1) {
    return numbro(price).format({
      prefix: '$',
      mantissa: 4,
      trimMantissa: true,
    });
  }
  return numbro(price).format({
    prefix: '$',
    mantissa: 2,
    thousandSeparated: true,
  });
}

function calculateDelta(startingPrice: number, endingPrice: number): number {
  if (startingPrice === 0) return 0;
  return ((endingPrice - startingPrice) / startingPrice) * 100;
}

interface PriceChartDeltaProps {
  startingPrice: number;
  endingPrice: number;
  pricePercentChange?: number;
  isHovering?: boolean;
}

export function PriceChartDelta({
  startingPrice,
  endingPrice,
  pricePercentChange,
  isHovering = false,
}: PriceChartDeltaProps) {
  const calculatedDelta = calculateDelta(startingPrice, endingPrice);
  const delta =
    !isHovering && pricePercentChange !== undefined
      ? pricePercentChange
      : calculatedDelta;

  const formattedDelta = useMemo(() => {
    return delta !== undefined
      ? `${delta >= 0 ? '+' : ''}${delta.toFixed(2)}%`
      : '-';
  }, [delta]);

  const isPositive = delta >= 0;

  return (
    <span
      className={cn(
        'flex items-center gap-1 text-sm',
        isPositive ? 'text-green-400' : 'text-red-400',
      )}
    >
      <span
        className={cn(
          'inline-block h-0 w-0 border-x-4 border-x-transparent',
          isPositive
            ? 'border-b-4 border-b-green-400'
            : 'border-t-4 border-t-red-400',
        )}
      />
      {formattedDelta}
    </span>
  );
}

// Chart Header component
interface ChartHeaderProps {
  value?: number;
  time?: UTCTimestamp;
  additionalFields?: React.ReactNode;
}

function ChartHeader({ value, time, additionalFields }: ChartHeaderProps) {
  const formattedTime = useMemo(() => {
    if (!time) return null;
    const date = new Date(time * 1000);
    return date.toLocaleString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
    });
  }, [time]);

  return (
    <div className="pointer-events-none absolute top-0 left-0 z-10 flex w-full flex-col gap-1">
      <div className="text-2xl font-semibold text-slate-50">
        {value !== undefined ? formatPrice(value) : '-'}
      </div>
      <div className="flex items-center gap-2 text-sm text-slate-400">
        {additionalFields}
        {formattedTime && <span>{formattedTime}</span>}
      </div>
    </div>
  );
}

// Candlestick Tooltip
function CandlestickTooltip({ data }: { data: PriceChartData }) {
  return (
    <div className="flex flex-col gap-1 text-xs text-slate-300">
      <div className="flex justify-between gap-4">
        <span>Open</span>
        <span>{formatPrice(data.open)}</span>
      </div>
      <div className="flex justify-between gap-4">
        <span>High</span>
        <span>{formatPrice(data.high)}</span>
      </div>
      <div className="flex justify-between gap-4">
        <span>Low</span>
        <span>{formatPrice(data.low)}</span>
      </div>
      <div className="flex justify-between gap-4">
        <span>Close</span>
        <span>{formatPrice(data.close)}</span>
      </div>
    </div>
  );
}

interface PriceChartProps {
  type: PriceChartType;
  height: number;
  data: PriceChartData[];
  stale?: boolean;
  pricePercentChange?: number;
  overrideColor?: string;
  hideYAxis?: boolean;
  yAxisFormatter?: (price: number) => string;
}

export function PriceChart({
  data,
  height,
  type,
  stale = false,
  pricePercentChange,
  overrideColor,
  hideYAxis,
  yAxisFormatter,
}: PriceChartProps) {
  const startingPrice = data[0];
  const lastPrice = data[data.length - 1];

  return (
    <Chart
      Model={PriceChartModel}
      params={useMemo(
        () => ({ data, type, stale, hideYAxis, yAxisFormatter }),
        [data, stale, type, hideYAxis, yAxisFormatter],
      )}
      height={height}
      overrideColor={overrideColor}
      TooltipBody={
        type === PriceChartType.CANDLESTICK ? CandlestickTooltip : undefined
      }
    >
      {(crosshairData) => {
        const headerValue = crosshairData
          ? crosshairData.value
          : lastPrice?.value;

        return (
          <ChartHeader
            value={headerValue}
            additionalFields={
              <PriceChartDelta
                startingPrice={startingPrice?.close ?? 0}
                endingPrice={(crosshairData ?? lastPrice)?.close ?? 0}
                pricePercentChange={pricePercentChange}
                isHovering={!!crosshairData}
              />
            }
            time={crosshairData?.time}
          />
        );
      }}
    </Chart>
  );
}
