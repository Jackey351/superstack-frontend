import { fetchSettings, Settings, requestUpdateSettings } from '@/api/settings';
import { DEFAULT_SETTINGS, INITIAL_SETTINGS } from '@/defaultSettings';
import { deepMerge } from '@/lib/deepMerge';
import { useQuery } from '@tanstack/react-query';
import { useActiveWallet } from '@/context/wallet';
import { isEqual } from 'lodash-es';
import { useCallback, useEffect, useRef, useState } from 'react';
import { PartialDeep } from 'type-fest';

export function useSettings() {
  const { wallet } = useActiveWallet();
  const [settings, setSettings] = useState<Settings>(INITIAL_SETTINGS);
  const updateTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const pendingValuesRef = useRef<PartialDeep<Settings>>({});
  const {
    data: settingsRes,
    refetch,
    status,
  } = useQuery({
    queryKey: [
      'settings',
      {
        walletAddress: wallet?.isHyperliquidMainEthereumAddress
          ? (wallet?.solanaAddress ?? '')
          : (wallet?.ethereumAddress ?? ''),
        accountType: wallet?.isHyperliquidMainEthereumAddress
          ? 'main'
          : 'hyper',
      },
    ],
    enabled: !!wallet?.solanaAddress,
    queryFn: ({ queryKey: [, params] }) => fetchSettings(params),
  });

  const updateSettings = useCallback(
    async (values: PartialDeep<Settings>) => {
      // 立即更新本地 state
      setSettings((prev) => {
        const newSettings = deepMerge<Settings>(prev, values);
        if (isEqual(newSettings, prev)) {
          return prev;
        }
        return newSettings;
      });

      if (!wallet?.solanaAddress) {
        return;
      }

      // 合并待发送的值
      pendingValuesRef.current = deepMerge(pendingValuesRef.current, values);

      // 清除之前的 timeout
      if (updateTimeoutRef.current) {
        clearTimeout(updateTimeoutRef.current);
      }

      // 设置新的 timeout，延迟执行请求
      updateTimeoutRef.current = setTimeout(() => {
        const valuesToSend = pendingValuesRef.current;
        pendingValuesRef.current = {};
        updateTimeoutRef.current = null;

        return requestUpdateSettings({
          walletAddress: wallet?.isHyperliquidMainEthereumAddress
            ? (wallet?.solanaAddress ?? '')
            : (wallet?.ethereumAddress ?? ''),
          accountType: wallet?.isHyperliquidMainEthereumAddress
            ? 'main'
            : 'hyper',
          setting: valuesToSend,
        }).then(() => {
          return void refetch();
        });
      }, 1000);
    },
    [
      refetch,
      wallet?.ethereumAddress,
      wallet?.isHyperliquidMainEthereumAddress,
      wallet?.solanaAddress,
    ],
  );

  useEffect(() => {
    if (status === 'success') {
      setSettings((prev) => {
        const newSettings = deepMerge(DEFAULT_SETTINGS, settingsRes);
        if (isEqual(newSettings, prev)) {
          return prev;
        }
        return newSettings;
      });
    }
  }, [settingsRes, status]);
  useEffect(() => {
    if (status === 'error') {
      setSettings(DEFAULT_SETTINGS);
    }
  }, [status]);

  // 组件卸载时清理 timeout
  useEffect(() => {
    return () => {
      if (updateTimeoutRef.current) {
        clearTimeout(updateTimeoutRef.current);
      }
    };
  }, []);

  return {
    settings,
    updateSettings,
  };
}
