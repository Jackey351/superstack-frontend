import { usePublicClient } from 'wagmi';
import { AccountToken } from '@/components/ActiveWallet/context/tokenPresets';
import { HYPERLIQUID_USDC_MINT, SOLANA_USDC_MINT } from '@/constants';
import { createDlnOrderTx, DlnOrder, getDlnOrderDetail } from '@/api/debridge';
import { useActiveWallet } from '@/context/wallet';
import { NetworkType } from '@/components/WithdrawToModal/store';
import { erc20Abi, formatUnits } from 'viem';
import bs58 from 'bs58';
import { ChainType } from '@/components/DepositModal/store';
import { getEvmUsdcContractAddress } from '@/components/DepositModal/use-deposit/utils';
// import { evmWalletService } from '@/services/evm';

const chainTypeToChainId = {
  [NetworkType.SOLANA]: 7565164,
  [NetworkType.ETHEREUM]: 1,
  [NetworkType.ARBITRUM]: 42161,
  [NetworkType.BASE]: 8453,
  [NetworkType.BSC]: 56,
  [NetworkType.HYPEREVM]: 100000022,
  [NetworkType.HYPERLIQUID]: 42161,
  [NetworkType.BITCOIN]: 0,
  // [NetworkType.AVALANCHE]: 43114,
  // [NetworkType.HYPERCORE_SPOT]: 42161,
  // [NetworkType.LIGHTER]: 0,
};

const networkTypeToChainType = {
  [NetworkType.ARBITRUM]: ChainType.ARBITRUM,
  [NetworkType.BASE]: ChainType.BASE,
  [NetworkType.BITCOIN]: ChainType.BITCOIN,
  [NetworkType.BSC]: ChainType.BSC,
  [NetworkType.ETHEREUM]: ChainType.ETHEREUM,
  [NetworkType.HYPEREVM]: ChainType.HYPEREVM,
  [NetworkType.HYPERLIQUID]: ChainType.HYPERCORE,
  [NetworkType.SOLANA]: ChainType.SOLANA,
};

