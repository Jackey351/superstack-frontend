import { fetchBridgeStatus, requestBridge } from '@/api/bridge';
import { useActiveWalletAddress } from '@/components/DepositModal/store';
import { useActiveWallet } from '@/context/wallet';
import { useCallback } from 'react';
import { useSearchParams } from 'next/navigation';
import {
  buildBridgeEvmSignature,
  getBridgeSignTypedData,
} from './buildBridgeEvmSignature';
import { LAST_BRIDGE_TX_ID } from '@/constants';
import { AxiosError } from 'axios';
import { signMessageV2 } from '@/api/signV2';
import { v4 as uuidv4 } from 'uuid';
import { Network } from 'superstack-wallet-sdk';

export type BridgeNetwork =
  | 'solana'
  | 'hypercore'
  | 'hyperevm'
  | 'hyperevm_hype'
  | 'solana_usdc'
  | 'eth_usdc'
  | 'arb_usdc'
  | 'base_usdc'
  | 'bsc_usdc'
  | 'ach_usd'
  | 'lighter_usdc';

export function useBridge() {
  const { wallet } = useActiveWallet();
  const [activeWalletAddress] = useActiveWalletAddress();
  const ethereumAddress = wallet?.ethereumAddress;
  const searchParams = useSearchParams();
  const isDryRun = !!searchParams.get('dryRun');
  const isDev = process.env.NODE_ENV === 'development';

  const normalizeAddress = useCallback((address: string) => {
    return address.startsWith('0x') ? address.toLowerCase() : address;
  }, []);

  const handleBridge = useCallback(
    async ({
      uiAmount,
      sourceAddress,
      sourceNetwork,
      targetNetwork,
      targetAddress,
      depositTxHash,
    }: {
      uiAmount: string;
      sourceAddress?: string;
      sourceNetwork: BridgeNetwork;
      targetNetwork: BridgeNetwork;
      targetAddress?: string;
      depositTxHash?: string;
    }) => {
      if (
        !wallet?.userId ||
        !wallet.forwardSolanaAddress ||
        !wallet.solanaAddress ||
        !wallet.ethereumAddress
      ) {
        throw new Error('Wallet not found');
      }
      if (sourceNetwork === targetNetwork) {
        throw new Error('Source and target networks cannot be the same');
      }
      const deadline = Math.floor(Date.now() / 1000) + 60;
      const bridgeRequestId = uuidv4();
      const _sourceAddress = sourceAddress
        ? sourceAddress
        : sourceNetwork === 'solana' || sourceNetwork === 'solana_usdc'
          ? wallet.forwardSolanaAddress
          : wallet.ethereumAddress;
      const _targetAddress = targetAddress
        ? targetAddress
        : targetNetwork === 'solana'
          ? wallet.solanaAddress
          : wallet.ethereumAddress;
      const normalizedSourceAddress = normalizeAddress(_sourceAddress);
      const normalizedTargetAddress = normalizeAddress(_targetAddress);
      const buildBridgeSignatureParams: Parameters<
        typeof buildBridgeEvmSignature
      >[0] = {
        sourceAddress: normalizedSourceAddress,
        sourceNetwork,
        uiAmount,
        targetNetwork,
        targetAddress: normalizedTargetAddress,
        deadline,
      };
      if (isDryRun || isDev) {
        console.log('buildBridgeSignatureParams: ', buildBridgeSignatureParams);
      }
      // const message = await buildBridgeEvmSignature(buildBridgeSignatureParams);
      // const signature = await signEvmMessage({
      //   rawMessage: message,
      //   wallet,
      // });
      const signature = await signMessageV2({
        user_id: wallet.userId,
        address:
          ethereumAddress && ethereumAddress.startsWith('0x')
            ? ethereumAddress.toLowerCase()
            : (ethereumAddress ?? ''),
        network: Network.Ethereum,
        tx: {
          EthereumEip712: getBridgeSignTypedData(buildBridgeSignatureParams),
        },
      });
      const requestBridgeParams: Parameters<typeof requestBridge>[0] = {
        user_id: wallet.userId,
        user_address: normalizedSourceAddress,
        user_network: sourceNetwork,
        target_address: normalizedTargetAddress,
        target_network: targetNetwork,
        amount_in: uiAmount,
        deadline,
        sig: signature,
        request_id: bridgeRequestId,
        extra: {
          tx_hash: depositTxHash,
          user_original_address: activeWalletAddress,
        },
      };
      if (isDryRun || isDev) {
        console.log('requestBridgeParams: ', requestBridgeParams);
        if (isDryRun) {
          return {
            transactionId: 'dry-run',
            paid: '0',
            payable: '0',
            receivable: '0',
            received: '0',
            requestId: bridgeRequestId,
          };
        }
      }
      await new Promise((resolve) => setTimeout(resolve, 1000));
      let res: Awaited<ReturnType<typeof requestBridge>> | null = null;
      try {
        res = await requestBridge(requestBridgeParams);
        // res = await retry(() => requestBridge(requestBridgeParams));
      } catch (error) {
        if (error instanceof AxiosError) {
          let message =
            error.response?.data?.message ??
            error?.response?.data?.error ??
            error.message;
          if (error.response?.data?.transaction_id) {
            message += `, requestId: ${error.response?.data?.transaction_id}`;
          }
          message += `, clientRequestId: ${bridgeRequestId}`;
          throw new Error(message);
        }
        throw error;
      }
      let statusRes: Awaited<ReturnType<typeof fetchBridgeStatus>> | null =
        null;
      localStorage.setItem(LAST_BRIDGE_TX_ID, res.transaction_id);
      statusRes = await fetchBridgeStatus(res.transaction_id);
      while (true) {
        if (statusRes?.pay_status === 'confirmed') {
          break;
        }
        if ((statusRes?.pay_status ?? '').endsWith('error')) {
          localStorage.removeItem(LAST_BRIDGE_TX_ID);
          throw new Error(
            `${statusRes.message}, requestId: ${statusRes.transaction_id}, clientRequestId: ${bridgeRequestId}`,
          );
        }
        await new Promise((resolve) => setTimeout(resolve, 1000));
        statusRes = await fetchBridgeStatus(res.transaction_id);
      }
      localStorage.removeItem(LAST_BRIDGE_TX_ID);

      return {
        transactionId: statusRes.transaction_id,
        paid: statusRes.paid,
        payable: statusRes.payable,
        receivable: statusRes.receivable,
        received: statusRes.received,
        requestId: bridgeRequestId,
      };
    },
    [
      activeWalletAddress,
      ethereumAddress,
      isDev,
      isDryRun,
      normalizeAddress,
      wallet?.ethereumAddress,
      wallet?.forwardSolanaAddress,
      wallet?.userId,
      wallet?.solanaAddress,
    ],
  );

  return handleBridge;
}
