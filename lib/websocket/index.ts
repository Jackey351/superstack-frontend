/* eslint-disable @typescript-eslint/no-explicit-any */
import { WebSocketTransport } from './websocket_transport';

let wsTransport: WebSocketTransport | null = null;
let activeSubscriptions = 0;
let authPromise: Promise<boolean> | null = null;
let isFirstConnection = true;
let isAuthenticated = false;

function getToken(): string | null {
  return typeof window !== 'undefined'
    ? localStorage.getItem('embedded_wallet_access_token')
    : null;
}

export function getWsTransport() {
  if (
    !wsTransport ||
    wsTransport?.socket.reconnectAbortController.signal.aborted
  ) {
    console.log('creating new ws transport');
    const baseUrl = process.env.NEXT_PUBLIC_WS_API_BASE_URL!;
    // Security: Don't pass token in URL - it gets logged everywhere
    wsTransport = new WebSocketTransport({
      url: baseUrl,
    });

    isFirstConnection = true;
    isAuthenticated = false;

    // Handle authentication on initial connection and reconnections
    const handleOpen = () => {
      const token = getToken();
      if (token) {
        if (isFirstConnection) {
          console.log('[WebSocket] Authenticating on initial connection');
          isFirstConnection = false;
        } else {
          console.log('[WebSocket] Re-authenticating after reconnection');
        }
        isAuthenticated = false;
        authPromise = authenticateWebSocket(wsTransport!, token);
      } else {
        authPromise = null;
        isAuthenticated = false;
      }
    };

    // Listen for open events (fires on initial connection and every reconnection)
    wsTransport.socket.addEventListener('open', handleOpen);
  }
  return wsTransport;
}

/**
 * Wait for WebSocket authentication to complete.
 * @returns true if authenticated successfully, false if auth failed or no token available.
 */
export async function waitForWsAuth(): Promise<boolean> {
  if (authPromise) {
    return await authPromise;
  }
  return isAuthenticated;
}

/**
 * Check if the WebSocket is currently authenticated.
 * This is a synchronous check of the current auth state.
 */
export function isWsAuthenticated(): boolean {
  return isAuthenticated;
}

async function authenticateWebSocket(
  transport: WebSocketTransport,
  token: string,
): Promise<boolean> {
  try {
    // Wait for socket to be ready
    await waitForSocketReady(transport);

    // Send authenticate message
    const message = JSON.stringify({
      type: 'authenticate',
      token,
    });
    transport.socket.send(message);

    // Wait for authenticated response
    await waitForAuthResponse(transport);
    console.log('[WebSocket] Authenticated successfully');
    isAuthenticated = true;
    return true;
  } catch (err) {
    console.error('[WebSocket] Authentication failed:', err);
    isAuthenticated = false;
    // Return false instead of throwing - allows unauthenticated access for public subscriptions
    return false;
  }
}

function waitForSocketReady(transport: WebSocketTransport): Promise<void> {
  return new Promise((resolve, reject) => {
    const socket = transport.socket;
    if (socket.readyState === WebSocket.OPEN) {
      resolve();
      return;
    }
    const onOpen = () => {
      socket.removeEventListener('open', onOpen);
      socket.removeEventListener('error', onError);
      resolve();
    };
    const onError = (e: Event) => {
      socket.removeEventListener('open', onOpen);
      socket.removeEventListener('error', onError);
      reject(e);
    };
    socket.addEventListener('open', onOpen);
    socket.addEventListener('error', onError);
  });
}

function waitForAuthResponse(transport: WebSocketTransport): Promise<void> {
  return new Promise((resolve, reject) => {
    const timeout = setTimeout(() => {
      transport.socket.removeEventListener('message', onMessage);
      reject(new Error('Authentication timeout'));
    }, 10000);

    const onMessage = (event: MessageEvent) => {
      try {
        const data = JSON.parse(event.data);
        if (data.message_type === 'authenticated') {
          clearTimeout(timeout);
          transport.socket.removeEventListener('message', onMessage);
          resolve();
        } else if (data.message_type === 'error') {
          // Any error during auth wait is an auth error
          clearTimeout(timeout);
          transport.socket.removeEventListener('message', onMessage);
          // Error format: {"message_type":"error","message":{"message":"..."}}
          const errorMsg =
            data.message?.message || data.message || 'Authentication failed';
          reject(new Error(errorMsg));
        }
      } catch {
        // Ignore non-JSON messages
      }
    };
    transport.socket.addEventListener('message', onMessage);
  });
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
