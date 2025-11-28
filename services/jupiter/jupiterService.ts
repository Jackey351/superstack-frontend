import {
  createJupiterApiClient,
  QuoteGetRequest,
  SwapApi,
  SwapPostRequest,
} from '@jup-ag/api';
import { OrderService } from './orderService';
import {
  CancelOrderParams,
  CancelOrdersParams,
  CreateOrderParams,
  ExecuteOrderParams,
  GetSwapTradeResponse,
  GetTriggerOrdersParams,
  JupPosition,
  SwapTrade,
} from './types';

const SWAP_BASE_PATH = !!process.env.NEXT_PUBLIC_JUPITER_API_KEY
  ? 'https://api.jup.ag/swap/v1'
  : 'https://lite-api.jup.ag/swap/v1';
const ORDER_BASE_PATH = !!process.env.NEXT_PUBLIC_JUPITER_API_KEY
  ? 'https://api.jup.ag/trigger/v1'
  : 'https://lite-api.jup.ag/trigger/v1';
const DATA_BASE_PATH = !!process.env.NEXT_PUBLIC_JUPITER_API_KEY
  ? 'https://api.jup.ag/v2/activities'
  : 'https://worker.jup.ag/v2/activities';

const SOL_MINT = 'So11111111111111111111111111111111111111112';
const USDC_MINT = 'EPjFWdd5AufqSSqeM2qN1xzybapC8G4wEGGkZwyTDt1v';

export class JupiterService {
  private swapClient: SwapApi;
  private orderService: OrderService;

  constructor(swapBasePath?: string, orderBasePath?: string) {
    this.swapClient = createJupiterApiClient({
      basePath: swapBasePath ?? SWAP_BASE_PATH,
      apiKey: process.env.NEXT_PUBLIC_JUPITER_API_KEY,
    });
    this.orderService = new OrderService(orderBasePath ?? ORDER_BASE_PATH);
  }

  public async getQuote(params: QuoteGetRequest) {
    return await this.swapClient.quoteGet(params);
  }

  public async getSwapTransaction(params: SwapPostRequest) {
    return await this.swapClient.swapPost(params);
  }

  // Order Service methods
  public async createLimitOrder(params: CreateOrderParams) {
    return await this.orderService.createOrder(params);
  }

  public async executeLimitOrder(params: ExecuteOrderParams) {
    return await this.orderService.executeOrder(params);
  }

  public async cancelLimitOrder(params: CancelOrderParams) {
    return await this.orderService.cancelOrder(params);
  }

  public async cancelLimitOrders(params: CancelOrdersParams) {
    return await this.orderService.cancelOrders(params);
  }

  public async getLimitOrders(params: GetTriggerOrdersParams) {
    return await this.orderService.getTriggerOrders(params);
  }

  public async getSwapTrades(user: string) {
    let page = 1;
    const data: SwapTrade[] = [];
    let hasMoreData = true;
    while (hasMoreData) {
      const response = await fetch(
        `${DATA_BASE_PATH}/${user}?page=${page}&product=SWAP`,
        {
          method: 'GET',
          headers: {
            'Content-Type': 'application/json',
          },
        },
      );
      if (!response.ok) {
        throw new Error('Failed to get swap trades');
      }
      const responseData = (await response.json()) as GetSwapTradeResponse;
      data.push(...responseData.histories);
      hasMoreData = responseData.hasMoreData;
      page++;
    }

    return data;
  }

  public async getOrderHistory(user: string) {
    let page = 1;
    const data: SwapTrade[] = [];
    let hasMoreData = true;
    while (hasMoreData) {
      const response = await fetch(
        `${DATA_BASE_PATH}/${user}?page=${page}&product=LO`,
        {
          method: 'GET',
          headers: {
            'Content-Type': 'application/json',
          },
        },
      );

      if (!response.ok) {
        throw new Error('Failed to get order history');
      }

      const responseData = (await response.json()) as GetSwapTradeResponse;
      data.push(...responseData.histories);
      hasMoreData = responseData.hasMoreData;
      page++;
    }

    return data;
  }

  public getPositions(swapTrades: SwapTrade[]) {
    const positions = new Map<string, JupPosition>();

    for (const trade of swapTrades) {
      const inputMint = trade.inputMint;
      const outputMint = trade.outputMint;

      if (inputMint !== SOL_MINT && inputMint !== USDC_MINT) {
        const position = positions.get(inputMint) ?? {
          totalBuy: 0,
          totalBuyCostInSol: 0,
          totalSell: 0,
          totalSellGainInSol: 0,
          tokenMint: inputMint,
        };

        position.totalSell += Number(trade.inputAmount);
        position.totalSellGainInSol += Number(trade.outputAmount);
        positions.set(inputMint, position);
      }
      if (outputMint !== SOL_MINT && outputMint !== USDC_MINT) {
        const position = positions.get(outputMint) ?? {
          totalBuy: 0,
          totalBuyCostInSol: 0,
          totalSell: 0,
          totalSellGainInSol: 0,
          tokenMint: outputMint,
        };

        position.totalBuy += Number(trade.outputAmount);
        position.totalBuyCostInSol += Number(trade.inputAmount);
        positions.set(outputMint, position);
      }
    }

    return positions;
  }
}
