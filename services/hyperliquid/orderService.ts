import { HYPERLIQUID_MAX_BUILDER_FEE } from '@/constants';
import {
  type ExchangeClient,
  type InfoClient,
  OrderParameters,
  UpdateLeverageParameters,
  UsdClassTransferParameters,
  TwapOrderParameters,
} from '@nktkas/hyperliquid';

export class OrderService {
  private walletClient: ExchangeClient | null;
  private publicClient: InfoClient;

  constructor(
    publicClient: InfoClient,
    walletClient: ExchangeClient | null = null,
  ) {
    this.publicClient = publicClient;
    this.walletClient = walletClient;
  }

  public async placeOrder(
    args: OrderParameters,
    options: { signal?: AbortSignal; vaultAddress?: `0x${string}` },
  ) {
    if (!this.walletClient) {
      throw new Error('Sign in to place order.');
    }

    let res = await this.walletClient.order(args, options);
    let error = '';
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    res?.response?.data?.statuses?.forEach((status: any) => {
      if (typeof status === 'object' && 'error' in status) {
        error = String(status.error);
      }
    });
    if (
      error.includes('Builder fee has not been approved') &&
      process.env.NEXT_PUBLIC_HYPERLIQUID_BUILDDER_ADDRESS
    ) {
      await this.walletClient.approveBuilderFee({
        maxFeeRate: HYPERLIQUID_MAX_BUILDER_FEE,
        builder: process.env
          .NEXT_PUBLIC_HYPERLIQUID_BUILDDER_ADDRESS as `0x${string}`,
      });
      res = await this.walletClient.order(args, options);
    }
    return res;
  }

  public async placeTWAPOrder(
    args: TwapOrderParameters,
    options: { signal?: AbortSignal; vaultAddress?: `0x${string}` },
  ) {
    if (!this.walletClient) {
      throw new Error('Sign in to place TWAP order.');
    }
    return await this.walletClient.twapOrder(args, options);
  }

  public async updateLeverage(
    args: UpdateLeverageParameters,
    options: { signal?: AbortSignal; vaultAddress?: `0x${string}` },
  ) {
    if (!this.walletClient) {
      throw new Error('Sign in to update leverage.');
    }

    return this.walletClient.updateLeverage(args, options);
  }

  public async cancelOrder(
    params: Array<{ coinIndex: number; orderId: number }>,
    options: { signal?: AbortSignal; vaultAddress?: `0x${string}` },
  ) {
    if (!this.walletClient) {
      throw new Error('Sign in to cancel order.');
    }

    const args = params.map((param) => ({
      a: param.coinIndex,
      o: param.orderId,
    }));

    return await this.walletClient.cancel(
      {
        cancels: args,
      },
      options,
    );
  }

  public async getOpenOrders(user: `0x${string}`) {
    try {
      return await this.publicClient.openOrders({ user });
    } catch (error) {
      console.error('Failed to get open orders:', error);
      return [];
    }
  }

  public async getFrontendOpenOrders(user: `0x${string}`) {
    try {
      return await this.publicClient.frontendOpenOrders({ user });
    } catch (error) {
      console.error('Failed to get open orders:', error);
      return [];
    }
  }

  public async withdrawToArbitrum(amount: string, address: `0x${string}`) {
    if (!this.walletClient) {
      throw new Error('Sign in to withdraw.');
    }

    const tx = await this.walletClient.withdraw3({
      amount,
      destination: address,
    });

    return tx;
  }

  public updateWalletClient(walletClient: ExchangeClient | null) {
    this.walletClient = walletClient;
  }

  // Transfer from spot to perp vice versa
  public async usdClassTransfer(
    args: UsdClassTransferParameters,
    signal?: AbortSignal,
  ) {
    if (!this.walletClient) {
      throw new Error('Sign in to transfer.');
    }

    return await this.walletClient.usdClassTransfer(args, { signal });
  }
}
