import * as viem from 'viem';
import { WalletClient } from 'superstack-wallet-sdk';

// Uniswap V3 SwapRouter ABI
const SWAP_ROUTER_ABI = [
  'function exactInputSingle((address tokenIn, address tokenOut, uint24 fee, address recipient, uint256 deadline, uint256 amountIn, uint256 amountOutMinimum, uint160 sqrtPriceLimitX96)) payable returns (uint256 amountOut)',
  'function exactOutputSingle((address tokenIn, address tokenOut, uint24 fee, address recipient, uint256 deadline, uint256 amountOut, uint256 amountInMaximum, uint160 sqrtPriceLimitX96)) payable returns (uint256 amountIn)',
  'function multicall(uint256 deadline, bytes[] calldata data) payable returns (bytes[] memory results)',
];

const SWAP_ROUTER_ADDRESS = '0x4E2960a8cd19B467b82d26D83fAcb0fAE26b094D';

export class HyperSwapV3Service {
  private wallet?: WalletClient;
  private ethereumAddress?: `0x${string}`;

  constructor(wallet?: WalletClient, ethereumAddress?: `0x${string}`) {
    this.wallet = wallet;
    this.ethereumAddress = ethereumAddress;
  }

  public setWallet(wallet?: WalletClient): void {
    if (!wallet) {
      this.wallet = undefined;
      return;
    }

    this.wallet = wallet;
  }

  public async getHyperEvmWallet() {
    if (!this.wallet) {
      throw new Error('Wallet not connected');
    }

    const viemClient = viem.createWalletClient({
      // account: this.wallet.viemSignerAdapter(),
      transport: viem.http(),
      chain: {
        id: 999,
        name: 'HyperEVM',
        network: 'hyperevm',
        nativeCurrency: {
          decimals: 18,
          name: 'HYPE',
          symbol: 'HYPE',
        },
        rpcUrls: {
          default: { http: ['https://rpc.hyperliquid.xyz/evm'] },
          public: { http: ['https://rpc.hyperliquid.xyz/evm'] },
        },
      },
    });

    return viemClient;
  }

  async getTokenInfo(tokenAddress: `0x${string}`): Promise<TokenInfo> {
    const wallet = await this.getHyperEvmWallet();

    const tokenContract = viem.getContract({
      address: tokenAddress,
      abi: viem.erc20Abi,
      client: wallet,
    });

    const [name, symbol, decimals] = await Promise.all([
      tokenContract.read.name(),
      tokenContract.read.symbol(),
      tokenContract.read.decimals(),
    ]);

    return {
      address: tokenAddress,
      name,
      symbol,
      decimals,
    };
  }

  async swapExactInputSingle({
    tokenIn,
    tokenOut,
    amountIn,
    amountOutMinimum,
    fee = 3000,
    deadline,
  }: {
    tokenIn: `0x${string}`;
    tokenOut: `0x${string}`;
    amountIn: string;
    amountOutMinimum: string;
    fee?: number;
    deadline?: number;
  }) {
    if (!this.wallet) {
      throw new Error('Wallet not connected');
    }

    const wallet = await this.getHyperEvmWallet();

    const tokenInInfo = await this.getTokenInfo(tokenIn);
    const tokenOutInfo = await this.getTokenInfo(tokenOut);

    // Convert input amount
    const amountInWei = viem.parseUnits(amountIn, tokenInInfo.decimals);
    const amountOutMinWei = viem.parseUnits(
      amountOutMinimum,
      tokenOutInfo.decimals,
    );

    const swapDeadline = deadline || Math.floor(Date.now() / 1000) + 60 * 20; // 20 minutes

    // Prepare transaction request
    const transactionRequest = await wallet.prepareTransactionRequest({
      to: SWAP_ROUTER_ADDRESS,
      data: viem.encodeFunctionData({
        abi: viem.parseAbi(SWAP_ROUTER_ABI),
        functionName: 'exactInputSingle',
        args: [
          {
            tokenIn,
            tokenOut,
            fee,
            recipient: this.ethereumAddress,
            deadline: swapDeadline,
            amountIn: amountInWei,
            amountOutMinimum: amountOutMinWei,
            sqrtPriceLimitX96: BigInt(0),
          },
        ],
      }),
      value: BigInt(amountInWei),
    });

    // Sign transaction
    // const signature = await wallet.signTransaction(transactionRequest);

    return {
      transactionRequest,
      signature: '',
    };
  }

  /**
   * Calculate minimum output amount based on percentage (simple slippage protection)
   */
  calculateMinimumAmountOut(
    expectedAmount: string,
    slippagePercent: number = 0.5,
  ): string {
    const amount = parseFloat(expectedAmount);
    const slippageAmount = amount * (slippagePercent / 100);
    const minimumAmount = amount - slippageAmount;
    return minimumAmount.toFixed(6); // Keep 6 decimal places
  }

  /**
   * Send signed transaction
   */
  async sendSignedTransaction(signature: `0x${string}`) {
    if (!this.wallet) {
      throw new Error('Wallet not connected');
    }

    const wallet = await this.getHyperEvmWallet();

    const tx = await wallet.sendRawTransaction({
      serializedTransaction: signature,
    });

    return tx;
  }
}

export interface TokenInfo {
  address: string;
  name: string;
  symbol: string;
  decimals: number;
}
