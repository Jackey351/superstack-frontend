import { HyperCoreDatefeed } from '@/components/TradingView/datafeed/HyperCoreDatefeed';
import { PerpsDatefeed } from '@/components/TradingView/datafeed/PerpsDatafeed';
import { SpotDatefeed } from '@/components/TradingView/datafeed/SpotDatefeed';
import { IChartingLibraryWidget } from '@/public/charting_library/charting_library';

export interface ITradingViewChartSettings {
  currency: 'sol' | 'usd';
  type: 'mcap' | 'price';
  defaultInterval: string;
  hlDefaultInterval: string;
}

export interface ITradingViewChartContext {
  settings: ITradingViewChartSettings;
  setSettings: (settings: Partial<ITradingViewChartSettings>) => void;
  widget: IChartingLibraryWidget | null;
  setWidget: (widget: IChartingLibraryWidget | null) => void;
  datafeed: SpotDatefeed | HyperCoreDatefeed | PerpsDatefeed | undefined;
  setDatafeed: (
    datafeed: SpotDatefeed | HyperCoreDatefeed | PerpsDatefeed | undefined,
  ) => void;
  tvContainerRef: React.RefObject<HTMLDivElement | null>;
  tvRef: React.RefObject<HTMLDivElement | null>;
  isLoading: boolean;
  setIsLoading: (isLoading: boolean) => void;
  settingsRef: React.RefObject<ITradingViewChartSettings | undefined>;
}

export const defaultTradingViewChartContext: ITradingViewChartContext = {
  settings: {
    currency: 'usd',
    type: 'price',
    defaultInterval: '5',
    hlDefaultInterval: '5',
  },
  setSettings: () => {},
  widget: null,
  setWidget: () => {},
  datafeed: undefined,
  setDatafeed: () => {},
  tvContainerRef: { current: null },
  tvRef: { current: null },
  isLoading: true,
  setIsLoading: () => {},
  settingsRef: { current: undefined },
};
