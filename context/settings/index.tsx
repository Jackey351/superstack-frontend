import { Settings } from '@/api/settings';
import { DEFAULT_SETTINGS } from '@/defaultSettings';
import { createContext, FC, useCallback, useMemo } from 'react';
import { useSettings } from './useSettings';

export const SettingsContext = createContext<{
  settings: Settings;
  updateSettings: (values: Partial<Settings>) => Promise<void>;
  spotSettings: Settings['spotPresets'];
  perpsSettings: Settings['perpsPresets'];
  quickTradeSettings: Settings['quickTrade'];
  walletSwapSlippageSettings: Settings['walletSwapSlippage'];
  updateSpotSettings: (values: Settings['spotPresets']) => Promise<void>;
  updatePerpsSettings: (values: Settings['perpsPresets']) => Promise<void>;
  updateQuickTradeSettings: (values: Settings['quickTrade']) => Promise<void>;
  updateWalletSwapSlippageSettings: (
    values: Settings['walletSwapSlippage'],
  ) => Promise<void>;
}>({
  settings: DEFAULT_SETTINGS,
  updateSettings: async () => {},
  spotSettings: DEFAULT_SETTINGS.spotPresets,
  perpsSettings: DEFAULT_SETTINGS.perpsPresets,
  quickTradeSettings: DEFAULT_SETTINGS.quickTrade,
  walletSwapSlippageSettings: DEFAULT_SETTINGS.walletSwapSlippage,
  updateSpotSettings: async () => {},
  updatePerpsSettings: async () => {},
  updateQuickTradeSettings: async () => {},
  updateWalletSwapSlippageSettings: async () => {},
});

export const SettingsProvider: FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const { settings, updateSettings } = useSettings();

  const spotSettings = useMemo(() => {
    return settings.spotPresets;
  }, [settings.spotPresets]);
  const perpsSettings = useMemo(() => {
    return settings.perpsPresets;
  }, [settings.perpsPresets]);
  const quickTradeSettings = useMemo(() => {
    return settings.quickTrade;
  }, [settings.quickTrade]);
  const walletSwapSlippageSettings = useMemo(() => {
    return settings.walletSwapSlippage;
  }, [settings.walletSwapSlippage]);

  const updateSpotSettings = useCallback(
    (values: Settings['spotPresets']) => {
      return updateSettings({
        spotPresets: values,
      });
    },
    [updateSettings],
  );
  const updatePerpsSettings = useCallback(
    (values: Settings['perpsPresets']) => {
      return updateSettings({
        perpsPresets: values,
      });
    },
    [updateSettings],
  );
  const updateQuickTradeSettings = useCallback(
    (values: Settings['quickTrade']) => {
      return updateSettings({
        quickTrade: values,
      });
    },
    [updateSettings],
  );
  const updateWalletSwapSlippageSettings = useCallback(
    (values: Settings['walletSwapSlippage']) => {
      return updateSettings({
        walletSwapSlippage: values,
      });
    },
    [updateSettings],
  );

  return (
    <SettingsContext.Provider
      value={{
        settings,
        updateSettings,
        spotSettings,
        perpsSettings,
        quickTradeSettings,
        walletSwapSlippageSettings,
        updateSpotSettings,
        updatePerpsSettings,
        updateQuickTradeSettings,
        updateWalletSwapSlippageSettings,
      }}
    >
      {children}
    </SettingsContext.Provider>
  );
};
