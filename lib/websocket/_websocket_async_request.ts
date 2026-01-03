import type { ReconnectingWebSocket } from './_reconnecting_websocket';
import type {
  WebSocketEventMap,
  WebSocketEventTarget,
} from './_websocket_event_target';
import { WebSocketRequestError } from './websocket_transport';

interface SubscribeRequest {
  type: 'subscribe';
  subscription: {
    type: string;
  } & Record<string, unknown>;
}

interface UnsubscribeRequest {
  type: 'unsubscribe';
  unsubscription: {
    subscription_id: string;
    subscription_params: SubscribeRequest['subscription'];
  };
}

interface PingRequest {
  type: 'ping';
}

const DEFAULT_REQUEST_TIMEOUT_MS = 10_000;

/**
 * Manages WebSocket requests to the API.
 * Handles request creation, sending, and mapping responses to their corresponding requests.
 */
export class WebSocketAsyncRequest {
  protected queue: {
    id: string;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    resolve: (value?: any) => void;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    reject: (reason?: any) => void;
  }[] = [];
  lastRequestTime: number = 0;

  /**
   * Creates a new WebSocket async request handler.
   * @param socket - WebSocket connection instance for sending requests to the WebSocket API
   * @param wsEvents - Used to recognize responses and match them with sent requests
   */
  constructor(
    protected socket: ReconnectingWebSocket,
    wsEvents: WebSocketEventTarget,
  ) {
    // Monitor responses and match the pending request
    wsEvents.addEventListener('subscribed', (event) => {
      const detail = (event as WebSocketEventMap['subscribed']).detail;

      const id = WebSocketAsyncRequest.requestToId({
        type: 'subscribe',
        subscription: detail.message.subscription_params,
      } as SubscribeRequest);

      this.queue.findLast((item) => item.id === id)?.resolve(detail);
    });
    wsEvents.addEventListener('unsubscribed', (event) => {
      const detail = (event as WebSocketEventMap['unsubscribed']).detail;

      const id = WebSocketAsyncRequest.requestToId({
        type: 'unsubscribe',
        unsubscription: {
          subscription_id: detail.message.subscription_id,
        },
      });

      this.queue
        .findLast((item) => {
          try {
            const parsed = JSON.parse(item.id);
            const repParsed = JSON.parse(id);
            return (
              parsed.subscription_type === repParsed.subscription_type &&
              parsed.type === repParsed.type
            );
          } catch {
            return false;
          }
        })
        ?.resolve(detail);
    });
    wsEvents.addEventListener('pong', () => {
      this.queue.findLast((item) => item.id === 'ping')?.resolve();
    });

    // wsEvents.addEventListener('error', (event) => {
    //   const detail = (event as WebSocketEventMap['error']).detail;
    //   console.error('[WebSocketAsyncRequest] error', detail);
    //   // Reject all pending requests on error
    //   this.queue.forEach(({ reject }) => {
    //     reject(
    //       new WebSocketRequestError(`Server error: ${detail}`, {
    //         cause: detail,
    //       }),
    //     );
    //   });
    //   this.queue = [];
    // });

    // Throws all pending requests if the connection is dropped
    socket.addEventListener('close', () => {
      this.queue.forEach(({ reject }) => {
        reject(new WebSocketRequestError('WebSocket connection closed.'));
      });
      this.queue = [];
    });
  }

