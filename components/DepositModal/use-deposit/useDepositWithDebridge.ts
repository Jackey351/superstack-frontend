import { useConnection, useWallet } from '@solana/wallet-adapter-react';
import {
  useWriteContract,
  usePublicClient,
  useWalletClient,
  useAccount,
  useSwitchChain,
} from 'wagmi';
import {
  ChainType,
  // DepositStatus,
  useActiveWalletAddress,
  // useDepositStatus,
} from '../store';
import { AccountToken } from '@/components/ActiveWallet/context/tokenPresets';
import {
  // ARBITRUM_HYPERCORE_BRIDGE,
  HYPERLIQUID_USDC_MINT,
} from '@/constants';
// import { usePermitEvmUsdc } from './usePermitEvmUsdc';
import {
  erc20Abi,
  // formatUnits,
  Address,
} from 'viem';
import {
  createDlnOrderTx,
  // DlnOrder, getDlnOrderDetail
} from '@/api/debridge';
// import { evmWalletService } from '@/services/evm';
import { VersionedTransaction } from '@solana/web3.js';
// import { collectHyperliquidBalance } from '@/services/OrderService/hooks/bridge/collectHyperliquidBalance';
// import { useActiveWallet } from '@/context/wallet';

const chainTypeToChainId = {
  [ChainType.SOLANA]: 7565164,
  [ChainType.ETHEREUM]: 1,
  [ChainType.ARBITRUM]: 42161,
  [ChainType.BASE]: 8453,
  [ChainType.BSC]: 56,
  [ChainType.HYPEREVM]: 100000022,
  [ChainType.AVALANCHE]: 43114,
  [ChainType.HYPERCORE]: 42161,
  [ChainType.HYPERCORE_SPOT]: 42161,
  [ChainType.BITCOIN]: 0,
  [ChainType.LIGHTER]: 0,
};

