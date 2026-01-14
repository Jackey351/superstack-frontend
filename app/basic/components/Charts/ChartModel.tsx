'use client';

import { SeriesDataItemType, PROTOCOL_LEGEND_ELEMENT_ID } from './types';
import { formatTickMarks } from './utils';
import { atom } from 'jotai';
import { useSetAtom } from 'jotai';
import {
  BarPrice,
  CrosshairMode,
  createChart,
  DeepPartial,
  IChartApi,
  ISeriesApi,
  LineStyle,
  Logical,
  TimeChartOptions,
} from 'lightweight-charts';
import { ReactElement, useEffect, useMemo, useRef, useState } from 'react';
import { cn } from '@/lib/utils';
import { v4 as uuidv4 } from 'uuid';

export const refitChartContentAtom = atom<(() => void) | undefined>(undefined);

export const DEFAULT_TOP_PRICE_SCALE_MARGIN = 0.32;
export const DEFAULT_BOTTOM_PRICE_SCALE_MARGIN = 0.15;

export interface ChartColors {
  accent1: string;
  neutral1: string;
  neutral2: string;
  surface1: string;
  surface2: string;
  surface3: string;
  statusSuccess: string;
  statusCritical: string;
}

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

interface ChartUtilParams<TDataType extends SeriesDataItemType> {
  locale?: string;
  colors?: Partial<ChartColors>;
  isLargeScreen?: boolean;
  onCrosshairMove?: (data: TDataType | undefined) => void;
}

interface ChartDataParams<TDataType extends SeriesDataItemType> {
  data: TDataType[];
  stale?: boolean;
}

export type ChartModelParams<TDataType extends SeriesDataItemType> =
  ChartUtilParams<TDataType> & ChartDataParams<TDataType>;

type ChartTooltipBodyComponent<TDataType extends SeriesDataItemType> =
  React.FunctionComponent<{
    data: TDataType;
  }>;

export type ChartHoverData<TDataType extends SeriesDataItemType> = {
  item: TDataType;
  x: number;
  y: number;
  logicalIndex: Logical;
};

function isBetween(num: number, lower: number, upper: number): boolean {
  return num > lower && num < upper;
}

/** Util for managing lightweight-charts' state outside of the React Lifecycle. */
export abstract class ChartModel<TDataType extends SeriesDataItemType> {
  protected api: IChartApi;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  protected abstract series: ISeriesApi<any>;
  protected data: TDataType[];
  protected chartDiv: HTMLDivElement;
  protected onCrosshairMove?: (
    data: TDataType | undefined,
    index: number | undefined,
  ) => void;
  private _hoverData?: ChartHoverData<TDataType> | undefined;
  private _lastTooltipWidth: number | null = null;

  public tooltipId = `chart-tooltip-${uuidv4()}`;

  /** Get current hover coordinates for custom marker rendering */
  public getHoverCoordinates(): { x: number; y: number } | null {
    if (!this._hoverData) {
      return null;
    }
    return {
      x: this._hoverData.x + this.api.priceScale('left').width(),
      y: this._hoverData.y,
    };
  }

  constructor(chartDiv: HTMLDivElement, params: ChartModelParams<TDataType>) {
    this.chartDiv = chartDiv;
    this.onCrosshairMove = params.onCrosshairMove;
    this.data = params.data;

    this.api = createChart(chartDiv);

    this.api.subscribeCrosshairMove((param) => {
      let newHoverData: ChartHoverData<TDataType> | undefined;
      const logical = param.logical;
      const x = param.point?.x;
      const y = param.point?.y;

      if (
        x !== undefined &&
        isBetween(x, 0, this.chartDiv.clientWidth) &&
        y !== undefined &&
        isBetween(y, 0, this.chartDiv.clientHeight) &&
        logical !== undefined
      ) {
        const item = param.seriesData.get(this.series) as TDataType | undefined;
        if (item) {
          newHoverData = { item, x, y, logicalIndex: logical };
        }
      }

      const prevHoverData = this._hoverData;
      if (
        newHoverData?.item.time !== prevHoverData?.item.time ||
        newHoverData?.logicalIndex !== prevHoverData?.logicalIndex ||
        newHoverData?.x !== prevHoverData?.x ||
        newHoverData?.y !== prevHoverData?.y
      ) {
        this._hoverData = newHoverData;
        this.onSeriesHover(newHoverData);
      }
    });
  }

