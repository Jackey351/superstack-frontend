/** Represents a message from the WebSocket API. */
interface WebSocketMessage {
  /** Message type. */
  message_type: string;
  /** Message-specific data. */
  message?: unknown;
}

/** Response to subscribe to or unsubscribe from an event. */
// interface PongResponse {
//   message_type: 'pong';
// }

interface SubscribedResponse {
  message_type: 'subscribed';
  message: {
    subscription_id: string;
  } & Record<string, unknown>;
}

interface UnsubscribedResponse {
  message_type: 'unsubscribed';
  message: {
    subscription_id: string;
  };
}

/** Base system events and dynamic channel events for WebSocket API. */
export interface WebSocketEventMap {
  subscribed: CustomEvent<SubscribedResponse>;
  unsubscribed: CustomEvent<UnsubscribedResponse>;
  error: CustomEvent<string>;
  pong: CustomEvent<undefined>;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  [key: string]: CustomEvent<any>;
}

/** Listens for WebSocket messages and sends them as typed events. */
export class WebSocketEventTarget extends EventTarget {
  constructor(socket: WebSocket) {
    super();
    socket.addEventListener('message', (event) => {
      try {
        const msg = JSON.parse(event.data) as unknown;

        if (isWebSocketMessage(msg)) {
          this.dispatchEvent(
            new CustomEvent(msg.message_type, { detail: msg }),
          );
        }
      } catch {
        // Ignore JSON parsing errors
      }
    });
  }
}

/** Type guard for WebSocket messages. */
function isWebSocketMessage(value: unknown): value is WebSocketMessage {
  return (
    typeof value === 'object' &&
    value !== null &&
    'message_type' in value &&
    typeof value.message_type === 'string'
  );
}
