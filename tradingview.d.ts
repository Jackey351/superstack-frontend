import { ChartingLibraryWidgetConstructor } from './public/charting_library/charting_library';

declare global {
  interface Window {
    TradingView: {
      widget: ChartingLibraryWidgetConstructor;
    };
  }
}
