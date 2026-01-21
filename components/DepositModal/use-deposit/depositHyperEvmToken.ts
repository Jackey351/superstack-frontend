import { Address, erc20Abi, parseUnits } from 'viem';
import {
  usePublicClient,
  useSwitchChain,
  useWriteContract,
  useSignTypedData,
  useSendTransaction,
} from 'wagmi';
import { useChainId } from 'wagmi';
import { useCallback } from 'react';
import {
  ChainType,
  DepositStatus,
  useActiveWalletAddress,
  useDepositStatus,
} from '../store';
import { getEvmChainId, getChainName } from './utils';
import { useActiveWallet } from '@/context/wallet';
import { AccountToken } from '@/components/ActiveWallet/context/tokenPresets';
import { collectHyperliquidBalance } from '@/services/OrderService/hooks/bridge/collectHyperliquidBalance';
import { wagmiConfig } from '@/context/wagmi';
import { hyperliquidService as superstackHyperliquidService } from '@/services/hyperliquid';
import { useAccountTokenList } from '@/components/ActiveWallet/hooks/use-account-token-list';
import { isSpotUSDC } from '@/constants';
import { ExchangeClient, HttpTransport } from '@nktkas/hyperliquid';
import { getForwardAddress } from '@/services/lighter';

export const useDepositHyperEvmToken = () => {
  const { wallet } = useActiveWallet();
  const evmAddress = wallet?.ethereumAddress;
  const chainId = useChainId();
  const [, setDepositStatus] = useDepositStatus();
  const { writeContractAsync } = useWriteContract();
  const { sendTransactionAsync } = useSendTransaction();
  const publicClient = usePublicClient();
  const { switchChainAsync } = useSwitchChain();
  const { signTypedDataAsync } = useSignTypedData({ config: wagmiConfig });
  const { tokenList } = useAccountTokenList();
  const { evmForwardAddress } = getForwardAddress();
  const [activeWalletAddress] = useActiveWalletAddress();

  const transferHyperEvmToken = useCallback(
    async (
      selectedChain: ChainType,
      token: AccountToken & {
        id: string;
        type: string;
      },
      payAmountInNative: string,
      targetChain: ChainType,
    ) => {
      if (!evmAddress) {
        throw new Error('Wallet client not found');
      }

      setDepositStatus({
        status: DepositStatus.DEPOSITING,
        fromChainName: getChainName(selectedChain),
        toChainName:
          targetChain === ChainType.LIGHTER ? 'Lighter' : 'Hypercore Spot',
      });

      const selectedChainId = getEvmChainId(selectedChain);
      if (chainId !== selectedChainId) {
        await switchChainAsync({ chainId: selectedChainId });
      }
      const decimals =
        token.symbol === 'HYPE'
          ? 18
          : await publicClient?.readContract({
              address: token.tokenAddress as Address,
              abi: erc20Abi,
              functionName: 'decimals',
            });

      const payAmountInNativeDecimals = parseUnits(
        payAmountInNative,
        decimals!,
      );

      const handleUSDC = async () => {
        const allowance = await publicClient?.readContract({
          address: token.tokenAddress as Address,
          abi: erc20Abi,
          functionName: 'allowance',
          args: [
            activeWalletAddress as Address,
            token.protocolAddress as Address,
          ],
        });

        if (
          allowance !== undefined &&
          allowance < BigInt(payAmountInNativeDecimals)
        ) {
          const tx = await writeContractAsync({
            address: token.tokenAddress as Address,
            abi: erc20Abi,
            functionName: 'approve',
            args: [token.protocolAddress as Address, payAmountInNativeDecimals],
          });
          // wait for approve
          const receipt = await publicClient?.waitForTransactionReceipt({
            hash: tx as Address,
          });

          if (!receipt || receipt.status !== 'success') {
            throw new Error('Transaction failed');
          }
        }

        return await writeContractAsync({
          address: token.protocolAddress as Address,
          abi: [
            {
              inputs: [
                {
                  internalType: 'uint256',
                  name: 'amount',
                  type: 'uint256',
                },
                {
                  internalType: 'uint32',
                  name: 'destinationDex',
                  type: 'uint32',
                },
              ],
              name: 'deposit',
              outputs: [],
              stateMutability: 'nonpayable',
              type: 'function',
            },
          ],
          functionName: 'deposit',
          args: [payAmountInNativeDecimals, 4294967295],
        });
      };

      const tx =
        token.symbol === 'HYPE'
          ? await sendTransactionAsync({
              to: token.systemAddress as Address,
              value: payAmountInNativeDecimals,
            })
          : token.symbol === 'USDC'
            ? await handleUSDC()
            : await writeContractAsync({
                address: token.tokenAddress as Address,
                abi: erc20Abi,
                functionName: 'transfer',
                args: [
                  (targetChain === ChainType.LIGHTER
                    ? evmForwardAddress
                    : token.systemAddress) as Address,
                  payAmountInNativeDecimals,
                ],
              });

      const receipt = await publicClient?.waitForTransactionReceipt({
        hash: tx as Address,
      });

      if (!receipt || receipt.status !== 'success') {
        throw new Error('Transaction failed');
      }

      if (targetChain === ChainType.LIGHTER) {
        return tx;
      }
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      const signTypedDataWrapper = async (args: any) => {
        // Get current active chain id (number)
        const activeChainId = await publicClient?.getChainId();
        const patched = {
          ...args,
          domain: {
            ...args.domain,
            chainId: Number(activeChainId),
          },
        };
        const res = await signTypedDataAsync(patched);
        return res;
      };

      const exchangeClient = new ExchangeClient({
        wallet: {
          address: activeWalletAddress as Address,
          signTypedData: signTypedDataWrapper,
        },
        signatureChainId: '0x3e7',
        transport: new HttpTransport(),
      });
      try {
        await exchangeClient?.spotSend({
          amount: payAmountInNative,
          destination: wallet.ethereumAddress as Address,
          token: `${token.symbol}:${token.hypercoreAddress as Address}`,
        });
      } catch (error: unknown) {
        console.log(error);
        if (
          error instanceof Error &&
          error.message.includes('Must deposit before performing actions')
        ) {
          const spotUSDC = tokenList.find((token) =>
            isSpotUSDC(token.hypercoreAddress ?? ''),
          )!;

          await superstackHyperliquidService.orders?.spotSend(
            {
              amount: payAmountInNative,
              destination: activeWalletAddress as Address,
              token: `${spotUSDC.symbol}:${spotUSDC.hypercoreAddress as Address}`,
            },
            {
              mainAddressForSigner: wallet?.ethereumMainAddress ?? '',
              isUnifiedMode: wallet?.isMainUnifiedMode ?? false,
            },
          );

          await collectHyperliquidBalance({
            walletAddress: activeWalletAddress,
            direction: 'toPerps',
            amount: '1',
            mainAddressForSigner: wallet?.ethereumMainAddress ?? '',
            isUnifiedMode: wallet?.isMainUnifiedMode ?? false,
          });

          await exchangeClient?.spotSend({
            amount: payAmountInNative,
            destination: wallet.ethereumAddress as Address,
            token: `${token.symbol}:${token.hypercoreAddress as Address}`,
          });
        }
      }

      // if (targetChain === ChainType.HYPERCORE) {
      //   await collectHyperliquidBalance({
      //     walletAddress: wallet.ethereumAddress,
      //     direction: 'toPerps',
      //     amount: payAmountInNative,
      //   });
      //   // await exchangeClient?.sendAsset({
      //   //   destination: wallet.ethereumAddress,
      //   //   sourceDex: 'spot',
      //   //   destinationDex: '',
      //   //   token: `${token.symbol}:${token.hypercoreAddress as Address}`,
      //   //   amount: payAmountInNative,
      //   // });
      // }

      return tx;
    },
    [
      evmAddress,
      setDepositStatus,
      chainId,
      publicClient,
      sendTransactionAsync,
      writeContractAsync,
      activeWalletAddress,
      switchChainAsync,
      signTypedDataAsync,
      wallet?.ethereumAddress,
      wallet?.ethereumMainAddress,
      wallet?.isMainUnifiedMode,
      tokenList,
      evmForwardAddress,
    ],
  );
  return {
    transferHyperEvmToken,
  };
};
