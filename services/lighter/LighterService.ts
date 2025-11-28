import { OrderBookDetail } from './types';

export class LighterService {
  constructor() {}

  async getOrderBooks() {
    const response = await fetch(
      `https://mainnet.zklighter.elliot.ai/api/v1/orderBooks`,
    );

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || 'Failed to get orderbooks');
    }

    const json = await response.json();
    return json;
  }

  async getOrderBookDetails(): Promise<OrderBookDetail[]> {
    const response = await fetch(
      `https://mainnet.zklighter.elliot.ai/api/v1/orderBookDetails`,
    );

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || 'Failed to get orderbook details');
    }

    const json = await response.json();
    return json.order_book_details;
  }
}