  protected onSeriesHover(hoverData?: ChartHoverData<TDataType>) {
    this.onCrosshairMove?.(hoverData?.item, hoverData?.logicalIndex);

    if (!hoverData) {
      return;
    }

    const x = hoverData.x + this.api.priceScale('left').width() + 10;
    const deadzoneWidth = this._lastTooltipWidth
      ? Math.ceil(this._lastTooltipWidth)
      : 45;
    const xAdjusted = Math.min(x, this.api.paneSize().width - deadzoneWidth);

    const transformX = `calc(${xAdjusted}px)`;

    const y = hoverData.y;
    const flip = y <= 20 + 100;
    const extraOffset = y < 50 && hoverData.x < 100 ? 10 : 0;
    const yPx = y + (flip ? 1 : -1) * (20 + extraOffset);
    const yPct = flip ? '' : ' - 100%';
    const transformY = `calc(${yPx}px${yPct})`;

    const tooltip = document.getElementById(this.tooltipId);
    const legend = document.getElementById(PROTOCOL_LEGEND_ELEMENT_ID);

    if (tooltip) {
      tooltip.style.transform = `translate(${transformX}, ${transformY})`;

      const tooltipMeasurement = tooltip.getBoundingClientRect();
      this._lastTooltipWidth = tooltipMeasurement.width || null;
    }
    if (legend) {
      legend.style.left = `${x}px`;
      const heroWidth = 230;
      if (x < heroWidth) {
        legend.style.top = '80px';
      } else {
        legend.style.top = 'unset';
      }
      const transformOffset = 60;
      const maxXOffset = this.api.paneSize().width - 40;
      if (x < transformOffset) {
        legend.style.transform = `translateX(-${x - 4}%)`;
      } else if (x > maxXOffset) {
        legend.style.transform = `translateX(-${transformOffset + (x - maxXOffset)}%)`;
      } else {
        legend.style.transform = `translateX(-${transformOffset}%)`;
      }
    }
  }

  public updateOptions(
    params: ChartModelParams<TDataType>,
    nonDefaultChartOptions?: DeepPartial<TimeChartOptions>,
  ) {
    const {
      locale = 'en-US',
      colors = {},
      isLargeScreen = true,
      onCrosshairMove,
    } = params;
    this.onCrosshairMove = onCrosshairMove;

    const mergedColors = { ...defaultColors, ...colors };

    const defaultOptions: DeepPartial<TimeChartOptions> = {
      localization: {
        locale,
        priceFormatter: (price: BarPrice) => `$${Number(price).toFixed(2)}`,
      },
      autoSize: true,
      layout: {
        textColor: mergedColors.neutral2,
        background: { color: 'transparent' },
        attributionLogo: false,
      },
      timeScale: {
        tickMarkFormatter: formatTickMarks,
        borderVisible: false,
        ticksVisible: false,
        timeVisible: true,
        fixLeftEdge: true,
        fixRightEdge: true,
      },
      rightPriceScale: {
        visible: isLargeScreen,
        borderVisible: false,
        scaleMargins: {
          top: DEFAULT_TOP_PRICE_SCALE_MARGIN,
          bottom: DEFAULT_BOTTOM_PRICE_SCALE_MARGIN,
        },
        autoScale: true,
      },
      grid: {
        vertLines: {
          visible: false,
        },
        horzLines: {
          visible: false,
        },
      },
      crosshair: {
        horzLine: {
          visible: true,
          style: LineStyle.Solid,
          width: 1,
          color: mergedColors.surface3,
          labelVisible: false,
        },
        mode: CrosshairMode.Magnet,
        vertLine: {
          visible: true,
          style: LineStyle.Solid,
          width: 1,
          color: mergedColors.surface3,
          labelVisible: false,
        },
      },
      handleScroll: {
        horzTouchDrag: true,
        vertTouchDrag: false,
      },
    };

    this.api.applyOptions({ ...defaultOptions, ...nonDefaultChartOptions });
  }

