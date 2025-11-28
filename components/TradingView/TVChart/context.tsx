import {
  createContext,
  FC,
  ReactNode,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from 'react';
import {
  defaultTradingViewChartContext,
  ITradingViewChartContext,
  ITradingViewChartSettings,
} from './types';
import { atomWithStorage } from 'jotai/utils';
import { useAtom } from 'jotai';
import { IChartingLibraryWidget } from '@/public/charting_library/charting_library';
import { SpotDatefeed } from '@/components/TradingView/datafeed/SpotDatefeed';
import { HyperCoreDatefeed } from '@/components/TradingView/datafeed/HyperCoreDatefeed';
import { PerpsDatefeed } from '@/components/TradingView/datafeed/PerpsDatafeed';

export const TradingViewChartContext = createContext<ITradingViewChartContext>(
  defaultTradingViewChartContext,
);

const tvSettingsAtom = atomWithStorage<ITradingViewChartSettings>(
  'tv-settings',
  defaultTradingViewChartContext.settings,
  undefined,
  {
    getOnInit: true,
  },
);

export const TradingViewChartProvider: FC<{ children: ReactNode }> = ({
  children,
}) => {
  const [settings, _setSettings] = useAtom(tvSettingsAtom);
  const [widget, setWidget] = useState<IChartingLibraryWidget | null>(null);
  const [datafeed, setDatafeed] = useState<
    SpotDatefeed | HyperCoreDatefeed | PerpsDatefeed | undefined
  >(undefined);
  const [isLoading, setIsLoading] = useState(true);
  const tvContainerRef = useRef<HTMLDivElement | null>(null);
  const tvRef = useRef<HTMLDivElement | null>(null);
  const settingsRef = useRef<ITradingViewChartSettings | undefined>(undefined);

  const setSettings = useCallback(
    (settings: Partial<ITradingViewChartSettings>) => {
      _setSettings((prev) => ({ ...prev, ...settings }));
    },
    [_setSettings],
  );

  useEffect(() => {
    settingsRef.current = settings;
  }, [settings]);

  return (
    <TradingViewChartContext.Provider
      value={{
        settings,
        setSettings,
        widget,
        setWidget,
        datafeed,
        setDatafeed,
        tvContainerRef,
        tvRef,
        isLoading,
        setIsLoading,
        settingsRef,
      }}
    >
      {children}
    </TradingViewChartContext.Provider>
  );
};

export function useTradingViewChartContext() {
  return useContext(TradingViewChartContext);
}
