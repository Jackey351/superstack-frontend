import { hyperliquidService } from '@/services/hyperliquid';
import {
  ActiveAssetCtxWsEvent,
  WebSocketSubscription,
} from '@nktkas/hyperliquid';
import { useEffect } from 'react';

type Listener = (data: ActiveAssetCtxWsEvent) => void;

export function useSubscribeActiveAssetCtx(
  coin: string | undefined,
  callback: Listener,
) {
  useEffect(() => {
    if (!coin) return;

    let cancelled = false;
    let _sub: WebSocketSubscription | null = null;

    hyperliquidService
      .subscribeToActiveAssetCtx(coin, (data) => {
        callback(data);
      })
      .then((sub) => {
        if (cancelled) {
          sub.unsubscribe();
        } else {
          _sub = sub;
        }
      });

    return () => {
      cancelled = true;
      _sub?.unsubscribe();
    };
  }, [callback, coin]);
}