  public fitContent() {
    this.api.timeScale().fitContent();
  }

  public remove() {
    this.api.remove();
  }
}

// Tooltip component
function ChartTooltip({
  id,
  children,
}: {
  id?: string;
  children: React.ReactNode;
}) {
  return (
    <div
      id={id}
      className="pointer-events-none absolute top-0 left-0 z-50 rounded-lg border border-slate-700 bg-slate-800 p-2 text-xs shadow-lg"
    >
      {children}
    </div>
  );
}

// Stale banner component
function StaleBanner() {
  return (
    <div className="absolute right-0 bottom-0 left-0 bg-yellow-500/20 px-2 py-1 text-center text-xs text-yellow-500">
      Data may be stale
    </div>
  );
}

/** Returns a div injected with a lightweight-chart, corresponding to the given Model and params */
export function Chart<
  TParamType extends ChartDataParams<TDataType>,
  TDataType extends SeriesDataItemType,
>({
  Model,
  TooltipBody,
  params,
  height,
  children,
  className,
  overrideColor,
}: {
  Model: new (
    chartDiv: HTMLDivElement,
    params: TParamType & ChartUtilParams<TDataType>,
  ) => ChartModel<TDataType>;
  TooltipBody?: ChartTooltipBodyComponent<TDataType>;
  params: TParamType;
  height?: number;
  children?: (crosshair?: TDataType) => ReactElement;
  className?: string;
  overrideColor?: string;
}) {
  const setRefitChartContent = useSetAtom(refitChartContentAtom);
  const [chartDivElement, setChartDivElement] = useState<HTMLDivElement | null>(
    null,
  );
  const [crosshairData, setCrosshairData] = useState<TDataType | undefined>(
    undefined,
  );

  const handleCrosshairMove = useMemo(
    () => (data: TDataType | undefined) => {
      setCrosshairData(data);
    },
    [],
  );

  const colors = useMemo(() => {
    return overrideColor
      ? { ...defaultColors, accent1: overrideColor }
      : defaultColors;
  }, [overrideColor]);

  const modelParams = useMemo(
    () => ({
      ...params,
      colors,
      locale: 'en-US',
      isLargeScreen: true,
      onCrosshairMove: handleCrosshairMove,
    }),
    [params, colors, handleCrosshairMove],
  );

  const chartModelRef = useRef<ChartModel<TDataType>>(undefined);

  useEffect(() => {
    if (chartDivElement && chartModelRef.current === undefined) {
      chartModelRef.current = new Model(chartDivElement, modelParams);
      setRefitChartContent(() => () => chartModelRef.current?.fitContent());
    }
  }, [Model, chartDivElement, modelParams, setRefitChartContent]);

  useEffect(() => {
    chartModelRef.current?.updateOptions(modelParams);
  }, [modelParams]);

  useEffect(() => {
    return () => {
      chartModelRef.current?.remove();
      chartModelRef.current = undefined;
      setRefitChartContent(undefined);
    };
  }, [setRefitChartContent]);

  return (
    <div
      className={cn('animate-in fade-in relative flex w-full', className)}
      style={{ height }}
    >
      <div
        ref={setChartDivElement}
        className="relative h-full w-full"
        style={{ height }}
      />

      {children && children(crosshairData)}
      {TooltipBody && crosshairData && (
        <ChartTooltip id={chartModelRef.current?.tooltipId}>
          <TooltipBody data={crosshairData} />
        </ChartTooltip>
      )}
      {params.stale && <StaleBanner />}
    </div>
  );
}
