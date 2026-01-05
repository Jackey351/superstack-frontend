import {
  type IRequestTransport,
  type ISubscriptionTransport,
  type Subscription,
  TransportError,
} from './base';
import {
  type MessageBufferStrategy,
  ReconnectingWebSocket,
  ReconnectingWebSocketError,
  type ReconnectingWebSocketOptions,
} from './_reconnecting_websocket';
import { WebSocketEventTarget } from './_websocket_event_target';
import { WebSocketAsyncRequest } from './_websocket_async_request';

export {
  type MessageBufferStrategy,
  ReconnectingWebSocketError,
  type ReconnectingWebSocketOptions,
};

/** Configuration options for the WebSocket transport layer. */
export interface WebSocketTransportOptions {
  /**
   * The WebSocket URL.
   * @defaultValue `wss://localhost:8080/ws`
   */
  url?: string | URL;

  /**
   * Timeout for requests in ms.
   * Set to `null` to disable.
   * @defaultValue `10_000`
   */
  timeout?: number | null;

  /** Keep-alive configuration. */
  keepAlive?: {
    /**
     * Interval between sending ping messages in ms.
     * Set to `null` to disable.
     * @defaultValue `30_000`
     */
    interval?: number | null;

    /**
     * Timeout for the ping request in ms.
     * Set to `null` to disable.
     * @defaultValue same as {@link timeout} for requests.
     */
    timeout?: number | null;
  };

  /** Reconnection policy configuration for closed connections. */
  reconnect?: ReconnectingWebSocketOptions;

  /**
   * Enable automatic event resubscription after reconnection.
   * @defaultValue `true`
   */
  autoResubscribe?: boolean;
}

/** Error thrown when a WebSocket request fails. */
export class WebSocketRequestError extends TransportError {
  constructor(message?: string, options?: ErrorOptions) {
    super(message, options);
    this.name = 'WebSocketRequestError';
  }
}

