import {
  ChartingLibraryWidgetOptions,
  Overrides,
  ResolutionString,
} from '@/public/charting_library/charting_library';
import { settingsOverrides, studiesOverrides } from './settingsOverrides';
import { mapToTradingViewSupportedTimezone } from '@/components/TradingView/datafeed/mapToTradingViewSupportedTimezone';

const userTimezone = Intl.DateTimeFormat().resolvedOptions().timeZone;
const mappedTimezone = mapToTradingViewSupportedTimezone(userTimezone);

export const baseWidgetOptions: Pick<
  ChartingLibraryWidgetOptions,
  | 'overrides'
  | 'autosize'
  | 'timezone'
  | 'theme'
  | 'custom_css_url'
  | 'settings_overrides'
  | 'studies_overrides'
  | 'loading_screen'
  | 'toolbar_bg'
  | 'favorites'
  | 'locale'
  | 'library_path'
  | 'enabled_features'
  | 'disabled_features'
> = {
  autosize: true,
  timezone: mappedTimezone,
  theme: 'dark',
  custom_css_url: '/tradingview/style.css',
  overrides: {
    ...(settingsOverrides as Overrides),
  },
  settings_overrides: settingsOverrides as Overrides,
  studies_overrides: studiesOverrides as Overrides,
  loading_screen: {
    backgroundColor: '#111217',
    foregroundColor: '#007BFF',
  },
  toolbar_bg: '#111217',
  favorites: {
    intervals: [] as ResolutionString[],
    chartTypes: ['Line', 'Candles'],
  },
  locale: 'en',
  library_path: '/charting_library/charting_library/',
  enabled_features: [
    'left_toolbar',
    'hide_left_toolbar_by_default',
    'seconds_resolution',
  ],
  disabled_features: [
    'header_symbol_search',
    'header_compare',
    'header_saveload',
  ],
};
