/* eslint-disable @typescript-eslint/no-explicit-any */
import { WebSocketTransport } from './websocket_transport';

let wsTransport: WebSocketTransport | null = null;
let activeSubscriptions = 0;

export function getWsTransport() {
  if (
    !wsTransport ||
    wsTransport?.socket.reconnectAbortController.signal.aborted
  ) {
    console.log('creating new ws transport');
    const baseUrl = process.env.NEXT_PUBLIC_WS_API_BASE_URL!;
    const token =
      typeof window !== 'undefined'
        ? localStorage.getItem('embedded_wallet_access_token')
        : null;
    const url = token
      ? `${baseUrl}${baseUrl.includes('?') ? '&' : '?'}token=${token}`
      : baseUrl;
    wsTransport = new WebSocketTransport({
      url,
    });
  }
  return wsTransport;
}

function closeWsTransportIfIdle() {
  if (activeSubscriptions === 0 && wsTransport) {
    wsTransport
      .close()
      .catch(() => undefined)
      .finally(() => {
        wsTransport = null;
      });
  }
}

type WsSub = { unsubscribe(): void };

export function subscribeWsUpdate<
  TMsg = any,
  TFilters = Record<string, unknown>,
>(type: string, filters: TFilters, filterFn?: (msg: TMsg) => TMsg) {
  let cancelled = false;
  let inner: WsSub | null = null;
  let registered = false;
  let resubAbortHandler: (() => void) | null = null;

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
            registered = true;
            activeSubscriptions += 1;
            const resubSignal = (sub as any)?.resubscribeSignal as
              | AbortSignal
              | undefined;
            if (resubSignal) {
              const onAbort = () => {
                if (registered) {
                  activeSubscriptions = Math.max(0, activeSubscriptions - 1);
                  closeWsTransportIfIdle();
                  registered = false;
                }
              };
              resubAbortHandler = onAbort;
              resubSignal.addEventListener('abort', onAbort, { once: true });
            }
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
            if (registered) {
              activeSubscriptions = Math.max(0, activeSubscriptions - 1);
              closeWsTransportIfIdle();
              registered = false;
            }
            if (resubAbortHandler) {
              try {
                (
                  (inner as any)?.resubscribeSignal as AbortSignal | undefined
                )?.removeEventListener('abort', resubAbortHandler);
              } catch {}
              resubAbortHandler = null;
            }
          }
        },
      };
    },
  };
}
