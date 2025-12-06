import {
  HttpTransport as BaseHttpTransport,
  HttpRequestError,
} from '@nktkas/hyperliquid';
import { toast } from 'sonner';
import { throttle } from 'lodash-es';

let rateLimitErrorToastId: string | number | null = null;

export class HttpTransport extends BaseHttpTransport {
  async request<T>(
    endpoint: 'info' | 'exchange' | 'explorer',
    payload: unknown,
    signal?: AbortSignal,
  ): Promise<T> {
    try {
      const res = await super.request<T>(endpoint, payload, signal);
      return res;
    } catch (error) {
      function showRateLimitErrorToast(response: Response) {
        if (response.status === 429) {
          if (rateLimitErrorToastId) {
            toast.error('Rate limit reached. Try again in a moment', {
              id: rateLimitErrorToastId,
            });
          } else {
            rateLimitErrorToastId = toast.error(
              'Rate limit reached. Try again in a moment',
            );
          }
        }
      }

      if (error instanceof HttpRequestError && error.response) {
        throttle(showRateLimitErrorToast, 1000)(error.response);
      }

      throw error;
    }
  }
}