export default function useDepositWithDebridge() {
  const { signTransaction } = useWallet();
  const { writeContractAsync } = useWriteContract();
  const publicClient = usePublicClient();
  const { data: walletClient } = useWalletClient();
  const { chain } = useAccount();
  const { switchChainAsync } = useSwitchChain();
  const [activeWalletAddress] = useActiveWalletAddress();
  const { connection } = useConnection();
  // const { wallet } = useActiveWallet();
  // const { permitEvmUsdc } = usePermitEvmUsdc();
  // const [, setDepositStatus] = useDepositStatus();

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
    sourceChain: ChainType;
    targetChain: ChainType;
    selectedToken: AccountToken;
    setSigningStatus?: () => void;
    setBridgingStatus?: () => void;
  }) => {
    if (sourceChain === ChainType.ARBITRUM) {
      if (!chain || chain.id !== chainTypeToChainId[sourceChain]) {
        await switchChainAsync({ chainId: chainTypeToChainId[sourceChain] });
      }
      setSigningStatus?.();
      console.log('prepare to transfer');
      const txHash = await walletClient?.writeContract({
        address: selectedToken.address as Address,
        abi: erc20Abi,
        functionName: 'transfer',
        args: [toAddress as Address, BigInt(amountInNativeDecimals)],
      });
      console.log({ txHash });
      setBridgingStatus?.();
      const receipt = await publicClient?.waitForTransactionReceipt({
        hash: txHash as `0x${string}`,
      });
      if (!receipt) {
        throw new Error('Transaction failed');
      }
      return txHash;
      // const amount = formatUnits(BigInt(amountInNativeDecimals), 6);
      // await evmWalletService.transfer(
      //   wallet?.ethereumAddress ?? '',
      //   ARBITRUM_HYPERCORE_BRIDGE,
      //   amount,
      //   HYPERLIQUID_USDC_MINT,
      //   'USDC',
      // );
      // setDepositStatus({
      //   status: DepositStatus.COMPLETED,
      //   token: selectedToken?.symbol ?? '',
      //   amount,
      // });
    } else {
      if (
        sourceChain !== ChainType.SOLANA &&
        (!chain || chain.id !== chainTypeToChainId[sourceChain])
      ) {
        await switchChainAsync({ chainId: chainTypeToChainId[sourceChain] });
      }
      const params = new URLSearchParams();
      params.set('srcChainId', String(chainTypeToChainId[sourceChain]));
      params.set('dstChainId', String(chainTypeToChainId[targetChain]));
      params.set('srcChainTokenIn', selectedToken.address);
      params.set('srcChainTokenInAmount', amountInNativeDecimals);
      params.set('dstChainTokenOut', HYPERLIQUID_USDC_MINT);
      params.set('dstChainTokenOutRecipient', toAddress);
      params.set('dstChainOrderAuthorityAddress', toAddress);
      params.set('dstChainTokenOutAmount', 'auto');
      params.set('senderAddress', activeWalletAddress);
      params.set('srcChainOrderAuthorityAddress', activeWalletAddress);
      // params.set('prependOperatingExpenses', String(true));
      // params.set('additionalTakerRewardBps', String(0));
      // params.set('allowedTaker', '0x555CE236C0220695b68341bc48C68d52210cC35b');
      // params.set('deBridgeApp', 'DESWAP');
      // params.set('ptp', 'false');
      // params.set('tab', '1765446902090');

      // params.set('enableEstimate', 'false');

      const payload = await createDlnOrderTx(params);
      // let pollingStatus;
      const orderId: string | undefined = payload?.orderId;

      if (!orderId) {
        throw new Error('Missing orderId in DLN response');
      }

      if (!payload?.tx?.data && !payload?.tx?.to) {
        throw new Error('Invalid transaction request object.');
      }

      if (sourceChain === ChainType.SOLANA) {
        setSigningStatus?.();
        const txBuffer = Buffer.from(payload.tx.data.slice(2), 'hex');
        const transaction = VersionedTransaction.deserialize(txBuffer);

        const latestBlockhash = await connection.getLatestBlockhash();
        (
          transaction.message as unknown as { recentBlockhash: string }
        ).recentBlockhash = latestBlockhash.blockhash;

        const signedTransaction = await signTransaction?.(transaction);

        setBridgingStatus?.();
        const signature = await connection.sendRawTransaction(
          signedTransaction!.serialize(),
          {
            maxRetries: 3,
            skipPreflight: false,
          },
        );
        return signature;
        // pollingStatus = await startPollingStatus(orderId);
      } else {
        const spenderAddress = payload.tx.to;
        if (!spenderAddress) {
          throw new Error(
            "Transaction request is missing the 'to' address (spender).",
          );
        }
        setSigningStatus?.();
        if (spenderAddress) {
          const allowance = await publicClient?.readContract({
            address: selectedToken.address as `0x${string}`,
            abi: erc20Abi,
            functionName: 'allowance',
            args: [activeWalletAddress as `0x${string}`, spenderAddress],
          });

          const allExpenseCost =
            BigInt(payload.prependedOperatingExpenseCost) +
            BigInt(amountInNativeDecimals);
          if ((allowance as bigint) < allExpenseCost) {
            const tx = await writeContractAsync({
              address: selectedToken.address as `0x${string}`,
              abi: erc20Abi,
              functionName: 'approve',
              args: [spenderAddress, allExpenseCost],
            });
            const receipt = await publicClient?.waitForTransactionReceipt({
              hash: tx as `0x${string}`,
            });
            if (receipt?.status === 'success') {
              console.log('Approve transaction successfully! ✅');
            } else {
              // Throw an error if the approve transaction failed
              throw new Error(
                `Approve transaction failed or receipt not found. Status: ${receipt?.status}`,
              );
            }
          }
          // const permitEnvelope = await permitEvmUsdc(
          //   activeWalletAddress,
          //   spenderAddress,
          //   sourceChain,
          // );
          // console.log({ permitEnvelope });

          // params.set('prependOperatingExpenses', String(permitEnvelope));

          // const url = `${DLN_BASE}/dln/order/create-tx?${params.toString()}`;

          // const res = await fetch(url, { method: 'GET' });
          // if (!res.ok) {
          //   throw new Error('deBridge DLN create-tx failed');
          // }

          // const payload = await res.json();
          const txHash = await walletClient?.sendTransaction(payload.tx);
          console.log({ txHash });
          setBridgingStatus?.();
          const receipt = await publicClient?.waitForTransactionReceipt({
            hash: txHash as `0x${string}`,
          });
          if (!receipt) {
            throw new Error('Transaction failed');
          }
          return txHash;
          // pollingStatus = await startPollingStatus(orderId);
        }
      }

      // if (pollingStatus?.ok) {
      //   const amount = pollingStatus.data.orderStruct.takeOffer.amount;
      //   if (Number(amount) < 5000000) {
      //     throw new Error(
      //       `Received ${amount} USDC on Arbitrum, below HyperLiquid’s 5 USDC minimum deposit requirement`,
      //     );
      //   }
      //   const formattedAmount = formatUnits(BigInt(amount), 6);
      //   await evmWalletService.transfer(
      //     wallet?.ethereumAddress ?? '',
      //     ARBITRUM_HYPERCORE_BRIDGE,
      //     formattedAmount,
      //     HYPERLIQUID_USDC_MINT,
      //     'USDC',
      //   );

      //   if (targetChain === ChainType.HYPERCORE_SPOT) {
      //     await collectHyperliquidBalance({
      //       walletAddress: wallet?.ethereumAddress ?? '',
      //       direction: 'toSpot',
      //       amount: formattedAmount,
      //     });
      //   }

      //   setDepositStatus({
      //     status: DepositStatus.COMPLETED,
      //     token: selectedToken?.symbol ?? '',
      //     amount: formattedAmount,
      //   });
      // }
    }
  };

  // const startPollingStatus = (orderId: string) => {
  //   return new Promise<{ ok: boolean; data: DlnOrder }>((resolve) => {
  //     const poll = async () => {
  //       try {
  //         const res = await getDlnOrderDetail(orderId);

  //         console.log('DLN order status poll', res);
  //         const status = res.status;
  //         if (
  //           status === 'Fulfilled' ||
  //           status === 'ClaimedUnlock' ||
  //           status === 'SentUnlock'
  //         ) {
  //           clearInterval(timer);
  //           resolve({ ok: true, data: res });
  //         }

  //         if (
  //           status === 'OrderCancelled' ||
  //           status === 'SentOrderCancel' ||
  //           status === 'None'
  //         ) {
  //           clearInterval(timer);
  //           resolve({ ok: false, data: res });
  //         }
  //       } catch (e) {
  //         console.error('poll error', e);
  //       }
  //     };

  //     // immediate first check
  //     poll();
  //     const timer = setInterval(poll, 2000);
  //   });
  // };

  return { buildQuoteAndSend };
}
