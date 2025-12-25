import { hyperEvmMainnet } from '@/context/wagmi';
import { Network, WalletClient } from 'superstack-wallet-sdk';
import bs58 from 'bs58';
import {
  Address,
  createPublicClient,
  http,
  PublicClient,
  erc20Abi,
} from 'viem';

export class HyperEvmTransferService {
  private wallet?: WalletClient;
  private ethereumAddress?: `0x${string}`;
  private publicClient?: PublicClient;

  public setWallet(
    wallet?: WalletClient,
    ethereumAddress?: `0x${string}`,
  ): void {
    this.ethereumAddress = ethereumAddress;
    this.wallet = wallet ?? undefined;
    this.publicClient = undefined;
  }

  public getPublicClient() {
    if (this.publicClient) return this.publicClient;

    const publicClient = createPublicClient({
      transport: http(),
      chain: hyperEvmMainnet,
    });

    this.publicClient = publicClient;
    return publicClient;
  }

  public async transfer(
    to: string,
    amount: string,
    tokenAddress: string,
    symbol: string,
  ): Promise<Address> {
    const publicClient = this.getPublicClient();

    if (!this.ethereumAddress || !this.wallet) {
      throw new Error('Wallet not connected');
    }

    const decimals =
      symbol === 'HYPE'
        ? 18
        : await publicClient.readContract({
            address: tokenAddress as Address,
            abi: erc20Abi,
            functionName: 'decimals',
          });

    const { raw_transaction } = await this.wallet?.transfer({
      from: this.ethereumAddress,
      to,
      amount,
      ...(symbol !== 'HYPE' && {
        token: tokenAddress,
      }),
      decimals,
      chain_id: hyperEvmMainnet.id,
      network: Network.Ethereum,
      // need_send_tx: true,
    });

    const bytes = bs58.decode(raw_transaction);
    const serializedTransaction = '0x' + Buffer.from(bytes).toString('hex');
    const tx_hash = await publicClient.sendRawTransaction({
      serializedTransaction: serializedTransaction as Address,
    });

    const receipt = await publicClient.waitForTransactionReceipt({
      hash: tx_hash as Address,
    });

    if (receipt.status !== 'success') {
      throw new Error('Transaction failed');
    }

    return tx_hash as Address;
  }
}
