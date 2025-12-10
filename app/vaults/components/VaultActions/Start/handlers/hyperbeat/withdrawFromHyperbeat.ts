import { hyperbeatVaultsContractMap } from '@/context/vault/hyperbeat/hyperbeatVaultsContractMap';
import { VaultActionsToken } from '@/app/vaults/components/VaultActions/context/useTokenList';
import { hyperevmPublicClient } from './publicClient';
import bs58 from 'bs58';
import { WalletClient } from 'superstack-wallet-sdk';
import { hyperEvmTransferService } from '@/services/hyperevm';
import { getHyperEVMSystemAddress } from './getHyperEVMSystemAddress';
import {
  erc20Abi,
  formatUnits,
  parseEventLogs,
  TransactionReceipt,
} from 'viem';
import { useGas } from '@/services/hyperevm/hooks/useGas';

export async function withdrawFromHyperbeat({
  selectedToken,
  selectedDestinationToken,
  selectedVaultAddress,
  amountInNative,
  mode,
  superstackWallet,
  ensureGas,
}: {
  selectedToken: VaultActionsToken | null;
  selectedDestinationToken: VaultActionsToken | null;
  selectedVaultAddress: string | null;
  amountInNative: string;
  mode: 'instant' | 'classic';
  superstackWallet: WalletClient;
  ensureGas: ReturnType<typeof useGas>;
}) {
  if (!selectedToken) {
    throw new Error('Selected token is required');
  }
  if (!selectedDestinationToken) {
    throw new Error('Selected destination token is required');
  }
  if (!selectedToken.hyperevmAddress) {
    throw new Error('Selected token hyperevm address is required');
  }
  if (!selectedDestinationToken.hyperevmAddress) {
    throw new Error('Selected destination token hyperevm address is required');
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

  // ubtc
  if (
    !['0xc061d38903b99aC12713B550C2CB44B221674F94'.toLowerCase()].includes(
      selectedVaultAddress.toLowerCase(),
    )
  ) {
    let approveTx: `0x${string}` | undefined;
    try {
      const { raw_transaction } = await superstackWallet.buildTransaction({
        type: 'HyperbeatVaultApprove',
        data: {
          vault_id: selectedVault.signKey,
          token: selectedToken.hyperevmAddress,
          amount: amountInNative,
        },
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
  }

  let withdrawTx: `0x${string}` | undefined;

  try {
    const { raw_transaction } = await superstackWallet.buildTransaction({
      type:
        mode === 'instant'
          ? 'HyperbeatVaultRedeemInstant'
          : 'HyperbeatVaultRedeemRequest',
      data: {
        vault_id: selectedVault.signKey,
        token: selectedDestinationToken.hyperevmAddress,
        amount: amountInNative,
      },
    });
    const bytes = bs58.decode(raw_transaction);
    withdrawTx = `0x${Buffer.from(bytes).toString('hex')}` as `0x${string}`;
  } catch (error) {
    throw new Error(`Failed to send approve transaction: ${error}`);
  }

  if (!withdrawTx) {
    throw new Error('Withdraw transaction is required');
  }

  let withdrawTxHash: `0x${string}` | undefined;
  try {
    withdrawTxHash = await hyperevmPublicClient.sendRawTransaction({
      serializedTransaction: withdrawTx,
    });
  } catch (error) {
    throw new Error(`Failed to send withdraw transaction: ${error}`);
  }

  let withdrawReceipt: TransactionReceipt;
  let receivedAmountInNative: string | null = null;
  try {
    withdrawReceipt = await hyperevmPublicClient.waitForTransactionReceipt({
      hash: withdrawTxHash,
    });
    console.log('withdrawReceipt: ', withdrawReceipt);
    if (withdrawReceipt.status !== 'success') {
      throw new Error('Withdraw transaction failed');
    }
    if (mode === 'instant') {
      const logs = parseEventLogs({
        abi: erc20Abi,
        logs: withdrawReceipt.logs,
      });
      console.log('logs: ', logs);
      const log = logs.find(
        (log) =>
          log.eventName === 'Transfer' &&
          log.address.toLowerCase() ===
            selectedDestinationToken.hyperevmAddress?.toLowerCase() &&
          log.args.to.toLowerCase() ===
            superstackWallet.ethereumAddress?.toLowerCase(),
      );
      if (log) {
        receivedAmountInNative = formatUnits(
          log.args.value,
          selectedDestinationToken.hyperevmDecimals,
        );
      }
    }
  } catch (error) {
    throw new Error(`Failed to wait for withdraw transaction: ${error}`);
  }

  if (mode === 'instant') {
    if (!receivedAmountInNative) {
      throw new Error('Received amount is not found');
    }

    let transferTxHash: `0x${string}` | undefined;

    try {
      transferTxHash = await hyperEvmTransferService.transfer(
        getHyperEVMSystemAddress(selectedDestinationToken),
        receivedAmountInNative,
        selectedDestinationToken.hyperevmAddress,
        selectedDestinationToken.symbol,
      );
      if (!transferTxHash) {
        throw new Error('Transfer transaction failed');
      }
    } catch (error) {
      throw new Error(`Failed to send transfer transaction: ${error}`);
    }

    try {
      const res = await hyperevmPublicClient.waitForTransactionReceipt({
        hash: transferTxHash,
      });
      if (res.status !== 'success') {
        throw new Error('Transfer transaction failed');
      }
    } catch (error) {
      throw new Error(`Failed to wait for transfer transaction: ${error}`);
    }
  }

  dispatchEvent(new CustomEvent('hyperbeat-deposit-withdraw-success'));
}
