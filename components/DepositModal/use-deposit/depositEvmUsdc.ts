import { erc20Abi, parseUnits } from 'viem';
import { usePublicClient, useSwitchChain, useWriteContract } from 'wagmi';
import { useChainId } from 'wagmi';
import { useCallback, useEffect } from 'react';
import {
  ChainType,
  DepositStatus,
  useDepositStatus,
  useTargetChain,
} from '../store';
import {
  getEvmChainId,
  getEvmUsdcContractAddress,
  getChainName,
} from './utils';
import { useActiveWallet } from '@/context/wallet';
import { getAccountInfo, lighterService } from '@/services/lighter';
import { recordLighterDepositActivity } from '@/api/activity';
import { _setTimeout } from '.';
import { retry } from '@/lib/retry';
// import { useBridge } from '@/services/OrderService/hooks/bridge/useBridge';
// import { collectHyperliquidBalance } from '@/services/OrderService/hooks/bridge/collectHyperliquidBalance';

// const getBridgeNetwork = (chain: ChainType) => {
//   switch (chain) {
//     case ChainType.ETHEREUM:
//       return 'eth_usdc';
//     case ChainType.ARBITRUM:
//       return 'arb_usdc';
//     case ChainType.BASE:
//       return 'base_usdc';
//     case ChainType.BSC:
//       return 'bsc_usdc';
//     default:
//       return 'eth_usdc';
//   }
// };

let getBridgeStatusInterval: NodeJS.Timeout | undefined;