  /**
   * Sends a request to the API.
   * @returns A promise that resolves with the parsed JSON response body.
   */
  async request(
    type: 'ping',
    signal?: AbortSignal,
    timeoutMs?: number,
  ): Promise<void>;
  async request<T>(
    type: 'subscribe' | 'unsubscribe',
    payload: unknown,
    signal?: AbortSignal,
    timeoutMs?: number,
  ): Promise<T>;
  async request<T>(
    type: 'subscribe' | 'unsubscribe' | 'ping',
    payload_or_signal?: unknown | AbortSignal,
    signalOrTimeout?: AbortSignal | number,
    timeoutMs?: number,
  ): Promise<T> {
    let payload =
      payload_or_signal instanceof AbortSignal ? undefined : payload_or_signal;
    let signal: AbortSignal | undefined =
      payload_or_signal instanceof AbortSignal
        ? payload_or_signal
        : signalOrTimeout instanceof AbortSignal
          ? signalOrTimeout
          : undefined;

    if (type === 'ping') {
      payload = undefined;
      // For ping, the second argument is signal, third can be timeout
      if (payload_or_signal instanceof AbortSignal) {
        signal = payload_or_signal;
      }
      if (signalOrTimeout instanceof AbortSignal) {
        signal = signalOrTimeout;
      }
      if (typeof signalOrTimeout === 'number' && timeoutMs === undefined) {
        timeoutMs = signalOrTimeout;
      }
    }

    const effectiveTimeoutMs =
      timeoutMs === undefined ? DEFAULT_REQUEST_TIMEOUT_MS : timeoutMs;

    const timeoutSignal =
      effectiveTimeoutMs !== null
        ? AbortSignal.timeout(effectiveTimeoutMs)
        : undefined;
    const finalSignal =
      signal && timeoutSignal
        ? mergeSignals(signal, timeoutSignal)
        : (signal ?? timeoutSignal);

    // Reject the request if the signal is aborted
    if (finalSignal?.aborted) return Promise.reject(finalSignal.reason);

    // Create a request
    let id: string;
    let request: SubscribeRequest | UnsubscribeRequest | PingRequest;
    if (type === 'ping') {
      id = 'ping';
      request = { type };
    } else {
      if (type === 'unsubscribe') {
        request = {
          type: 'unsubscribe',
          unsubscription: payload as UnsubscribeRequest['unsubscription'],
        };
      } else {
        request = {
          type: 'subscribe',
          subscription: payload as SubscribeRequest['subscription'],
        };
      }
      id = WebSocketAsyncRequest.requestToId(request);
    }

    // Send the request
    this.socket.send(JSON.stringify(request), finalSignal);
    this.lastRequestTime = Date.now();

    // Wait for a response
    const { promise, resolve, reject } = Promise.withResolvers<T>();
    this.queue.push({ id, resolve, reject });
    const onAbort = () => reject(finalSignal?.reason);
    finalSignal?.addEventListener('abort', onAbort, { once: true });

    return await promise.finally(() => {
      const index = this.queue.findLastIndex((item) => item.id === id);
      if (index !== -1) this.queue.splice(index, 1);

      finalSignal?.removeEventListener('abort', onAbort);
    });
  }

  /** Normalizes an object and then converts it to a string. */
  static requestToId(value: unknown): string {
    const lowerHex = deepLowerHex(value);
    const sorted = deepSortKeys(lowerHex);
    const id = JSON.stringify(sorted); // Also removes undefined
    return id;
  }
}

function mergeSignals(a: AbortSignal, b: AbortSignal): AbortSignal {
  const controller = new AbortController();
  const onAbort = (signal: AbortSignal) => () => {
    controller.abort(signal.reason);
  };
  if (a.aborted) {
    controller.abort(a.reason);
    return controller.signal;
  }
  if (b.aborted) {
    controller.abort(b.reason);
    return controller.signal;
  }
  a.addEventListener('abort', onAbort(a), { once: true });
  b.addEventListener('abort', onAbort(b), { once: true });
  return controller.signal;
}

/** Deeply converts hexadecimal strings in an object/array to lowercase. */
function deepLowerHex(obj: unknown): unknown {
  if (typeof obj === 'string') {
    return /^(0X[0-9a-fA-F]*|0x[0-9a-fA-F]*[A-F][0-9a-fA-F]*)$/.test(obj)
      ? obj.toLowerCase()
      : obj;
  }

  if (Array.isArray(obj)) {
    return obj.map((value) => deepLowerHex(value));
  }

  if (typeof obj === 'object' && obj !== null) {
    const result: Record<string, unknown> = {};
    const entries = Object.entries(obj);

    for (const [key, value] of entries) {
      result[key] = deepLowerHex(value);
    }

    return result;
  }

  return obj;
}

/** Deeply sort the keys of an object. */
function deepSortKeys<T>(obj: T): T {
  if (typeof obj !== 'object' || obj === null) {
    return obj;
  }

  if (Array.isArray(obj)) {
    return obj.map(deepSortKeys) as T;
  }

  const result: Record<string, unknown> = {};
  const keys = Object.keys(obj).sort();

  for (const key of keys) {
    result[key] = deepSortKeys((obj as Record<string, unknown>)[key]);
  }

  return result as T;
}

export function removeNulls(obj: unknown): unknown {
  if (typeof obj === 'object' && obj !== null) {
    return Object.fromEntries(
      Object.entries(obj).filter(([, v]) => v !== null),
    );
  }

  return obj;
}
