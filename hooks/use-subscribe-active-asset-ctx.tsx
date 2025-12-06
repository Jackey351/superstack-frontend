import { hyperliquidService } from '@/services/hyperliquid';
import { ActiveAssetCtxWsEvent } from '@nktkas/hyperliquid';
import { useEffect, useRef } from 'react';

type Listener = (data: ActiveAssetCtxWsEvent) => void;

export function useSubscribeActiveAssetCtx(
  coin: string | undefined,
  callback: Listener,
) {
  const unsubscribe = useRef<() => void>(null);

  useEffect(() => {
    if (!coin) return;

    hyperliquidService
      .subscribeToActiveAssetCtx(coin, (data) => {
        callback(data);
      })
      .then((sub) => {
        unsubscribe.current = sub.unsubscribe;
      });

    return () => {
      unsubscribe.current?.();
    };
  }, [callback, coin]);
}
