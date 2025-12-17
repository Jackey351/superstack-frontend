import { Network, WalletClient } from 'superstack-wallet-sdk';
import bs58 from 'bs58';
import {
  Address,
  createPublicClient,
  http,
  PublicClient,
  erc20Abi,
  Chain,
} from 'viem';
import { arbitrum } from 'viem/chains';

export class EVMWalletService {
  private wallet?: WalletClient;
  private publicClient?: PublicClient;

  public setWallet(wallet?: WalletClient): void {
    this.wallet = wallet ?? undefined;
    this.publicClient = undefined;
  }

  public getPublicClient(chain: Chain) {
    // if (this.publicClient) return this.publicClient;

    const publicClient = createPublicClient({
      transport: http(),
      chain,
    });

    this.publicClient = publicClient;
    return publicClient;
  }

  public async transfer(
    to: string,
    amount: string,
    tokenAddress: string,
    symbol: string,
    chain = arbitrum,
  ): Promise<Address> {
    const publicClient = this.getPublicClient(chain);

    if (!this.wallet?.ethereumAddress) {
      throw new Error('Wallet not connected');
    }

    const decimals =
      symbol === 'ETH'
        ? 18
        : await publicClient.readContract({
            address: tokenAddress as Address,
            abi: erc20Abi,
            functionName: 'decimals',
          });

    const { raw_transaction } = await this.wallet?.transfer({
      from: this.wallet?.ethereumAddress,
      to,
      amount,
      ...(symbol !== 'ETH' && {
        token: tokenAddress,
      }),
      decimals,
      chain_id: chain.id,
      network: Network.Ethereum,
      // need_send_tx: true,
    });

    const bytes = bs58.decode(raw_transaction);
    const serializedTransaction = '0x' + Buffer.from(bytes).toString('hex');
    console.log({ serializedTransaction });
    const tx_hash = await publicClient.sendRawTransaction({
      serializedTransaction: serializedTransaction as Address,
    });
    console.log({ tx_hash });
    const receipt = await publicClient.waitForTransactionReceipt({
      hash: tx_hash as Address,
    });
    console.log({ receipt });

    if (receipt.status !== 'success') {
      throw new Error('Transaction failed');
    }

    return tx_hash as Address;
  }
}