export default function useWithdrawWithDebridge() {
  const { wallet } = useActiveWallet();
  const publicClient = usePublicClient({ chainId: 42161 });

  const buildQuoteAndSend = async ({
    toAddress,
    amountInNativeDecimals,
    sourceChain,
    targetChain,
    selectedToken,
    setSigningStatus,
    setBridgingStatus,
  }: {
    toAddress: string;
    amountInNativeDecimals: string;
    sourceChain: NetworkType;
    targetChain: NetworkType;
    selectedToken: AccountToken;
    setSigningStatus?: () => void;
    setBridgingStatus?: () => void;
  }) => {
    let withdrawTx: `0x${string}` | undefined;

    if (!wallet || !wallet.walletAPI) {
      throw new Error('Wallet is not connected');
    }

    if (!publicClient) {
      throw new Error('PublicClient is not initialized');
    }

    try {
      const params = new URLSearchParams();
      params.set('srcChainId', String(chainTypeToChainId[sourceChain]));
      params.set('dstChainId', String(chainTypeToChainId[targetChain]));
      params.set('srcChainTokenIn', selectedToken.address);
      params.set('srcChainTokenInAmount', amountInNativeDecimals);
      params.set(
        'dstChainTokenOut',
        targetChain === NetworkType.SOLANA
          ? SOLANA_USDC_MINT
          : (getEvmUsdcContractAddress(networkTypeToChainType[targetChain]) ??
              ''),
      );
      // params.set('dstChainTokenOutRecipient', toAddress);
      // params.set('dstChainOrderAuthorityAddress', toAddress);
      // params.set('dstChainTokenOutAmount', 'auto');
      // params.set('senderAddress', wallet?.ethereumAddress ?? '');
      // params.set(
      //   'srcChainOrderAuthorityAddress',
      //   wallet?.ethereumAddress ?? '',
      // );
      // params.set('prependOperatingExpenses', String(true));
      // params.set('enableEstimate', 'false');

      const allowancePayload = await createDlnOrderTx(params);

      const spender = allowancePayload.tx.allowanceTarget;
      if (!spender) {
        throw new Error(
          "Transaction request is missing the 'to' address (spender).",
        );
      }
      setSigningStatus?.();
      const allowance = await publicClient?.readContract({
        address: selectedToken.address as `0x${string}`,
        abi: erc20Abi,
        functionName: 'allowance',
        args: [wallet?.ethereumAddress as `0x${string}`, spender],
      });
      const allowanceValue = allowancePayload.tx.allowanceValue;
      if (
        (allowance as bigint) < BigInt(allowanceValue)
        // BigInt(amountInNativeDecimals)
      ) {
        // const tx = await writeContractAsync({
        //   address: selectedToken.address as `0x${string}`,
        //   abi: erc20Abi,
        //   functionName: 'approve',
        //   args: [
        //     spender,
        //     maxUint256,
        //     // BigInt(amountInNativeDecimals)
        //   ],
        // });
        // const receipt = await publicClient?.waitForTransactionReceipt({
        //   hash: tx as `0x${string}`,
        // });
        // if (receipt?.status === 'success') {
        //   console.log('Approve transaction successfully! ✅');
        // } else {
        //   // Throw an error if the approve transaction failed
        //   throw new Error(
        //     `Approve transaction failed or receipt not found. Status: ${receipt?.status}`,
        //   );
        // }
        let approveTx: `0x${string}` | undefined;

        try {
          const amount = formatUnits(allowanceValue, 6);

          const { raw_transaction } = await wallet?.walletAPI?.buildTransaction(
            {
              wallet_address: wallet?.ethereumAddress,
              type: 'Erc20Approve',
              data: {
                chain_id: chainTypeToChainId[sourceChain],
                token: HYPERLIQUID_USDC_MINT,
                spender,
                amount,
                decimals: 6,
              },
            },
          );
          const bytes = bs58.decode(raw_transaction);
          approveTx =
            `0x${Buffer.from(bytes).toString('hex')}` as `0x${string}`;
        } catch (error) {
          throw new Error(`Failed to buildTransaction: ${error}`);
        }

        if (!approveTx) {
          throw new Error('Approve transaction is required');
        }

        let approveTxHash: `0x${string}`;
        try {
          approveTxHash = await publicClient.sendRawTransaction({
            serializedTransaction: approveTx,
          });
        } catch (error) {
          throw new Error(`Failed to send deposit transaction: ${error}`);
        }

        try {
          const res = await publicClient.waitForTransactionReceipt({
            hash: approveTxHash,
          });
          if (res?.status !== 'success') {
            throw new Error('Deposit transaction failed');
          }
        } catch (error) {
          throw new Error(`Failed to wait for deposit transaction: ${error}`);
        }
      }

      // const txHash = await walletClient?.sendTransaction(payload.tx);
      // const withdrawTxHash = await publicClient.sendRawTransaction({
      //   serializedTransaction: withdrawTx,
      // });
      // setBridgingStatus?.();
      // const receipt = await publicClient.waitForTransactionReceipt({
      //   hash: withdrawTxHash as `0x${string}`,
      // });
      // if (!receipt) {
      //   throw new Error('Transaction failed');
      // }

      setBridgingStatus?.();
      const { raw_transaction, metadata } =
        await wallet?.walletAPI?.buildTransaction({
          wallet_address: wallet?.ethereumAddress,
          type: 'DeBridgeDlnOrderTx',
          data: {
            request: {
              srcChainId: chainTypeToChainId[sourceChain],
              dstChainId: chainTypeToChainId[targetChain],
              srcChainTokenIn: selectedToken.address,
              srcChainTokenInAmount: amountInNativeDecimals,
              dstChainTokenOut:
                targetChain === NetworkType.SOLANA
                  ? SOLANA_USDC_MINT
                  : (getEvmUsdcContractAddress(
                      networkTypeToChainType[targetChain],
                    ) ?? ''),
              dstChainTokenOutAmount: 'auto',
              dstChainTokenOutRecipient: toAddress,
              dstChainOrderAuthorityAddress: toAddress,
              senderAddress: wallet?.ethereumAddress ?? null,
              srcChainOrderAuthorityAddress: wallet?.ethereumAddress ?? null,
              // prependOperatingExpenses: true,
            },
          },
        });

      const bytes = bs58.decode(raw_transaction);
      withdrawTx = `0x${Buffer.from(bytes).toString('hex')}` as `0x${string}`;

      // const orderId: string | undefined = payload?.orderId;

      // if (!orderId) {
      //   throw new Error('Missing orderId in DLN response');
      // }

      // if (!payload?.tx?.data && !payload?.tx?.to) {
      //   throw new Error('Invalid transaction request object.');
      // }

      // let pollingStatus = await startPollingStatus(orderId);

      // if (sourceChain === ChainType.SOLANA) {
      //   setSigningStatus?.();
      //   const signedTransaction = await prepareSolanaTransaction?.(
      //     connection,
      //     payload.tx.data,
      //     signTransaction!,
      //   );

      //   setBridgingStatus?.();
      //   await connectionRef.current!.sendRawTransaction(
      //     signedTransaction!.serialize(),
      //     {
      //       maxRetries: 3,
      //       skipPreflight: false,
      //     },
      //   );

      //   pollingStatus = await startPollingStatus(orderId);
      // } else {

      // }

      if (!withdrawTx) {
        throw new Error('Withdraw transaction is required');
      }

      let withdrawTxHash: `0x${string}`;
      try {
        console.log({ withdrawTx });
        withdrawTxHash = await publicClient.sendRawTransaction({
          serializedTransaction: withdrawTx,
        });
      } catch (error) {
        throw new Error(`Failed to send withdraw transaction: ${error}`);
      }

      try {
        const res = await publicClient.waitForTransactionReceipt({
          hash: withdrawTxHash,
        });
        console.log(res);
        if (res?.status !== 'success') {
          throw new Error('Withdraw transaction failed');
        }

        // const amount = formatUnits(BigInt(amountInNativeDecimals), 6);
      } catch (error) {
        throw new Error(`Failed to wait for withdraw transaction: ${error}`);
      }

      const pollingStatus = await startPollingStatus(metadata?.orderId ?? '');
      if (pollingStatus?.ok) {
        const amount = formatUnits(
          BigInt(pollingStatus.data.orderStruct.takeOffer.amount),
          6,
        );
        return { amount };
      }
    } catch (error) {
      throw new Error(`Failed to send withdraw transaction: ${error}`);
    }
  };

  const startPollingStatus = (orderId: string) => {
    return new Promise<{ ok: boolean; data: DlnOrder }>((resolve) => {
      const poll = async () => {
        try {
          const res = await getDlnOrderDetail(orderId);

          console.log('DLN order status poll', res);
          const status = res.status;
          if (
            status === 'Fulfilled' ||
            status === 'ClaimedUnlock' ||
            status === 'SentUnlock'
          ) {
            clearInterval(timer);
            resolve({ ok: true, data: res });
          }

          if (
            status === 'OrderCancelled' ||
            status === 'SentOrderCancel' ||
            status === 'None'
          ) {
            clearInterval(timer);
            resolve({ ok: false, data: res });
          }
        } catch (e) {
          console.error('poll error', e);
        }
      };

      // immediate first check
      poll();
      const timer = setInterval(poll, 2000);
    });
  };

  return { buildQuoteAndSend };
}