export const useDepositEvmUsdc = () => {
  const { wallet } = useActiveWallet();
  const evmAddress = wallet?.ethereumAddress;
  const chainId = useChainId();
  const accountInfo = getAccountInfo();
  // const handleBridge = useBridge();
  const [, setDepositStatus] = useDepositStatus();
  const [targetChain] = useTargetChain();

  const { writeContractAsync } = useWriteContract();

  const publicClient = usePublicClient();
  const { switchChainAsync } = useSwitchChain();

  useEffect(() => {
    if (!evmAddress && getBridgeStatusInterval) {
      clearInterval(getBridgeStatusInterval);
      getBridgeStatusInterval = undefined;
    }
  }, [evmAddress]);

  useEffect(() => {
    const accountOpening = async () => {
      const lighterFirstDepositBridgeId = localStorage.getItem(
        'lighter_first_deposit_bridge_id',
      );
      if (
        !getBridgeStatusInterval &&
        lighterFirstDepositBridgeId &&
        wallet?.ethereumAddress
      ) {
        const res = await lighterService.getBridgeStatus(
          wallet.ethereumAddress!,
        );
        if (
          res?.find(
            (item) =>
              String(item.id) === lighterFirstDepositBridgeId &&
              item.status === 'completed',
          )
        ) {
          const accountList = await lighterService.getAccountList(
            wallet.ethereumAddress!,
          );
          const accountIndex = accountList[0].account_index;
          try {
            await retry(() =>
              wallet?.walletAPI?.lighterChangeKey({
                lighter_account_index: accountIndex!,
                wallet_address: wallet?.ethereumAddress,
              }),
            );
            localStorage.removeItem('retry_request_change_key');
          } catch (_error) {
            localStorage.setItem(
              'retry_request_change_key',
              JSON.stringify(true),
            );
          }
          if (getBridgeStatusInterval) {
            clearInterval(getBridgeStatusInterval);
            getBridgeStatusInterval = undefined;
          }
          localStorage.removeItem('lighter_first_deposit_bridge_id');
        }
      }
    };
    accountOpening();
    getBridgeStatusInterval = setInterval(() => {
      accountOpening();
    }, 5000);
  }, [wallet, wallet?.ethereumAddress]);

  const transferUsdc = useCallback(
    async (
      selectedChain: ChainType,
      toAddress: string,
      payAmountInNative: string,
      decimal: number,
    ) => {
      if (!evmAddress) {
        throw new Error('Wallet client not found');
      }

      const selectedChainId = getEvmChainId(selectedChain);
      if (chainId !== selectedChainId) {
        await switchChainAsync({ chainId: selectedChainId });
      }
      const contract = getEvmUsdcContractAddress(
        selectedChain,
      ) as `0x${string}`;
      const payAmountInNativeDecimals = parseUnits(payAmountInNative, decimal);

      setDepositStatus({
        status: DepositStatus.SIGNING,
        currentStep: 1,
        totalSteps: 3,
      });
      const tx = await writeContractAsync({
        address: contract,
        abi: erc20Abi,
        functionName: 'transfer',
        args: [toAddress as `0x${string}`, payAmountInNativeDecimals],
      });
      // await new Promise((r) => {
      //   setTimeout(() => r(''), 3000);
      // });

      setDepositStatus({
        status: DepositStatus.DEPOSITING,
        currentStep: 2,
        totalSteps: 3,
        fromChainName: getChainName(selectedChain),
        toChainName:
          targetChain === ChainType.HYPERCORE_SPOT
            ? 'HyperCore Spot'
            : targetChain === ChainType.HYPERCORE
              ? 'HyperCore'
              : 'Lighter',
      });
      const receipt = await publicClient?.waitForTransactionReceipt({
        hash: tx as `0x${string}`,
      });
      if (!receipt) {
        throw new Error('Transaction failed');
      }
      // const tx = await new Promise((r) => {
      //   setTimeout(() => r('0x123'), 3000);
      // });

      setDepositStatus({
        status: DepositStatus.BRIDGING,
        currentStep: 3,
        totalSteps: 3,
        toChainName:
          targetChain === ChainType.HYPERCORE_SPOT ||
          targetChain === ChainType.HYPERCORE
            ? 'HyperCore'
            : 'Lighter',
      });

      if (targetChain === ChainType.LIGHTER) {
        let source_chain_id: string;
        if (selectedChain === ChainType.ARBITRUM) {
          source_chain_id = '42161';
        } else if (selectedChain === ChainType.AVALANCHE) {
          source_chain_id = '43114';
        } else if (selectedChain === ChainType.BASE) {
          source_chain_id = '8453';
        } else if (selectedChain === ChainType.HYPEREVM) {
          source_chain_id = '999';
        }
        await new Promise((r) => {
          getBridgeStatusInterval = setInterval(async () => {
            const res = await lighterService.getBridgeStatus(
              wallet.ethereumAddress!,
            );
            if (
              !accountInfo &&
              !localStorage.getItem('lighter_first_deposit_bridge_id')
            ) {
              const pendingDeposit = res?.find(
                (item) =>
                  item.status === 'pending' &&
                  item.source_chain_id === source_chain_id,
              );
              if (pendingDeposit) {
                localStorage.setItem(
                  'lighter_first_deposit_bridge_id',
                  String(pendingDeposit.id),
                );
              }
            }
            if (
              res?.find(
                (item) =>
                  item.status === 'completed' &&
                  item.source_chain_id === source_chain_id,
              ) &&
              !res?.find(
                (item) =>
                  item.status === 'pending' &&
                  item.source_chain_id === source_chain_id,
              )
            ) {
              if (getBridgeStatusInterval) {
                clearInterval(getBridgeStatusInterval);
                getBridgeStatusInterval = undefined;
              }
              localStorage.removeItem('lighter_first_deposit_bridge_id');
              setDepositStatus({
                status: DepositStatus.COMPLETED,
                token: 'USDC',
                amount: payAmountInNative,
              });
              const timeout = setTimeout(() => {
                setDepositStatus({
                  status: DepositStatus.IDLE,
                });
              }, 5000);
              _setTimeout(timeout);
              const accountList = await lighterService.getAccountList(
                wallet.ethereumAddress!,
              );
              const accountIndex = accountList[0].account_index;
              try {
                await retry(() =>
                  wallet?.walletAPI?.lighterChangeKey({
                    lighter_account_index: accountIndex!,
                    wallet_address: evmAddress,
                  }),
                );
                localStorage.removeItem('retry_request_change_key');
              } catch (_error) {
                localStorage.setItem(
                  'retry_request_change_key',
                  JSON.stringify(true),
                );
              }
              recordLighterDepositActivity({
                accountIndex: accountIndex,
                l1Address: wallet.ethereumAddress!,
              });
              r('');
            } else if (
              res?.find(
                (item) =>
                  item.status === 'error' &&
                  item.source_chain_id === source_chain_id,
              ) &&
              !res?.find(
                (item) =>
                  item.status === 'pending' &&
                  item.source_chain_id === source_chain_id,
              )
            ) {
              if (getBridgeStatusInterval) {
                clearInterval(getBridgeStatusInterval);
                getBridgeStatusInterval = undefined;
              }
              localStorage.removeItem('lighter_first_deposit_bridge_id');
              r('');
              throw new Error(
                res?.find((item) => item.status === 'error')?.description,
              );
            }
          }, 5000);
        });
      }
      // // trigger bridge
      // await handleBridge({
      //   uiAmount: payAmountInNative,
      //   sourceAddress: toAddress,
      //   sourceNetwork: getBridgeNetwork(selectedChain),
      //   targetNetwork: 'hypercore',
      //   targetAddress: evmAddress,
      //   depositTxHash: tx as `0x${string}`,
      // });
      // if (targetChain === ChainType.HYPERCORE_SPOT) {
      //   await collectHyperliquidBalance('toSpot', payAmountInNative);
      // }
      // await new Promise((r) => {
      //   setTimeout(() => r(''), 5000);
      // });
      return tx;
    },
    [
      wallet,
      evmAddress,
      chainId,
      setDepositStatus,
      writeContractAsync,
      targetChain,
      publicClient,
      switchChainAsync,
      accountInfo,
    ],
  );
  return {
    transferUsdc,
  };
};