/** WebSocket implementation of the REST and Subscription transport interfaces. */
export class WebSocketTransport
  implements IRequestTransport, ISubscriptionTransport, AsyncDisposable
{
  protected _wsRequester: WebSocketAsyncRequest;
  protected _wsEvents: WebSocketEventTarget;
  protected _keepAliveTimeout: ReturnType<typeof setTimeout> | null = null;
  protected _subscriptions: Map<
    string, // Unique identifier based on the payload
    {
      channel: string; // Channel name for cleanup
      listeners: Map<
        (data: CustomEvent) => void, // Event listener function
        () => Promise<void> // Unsubscribe function
      >;
      promise: Promise<unknown>; // Subscription request promise
      resubscribeAbortController?: AbortController; // To monitor reconnection errors
    }
  > = new Map();
  protected _isReconnecting = false;
  protected _openHandler?: () => void;
  protected _closeHandler?: () => void;

  /**
   * Request timeout in ms.
   * Set to `null` to disable.
   */
  timeout: number | null;

  /** Keep-alive configuration. */
  keepAlive: {
    /**
     * Interval between sending ping messages in ms.
     * Set to `null` to disable.
     */
    interval: number | null;

    /**
     * Timeout for the ping request in ms.
     * Set to `null` to disable.
     */
    timeout?: number | null;
  };

  /** Enable automatic resubscription after reconnection. */
  autoResubscribe: boolean;

  /** The WebSocket that is used for communication. */
  readonly socket: ReconnectingWebSocket;

  /**
   * Creates a new WebSocket transport instance.
   * @param options - Configuration options for the WebSocket transport layer.
   */
  constructor(options?: WebSocketTransportOptions) {
    this.socket = new ReconnectingWebSocket(
      options?.url ?? 'wss://localhost:8080/ws',
      undefined,
      options?.reconnect,
    );
    this._wsEvents = new WebSocketEventTarget(this.socket);
    this._wsRequester = new WebSocketAsyncRequest(this.socket, this._wsEvents);

    this.timeout = options?.timeout === undefined ? 10_000 : options.timeout;
    this.keepAlive = {
      interval:
        options?.keepAlive?.interval === undefined
          ? 30_000
          : options.keepAlive?.interval,
      timeout:
        options?.keepAlive?.timeout === undefined
          ? this.timeout
          : options.keepAlive?.timeout,
    };
    this.autoResubscribe = options?.autoResubscribe ?? true;

    // Initialize listeners (store references for cleanup)
    this._openHandler = () => {
      this._keepAliveStart();
      this._resubscribeStart();
    };
    this._closeHandler = () => {
      this._keepAliveStop();
      this._resubscribeStop();
      this._isReconnecting = true;
    };
    this.socket.addEventListener('open', this._openHandler);
    this.socket.addEventListener('close', this._closeHandler);
  }

  /**
   * Sends a request to the API via WebSocket.
   *
   * @param endpoint - The API endpoint to send the request to.
   * @param payload - The payload to send with the request.
   * @param signal - An {@linkcode https://developer.mozilla.org/en-US/docs/Web/API/AbortSignal | AbortSignal}. If this option is set, the request can be canceled by calling {@linkcode https://developer.mozilla.org/en-US/docs/Web/API/AbortController/abort | abort()} on the corresponding {@linkcode https://developer.mozilla.org/en-US/docs/Web/API/AbortController | AbortController}.
   * @returns A promise that resolves with parsed JSON response body.
   *
   * @throws {WebSocketRequestError} - An error that occurs when a WebSocket request fails.
   */
  async request<T>(
    _endpoint: string,
    _payload: unknown,
    _signal?: AbortSignal,
  ): Promise<T> {
    try {
      // For now, we don't handle direct requests in the new format
      // This method is kept for interface compatibility
      throw new WebSocketRequestError(
        'Direct requests not supported in this transport',
      );
    } catch (error) {
      if (error instanceof WebSocketRequestError) throw error; // Re-throw known errors
      throw new WebSocketRequestError(
        `Unknown error while making a WebSocket request: ${error}`,
        { cause: error },
      );
    }
  }

  /**
   * Subscribes to an event channel.
   * Sends a subscription request to the server and listens for events.
   *
   * @param channel - The event channel to listen to.
   * @param payload - A payload to send with the subscription request.
   * @param listener - A function to call when the event is dispatched.
   * @returns A promise that resolves with a {@link Subscription} object to manage the subscription lifecycle.
   *
   * @throws {WebSocketRequestError} - An error that occurs when a WebSocket request fails.
   */
  async subscribe<T>(
    channel: string,
    payload: unknown,
    listener: (data: CustomEvent<T>) => void,
  ): Promise<Subscription> {
    try {
      // Create a unique identifier for the subscription
      const id = WebSocketAsyncRequest.requestToId(payload);

      // Initialize new subscription, if it doesn't exist
      let subscription = this._subscriptions.get(id);
      if (!subscription) {
        // Send subscription request
        const promise = this._wsRequester.request(
          'subscribe',
          payload,
          undefined,
          this.timeout ?? undefined,
        );

        // Cache subscription info
        subscription = {
          channel,
          listeners: new Map(),
          promise,
          resubscribeAbortController: new AbortController(),
        };
        this._subscriptions.set(id, subscription);
      }

      // Initialize new listener, if it doesn't exist
      let unsubscribe = subscription.listeners.get(listener);
      if (!unsubscribe) {
        // Create new unsubscribe function
        unsubscribe = async () => {
          try {
            // Remove listener and cleanup
            this._wsEvents.removeEventListener(
              channel,
              listener as EventListener,
            );
            const subscription = this._subscriptions.get(id);
            subscription?.listeners.delete(listener);

            // If no listeners remain, remove subscription entirely
            if (subscription?.listeners.size === 0) {
              // Cleanup subscription
              this._subscriptions.delete(id);

              // If the socket is open, send unsubscription request
              if (this.socket.readyState === ReconnectingWebSocket.OPEN) {
                const msg = await subscription.promise;
                const subscriptionId = (
                  msg as { message: { subscription_id: string } }
                )?.message?.subscription_id;
                if (subscriptionId) {
                  await this._wsRequester.request(
                    'unsubscribe',
                    {
                      subscription_id: subscriptionId,
                    },
                    undefined,
                    this.timeout ?? undefined,
                  );
                }
              }
            }
          } catch (error) {
            if (error instanceof WebSocketRequestError) throw error; // Re-throw known errors
            throw new WebSocketRequestError(
              `Unknown error while unsubscribing from a WebSocket channel: ${error}`,
              { cause: error },
            );
          }
        };

        // Add listener and cache unsubscribe function
        this._wsEvents.addEventListener(channel, listener as EventListener);
        subscription.listeners.set(listener, unsubscribe);
      }

      // Wait for the initial subscription request to complete
      await subscription.promise;
      // Return subscription control object
      return {
        unsubscribe,
        resubscribeSignal: subscription.resubscribeAbortController?.signal,
      };
    } catch (error) {
      if (error instanceof WebSocketRequestError) throw error; // Re-throw known errors
      throw new WebSocketRequestError(
        `Unknown error while subscribing to a WebSocket channel: ${error}`,
        { cause: error },
      );
    }
  }

  /**
   * Waits until the WebSocket connection is ready.
   * @param signal - An {@linkcode https://developer.mozilla.org/en-US/docs/Web/API/AbortSignal | AbortSignal}. If this option is set, the promise can be canceled by calling {@linkcode https://developer.mozilla.org/en-US/docs/Web/API/AbortController/abort | abort()} on the corresponding {@linkcode https://developer.mozilla.org/en-US/docs/Web/API/AbortController | AbortController}.
   * @returns A promise that resolves when the connection is ready.
   */
  ready(signal?: AbortSignal): Promise<void> {
    return new Promise((resolve, reject) => {
      const combinedSignal = signal
        ? AbortSignal.any([this.socket.reconnectAbortController.signal, signal])
        : this.socket.reconnectAbortController.signal;

      if (combinedSignal.aborted) return reject(combinedSignal.reason);
      if (this.socket.readyState === ReconnectingWebSocket.OPEN)
        return resolve();

      const handleOpen = () => {
        combinedSignal.removeEventListener('abort', handleAbort);
        resolve();
      };
      const handleAbort = () => {
        this.socket.removeEventListener('open', handleOpen);
        reject(combinedSignal.reason);
      };

      this.socket.addEventListener('open', handleOpen, { once: true });
      combinedSignal.addEventListener('abort', handleAbort, { once: true });
    });
  }

  /**
   * Closes the WebSocket connection and waits until it is fully closed.
   * @param signal - An {@linkcode https://developer.mozilla.org/en-US/docs/Web/API/AbortSignal | AbortSignal}. If this option is set, the promise can be canceled by calling {@linkcode https://developer.mozilla.org/en-US/docs/Web/API/AbortController/abort | abort()} on the corresponding {@linkcode https://developer.mozilla.org/en-US/docs/Web/API/AbortController | AbortController}.
   * @returns A promise that resolves when the connection is fully closed.
   */
  close(signal?: AbortSignal): Promise<void> {
    return new Promise((resolve, reject) => {
      if (signal?.aborted) return reject(signal.reason);
      if (this.socket.readyState === ReconnectingWebSocket.CLOSED) {
        this._cleanup();
        return resolve();
      }

      const handleClose = () => {
        signal?.removeEventListener('abort', handleAbort);
        this._cleanup();
        resolve();
      };
      const handleAbort = () => {
        this.socket.removeEventListener('close', handleClose);
        this._cleanup();
        reject(signal?.reason);
      };

      this.socket.addEventListener('close', handleClose, { once: true });
      signal?.addEventListener('abort', handleAbort, { once: true });

      this.socket.close();
    });
  }

  /** Keep the connection alive. Sends ping only when necessary. */
  protected _keepAliveStart(): void {
    if (this.keepAlive.interval === null || this._keepAliveTimeout) return;

    const tick = async () => {
      if (
        this.socket.readyState !== ReconnectingWebSocket.OPEN ||
        !this._keepAliveTimeout ||
        this.keepAlive.interval === null
      )
        return;

      // Check if the last request was sent more than the keep-alive interval ago
      if (
        Date.now() - this._wsRequester.lastRequestTime >=
        this.keepAlive.interval
      ) {
        const timeoutSignal = this.keepAlive.timeout
          ? AbortSignal.timeout(this.keepAlive.timeout)
          : undefined;
        await this._wsRequester
          .request('ping', timeoutSignal)
          .catch(() => undefined); // Ignore errors
      }

      // Schedule the next ping
      if (
        this.socket.readyState === ReconnectingWebSocket.OPEN &&
        this._keepAliveTimeout &&
        this.keepAlive.interval !== null
      ) {
        const nextDelay =
          this.keepAlive.interval -
          (Date.now() - this._wsRequester.lastRequestTime);
        this._keepAliveTimeout = setTimeout(tick, nextDelay);
      }
    };

    this._keepAliveTimeout = setTimeout(tick, this.keepAlive.interval);
  }
  protected _keepAliveStop(): void {
    if (this._keepAliveTimeout !== null) {
      clearTimeout(this._keepAliveTimeout);
      this._keepAliveTimeout = null;
    }
  }

  /** Resubscribe to all existing subscriptions if auto-resubscribe is enabled. */
  protected _resubscribeStart(): void {
    if (this.autoResubscribe && this._isReconnecting) {
      console.log('resubscribeStart', this._subscriptions.entries());
      for (const [id, subscriptionInfo] of this._subscriptions.entries()) {
        subscriptionInfo.promise = this._wsRequester
          .request(
            'subscribe',
            JSON.parse(id),
            undefined,
            this.timeout ?? undefined,
          )
          .catch((error) => {
            subscriptionInfo.resubscribeAbortController?.abort(error);
          });
      }
    }
  }
  protected _resubscribeStop(): void {
    if (
      !this.autoResubscribe ||
      this.socket.reconnectAbortController.signal.aborted
    ) {
      for (const subscriptionInfo of this._subscriptions.values()) {
        for (const [_, unsubscribe] of subscriptionInfo.listeners) {
          unsubscribe(); // does not cause an error if used when the connection is closed
        }
      }
    }
  }

  /**
   * Cleans up all resources to prevent memory leaks.
   * This method is called automatically when the connection is closed.
   */
  protected _cleanup(): void {
    // Remove event listeners
    if (this._openHandler) {
      this.socket.removeEventListener('open', this._openHandler);
      this._openHandler = undefined;
    }
    if (this._closeHandler) {
      this.socket.removeEventListener('close', this._closeHandler);
      this._closeHandler = undefined;
    }

    // Stop keep-alive timer
    this._keepAliveStop();

    // Clean up all subscriptions
    for (const subscriptionInfo of this._subscriptions.values()) {
      // Abort resubscribe controller
      subscriptionInfo.resubscribeAbortController?.abort();

      // Remove all listeners from event target
      for (const [listener] of subscriptionInfo.listeners) {
        try {
          this._wsEvents.removeEventListener(
            subscriptionInfo.channel,
            listener as EventListener,
          );
        } catch {
          // Ignore errors when removing listeners
        }
      }

      // Call unsubscribe functions to clean up (they handle the rest)
      for (const [_, unsubscribe] of subscriptionInfo.listeners) {
        unsubscribe().catch(() => {
          // Ignore errors during cleanup
        });
      }
    }
    this._subscriptions.clear();
  }

  async [Symbol.asyncDispose](): Promise<void> {
    await this.close();
  }
}
