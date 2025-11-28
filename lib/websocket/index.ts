/* eslint-disable @typescript-eslint/no-explicit-any */
import { WebSocketTransport } from './websocket_transport';

let wsTransport: WebSocketTransport | null = null;

export function getWsTransport() {
  if (
    !wsTransport ||
    wsTransport?.socket.reconnectAbortController.signal.aborted
  ) {
    console.log('creating new ws transport');
    wsTransport = new WebSocketTransport({
      url: process.env.NEXT_PUBLIC_WS_API_BASE_URL!,
    });
  }
  return wsTransport;
}

type WsSub = { unsubscribe(): void };

export function subscribeWsUpdate<
  TMsg = any,
  TFilters = Record<string, unknown>,
>(type: string, filters: TFilters, filterFn?: (msg: TMsg) => TMsg) {
  let cancelled = false;
  let inner: WsSub | null = null;

  return {
    subscribe(
      onData: (data: TMsg) => void,
      opts?: {
        onError?: (e: unknown) => void;
      },
    ): { unsubscribe: () => void } {
      getWsTransport()
        .subscribe(type, filters as any, (msg: any) => {
          try {
            if (filterFn) {
              if (filterFn(msg?.detail as TMsg)) {
                onData(msg?.detail as TMsg);
              }
            } else {
              onData(msg?.detail as TMsg);
            }
          } catch (e) {
            console.error('[subscribeWsUpdate] handler error:', e);
          }
        })
        .then((sub) => {
          if (cancelled) {
            try {
              sub.unsubscribe();
            } catch {}
          } else {
            inner = sub;
          }
        })
        .catch((err) => {
          console.error('[subscribeWsUpdate] error', err);
          opts?.onError?.(err);
        });

      return {
        unsubscribe: () => {
          cancelled = true;
          if (inner) {
            inner.unsubscribe();
          }
        },
      };
    },
  };
}
