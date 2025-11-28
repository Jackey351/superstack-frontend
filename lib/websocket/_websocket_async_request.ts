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
  async request(type: 'ping', signal?: AbortSignal): Promise<void>;
  async request<T>(
    type: 'subscribe' | 'unsubscribe',
    payload: unknown,
    signal?: AbortSignal,
  ): Promise<T>;
  async request<T>(
    type: 'subscribe' | 'unsubscribe' | 'ping',
    payload_or_signal?: unknown | AbortSignal,
    maybeSignal?: AbortSignal,
  ): Promise<T> {
    const payload =
      payload_or_signal instanceof AbortSignal ? undefined : payload_or_signal;
    const signal =
      payload_or_signal instanceof AbortSignal
        ? payload_or_signal
        : maybeSignal;

    // Reject the request if the signal is aborted
    if (signal?.aborted) return Promise.reject(signal.reason);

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
    this.socket.send(JSON.stringify(request), signal);
    this.lastRequestTime = Date.now();

    // Wait for a response
    const { promise, resolve, reject } = Promise.withResolvers<T>();
    this.queue.push({ id, resolve, reject });
    const onAbort = () => reject(signal?.reason);
    signal?.addEventListener('abort', onAbort, { once: true });

    return await promise.finally(() => {
      const index = this.queue.findLastIndex((item) => item.id === id);
      if (index !== -1) this.queue.splice(index, 1);

      signal?.removeEventListener('abort', onAbort);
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
