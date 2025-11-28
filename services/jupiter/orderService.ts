import {
  CancelOrderParams,
  CancelOrderResponse,
  CancelOrdersParams,
  CancelOrdersResponse,
  CreateOrderParams,
  CreateOrderResponse,
  ExecuteOrderParams,
  ExecuteOrderResponse,
  GetTriggerOrdersParams,
  GetTriggerOrdersResponse,
} from './types';

const LITE_API_PATH = 'https://lite-api.jup.ag/trigger/v1';

export class OrderService {
  private basePath: string;

  apiKeyHeader: Record<string, string> = process.env.NEXT_PUBLIC_JUPITER_API_KEY
    ? { 'x-api-key': process.env.NEXT_PUBLIC_JUPITER_API_KEY }
    : {};

  constructor(basePath: string) {
    this.basePath = basePath;
  }

  public async createOrder(
    params: CreateOrderParams,
  ): Promise<CreateOrderResponse> {
    const response = await fetch(`${this.basePath}/createOrder`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...this.apiKeyHeader,
      },
      body: JSON.stringify(params),
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(`Failed to create order: ${errorData?.error}`);
    }

    return await response.json();
  }

  public async executeOrder(
    params: ExecuteOrderParams,
  ): Promise<ExecuteOrderResponse> {
    const response = await fetch(`${this.basePath}/execute`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...this.apiKeyHeader,
      },
      body: JSON.stringify(params),
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(`Failed to execute order: ${errorData?.error}`);
    }

    return await response.json();
  }

  public async cancelOrder(
    params: CancelOrderParams,
  ): Promise<CancelOrderResponse> {
    const response = await fetch(`${this.basePath}/cancelOrder`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...this.apiKeyHeader,
      },
      body: JSON.stringify(params),
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(`Failed to cancel order: ${errorData?.error}`);
    }

    return await response.json();
  }

  public async cancelOrders(
    params: CancelOrdersParams,
  ): Promise<CancelOrdersResponse> {
    const response = await fetch(`${this.basePath}/cancelOrders`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...this.apiKeyHeader,
      },
      body: JSON.stringify(params),
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(`Failed to cancel orders: ${errorData?.error}`);
    }

    return await response.json();
  }

  public async getTriggerOrders(
    params: GetTriggerOrdersParams,
  ): Promise<GetTriggerOrdersResponse> {
    const queryParams = new URLSearchParams();
    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined) {
        queryParams.append(key, value.toString());
      }
    });

    const response = await fetch(
      `${LITE_API_PATH}/getTriggerOrders?${queryParams.toString()}`,
      {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          ...this.apiKeyHeader,
        },
      },
    );

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(`Failed to get trigger orders: ${errorData?.error}`);
    }

    return await response.json();
  }
}
