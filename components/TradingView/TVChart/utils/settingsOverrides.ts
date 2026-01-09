import {
  LineStyle,
  StudyOverrides,
  WidgetOverrides,
} from '@/public/charting_library/charting_library';

export const settingsOverrides: Partial<WidgetOverrides> = {
  'mainSeriesProperties.style': 1,

  // Candles
  'mainSeriesProperties.candleStyle.upColor': '#00B874',
  'mainSeriesProperties.candleStyle.downColor': '#D9304D',
  'mainSeriesProperties.candleStyle.wickUpColor': '#00B874',
  'mainSeriesProperties.candleStyle.wickDownColor': '#D9304D',
  'mainSeriesProperties.candleStyle.borderUpColor': '#00B874',
  'mainSeriesProperties.candleStyle.borderDownColor': '#D9304D',

  // Bars
  'mainSeriesProperties.barStyle.upColor': '#00B874',
  'mainSeriesProperties.barStyle.downColor': '#D9304D',

  // Hollow candles
  'mainSeriesProperties.hollowCandleStyle.upColor': '#00B874',
  'mainSeriesProperties.hollowCandleStyle.downColor': '#D9304D',
  'mainSeriesProperties.hollowCandleStyle.borderUpColor': '#00B874',
  'mainSeriesProperties.hollowCandleStyle.borderDownColor': '#D9304D',

  // Line chart colors
  'mainSeriesProperties.line': LineStyle.Solid,
  'mainSeriesProperties.lineStyle.colorType': 'solid',
  'mainSeriesProperties.lineStyle.linewidth': 2,
  'mainSeriesProperties.lineStyle.color': '#007BFF',

  // Grid settings
  'paneProperties.vertGridProperties.color': '#FFFFFF0A',
  'paneProperties.horzGridProperties.color': '#FFFFFF0A',
  'paneProperties.topMargin': 30,

  // Background
  'paneProperties.background': '#14151B',
  'paneProperties.backgroundGradientStartColor': '#14151B',
  'paneProperties.backgroundGradientEndColor': '#14151B',

  // Separator
  'paneProperties.separatorColor': '#3B4250',
};

export const studiesOverrides: Partial<StudyOverrides> = {
  'volume.volume.color.0': '#D9304D',
  'volume.volume.color.1': '#00B874',
  'volume.volume.transparency': 50,
};
