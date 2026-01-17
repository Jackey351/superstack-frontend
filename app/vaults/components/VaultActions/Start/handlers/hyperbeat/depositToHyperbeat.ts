import { hyperbeatVaultsContractMap } from '@/context/vault/hyperbeat/hyperbeatVaultsContractMap';
import { VaultActionsToken } from '@/app/vaults/components/VaultActions/context/useTokenList';
import { WalletClient } from 'superstack-wallet-sdk';
import { hyperliquidService } from '@/services/hyperliquid';
import { processHyperliquidError } from '@/lib/processHyperliquidError';
import { hyperevmPublicClient } from './publicClient';
import bs58 from 'bs58';
import { getHyperEVMSystemAddress } from './getHyperEVMSystemAddress';
import { useGas } from '@/services/hyperevm/hooks/useGas';
import { erc20Abi, formatUnits } from 'viem';
import BigNumber from 'bignumber.js';

export async function depositToHyperbeat({
  selectedToken,
  selectedVaultAddress,
  amountInNative,
  ensureGas,
  superstackWallet,
  walletAddress,
  mainAddressForSigner,
  isUnifiedMode,
}: {
  selectedToken: VaultActionsToken | null;
  selectedVaultAddress: string | null;
  amountInNative: string;
  ensureGas: ReturnType<typeof useGas>;
  superstackWallet: WalletClient;
  walletAddress: string;
  mainAddressForSigner: string;
  isUnifiedMode: boolean;
}) {
  if (!selectedToken) {
    throw new Error('Selected token is required');
  }
  if (!selectedToken.hyperevmAddress) {
    throw new Error('Selected token hyperevm address is required');
  }

  if (!selectedVaultAddress) {
    throw new Error('Selected vault address is required');
  }

  const selectedVault = hyperbeatVaultsContractMap.get(
    selectedVaultAddress.toLowerCase(),
  );
  if (!selectedVault) {
    throw new Error('Selected vault not found');
  }
  if (!selectedVault.signKey) {
    throw new Error('Selected vault sign key is required');
  }

  try {
    // const timeoutPromise = new Promise<never>((_, reject) => {
    //   setTimeout(() => {
    //     reject(new Error('timeout'));
    //   }, 60 * 1000);
    // });
    // await Promise.race([ensureGas(), timeoutPromise]);
    await ensureGas();
  } catch (error) {
    throw new Error(`Failed to transfer gas: ${error}`);
  }

  let approveTx: `0x${string}` | undefined;
  try {
    const { raw_transaction } = await superstackWallet.buildTransaction({
      type: 'HyperbeatVaultApprove',
      data: {
        vault_id: selectedVault.signKey,
        token: selectedToken.hyperevmAddress,
        amount: amountInNative,
      },
      wallet_address: walletAddress,
    });
    const bytes = bs58.decode(raw_transaction);
    approveTx = `0x${Buffer.from(bytes).toString('hex')}` as `0x${string}`;
  } catch (error) {
    throw new Error(`Failed to build approve transaction: ${error}`);
  }

  if (!approveTx) {
    throw new Error('Approve transaction is required');
  }

  let approveTxHash: `0x${string}` | undefined;
  try {
    approveTxHash = await hyperevmPublicClient.sendRawTransaction({
      serializedTransaction: approveTx,
    });
  } catch (error) {
    throw new Error(`Failed to send approve transaction: ${error}`);
  }

  try {
    const res = await hyperevmPublicClient.waitForTransactionReceipt({
      hash: approveTxHash,
    });
    if (res.status !== 'success') {
      throw new Error('Approve transaction failed');
    }
  } catch (error) {
    throw new Error(`Failed to wait for approve transaction: ${error}`);
  }

  const evmBalance = await getEvmBalance(selectedToken, walletAddress);
  const amountInNativeToSend = BigNumber(amountInNative).minus(evmBalance);
  if (amountInNativeToSend.isGreaterThan(0)) {
    try {
      const res = await hyperliquidService.orders?.sendAsset(
        {
          amount: amountInNativeToSend.toString(),
          destination: getHyperEVMSystemAddress(selectedToken),
          token: `${selectedToken.symbol}:${selectedToken.hypercoreAddress}`,
          sourceDex: 'spot',
          destinationDex: 'spot',
        },
        {
          mainAddressForSigner,
          isUnifiedMode,
        },
      );
      processHyperliquidError(res);
    } catch (error) {
      throw new Error(
        `Failed to send ${amountInNativeToSend.toString()} ${selectedToken.symbol} to hyperEVM: ${error}`,
      );
    }

    try {
      let balanceInEvm = 0;
      let count = 0;
      while (balanceInEvm < Number(amountInNative) && count < 10) {
        await new Promise((resolve) => setTimeout(resolve, 1000));
        count += 1;
        balanceInEvm = await getEvmBalance(selectedToken, walletAddress);
      }
    } catch (error) {
      console.error(error);
      await new Promise((resolve) => setTimeout(resolve, 3000));
    }
  }

  let depositTx: `0x${string}` | undefined;

  try {
    const { raw_transaction } = await superstackWallet.buildTransaction({
      type: 'HyperbeatVaultDepositInstant',
      data: {
        vault_id: selectedVault.signKey,
        token: selectedToken.hyperevmAddress,
        amount: amountInNative,
      },
      wallet_address: walletAddress,
    });
    const bytes = bs58.decode(raw_transaction);
    depositTx = `0x${Buffer.from(bytes).toString('hex')}` as `0x${string}`;
  } catch (error) {
    throw new Error(`Failed to send deposit transaction: ${error}`);
  }

  if (!depositTx) {
    throw new Error('Deposit transaction is required');
  }

  let depositTxHash: `0x${string}` | undefined;
  try {
    depositTxHash = await hyperevmPublicClient.sendRawTransaction({
      serializedTransaction: depositTx,
    });
  } catch (error) {
    throw new Error(`Failed to send deposit transaction: ${error}`);
  }

  try {
    const res = await hyperevmPublicClient.waitForTransactionReceipt({
      hash: depositTxHash,
    });
    if (res.status !== 'success') {
      throw new Error('Deposit transaction failed');
    }
  } catch (error) {
    throw new Error(`Failed to wait for deposit transaction: ${error}`);
  }

  dispatchEvent(new CustomEvent('hyperbeat-deposit-withdraw-success'));
}

async function getEvmBalance(token: VaultActionsToken, walletAddress: string) {
  if (!token.hyperevmAddress) {
    return 0;
  }
  try {
    const res = await hyperevmPublicClient.readContract({
      address: token.hyperevmAddress,
      functionName: 'balanceOf',
      abi: erc20Abi,
      args: [walletAddress as `0x${string}`],
    });
    return Number(formatUnits(res, token.hyperevmDecimals));
  } catch (error) {
    console.error(error);
    return 0;
  }
}
