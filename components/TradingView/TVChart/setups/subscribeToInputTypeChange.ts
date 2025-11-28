import { useEffect } from 'react';
import { useTradingViewChartContext } from '../context';
import { TradingViewChartMakingAmountInputTypeChangedEvent } from '../utils/events';

export function useSubscribeToInputTypeChange() {
  const { setSettings } = useTradingViewChartContext();

  useEffect(() => {
    const listener = (
      event: CustomEvent<TradingViewChartMakingAmountInputTypeChangedEvent>,
    ) => {
      setSettings({ type: event.detail.type });
    };
    window.addEventListener(
      TradingViewChartMakingAmountInputTypeChangedEvent.type,
      listener as EventListener,
    );
    return () => {
      window.removeEventListener(
        TradingViewChartMakingAmountInputTypeChangedEvent.type,
        listener as EventListener,
      );
    };
  }, [setSettings]);
}
