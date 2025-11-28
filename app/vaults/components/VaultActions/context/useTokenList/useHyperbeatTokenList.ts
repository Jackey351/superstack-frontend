import { useEffect, useMemo } from 'react';
import BigNumber from 'bignumber.js';
import { useHyperliquidAccountInfo } from '@/hooks/use-hyperliquid-account-info';
import { VaultActionsType } from '../types';
import { hyperbeatVaultsContractMap } from '@/context/vault/hyperbeat/hyperbeatVaultsContractMap';
import { getHyperliquidCoinInfo } from '@/services/OrderService/utils/getHyperliquidCoinInfo';
import { TokenChain } from '@/services/OrderService/types';
import { truthy } from '@/lib/utils';
import { useHyperliquidMarketData } from '@/hooks/use-hyperliquid-market-data';
import { useReadContracts } from 'wagmi';
import { VaultActionsToken } from '.';
import { useActiveWallet } from '@/context/wallet';
import { formatUnits } from 'viem';
import { useVault } from '@/hooks/use-vault';

const hyperbeatVaultsBalanceOfAbi = [
  {
    inputs: [
      {
        internalType: 'address',
        name: 'account',
        type: 'address',
      },
    ],
    name: 'balanceOf',
    outputs: [
      {
        internalType: 'uint256',
        name: '',
        type: 'uint256',
      },
    ],
    stateMutability: 'view',
    type: 'function',
  },
] as const;
const totalSupplyAbi = [
  {
    inputs: [],
    name: 'totalSupply',
    outputs: [
      {
        internalType: 'uint256',
        name: '',
        type: 'uint256',
      },
    ],
    stateMutability: 'view',
    type: 'function',
  },
] as const;

export function useHyperbeatTokenList({
  isOpen,
  type,
  selectedVaultAddress,
}: {
  isOpen: boolean;
  type: VaultActionsType;
  selectedVaultAddress?: string;
}) {
  const { wallet } = useActiveWallet();
  const { hyperliquidUserData } = useHyperliquidAccountInfo();
  const { hyperCoreMarketData } = useHyperliquidMarketData();
  const {
    hyperbeat: { hyperbeatVaultList },
  } = useVault();

  const depositableTokenInfos = useMemo(() => {
    const contractInfo = hyperbeatVaultsContractMap.get(
      selectedVaultAddress?.toLowerCase() ?? '',
    );
    if (!contractInfo) return [];
    return contractInfo.depositableTokens
      .map((token) => {
        const tokenInfo = getHyperliquidCoinInfo({
          pairName: `${token}_USDC`,
          chain: TokenChain.HyperCore,
          hyperCoreMarketData,
          spotBalances: hyperliquidUserData?.spotBalances ?? [],
        });
        if (!tokenInfo || !tokenInfo.hyperevmAddress) return null;
        return {
          key: token,
          value: tokenInfo,
        };
      })
      .filter(truthy);
  }, [
    hyperCoreMarketData,
    hyperliquidUserData?.spotBalances,
    selectedVaultAddress,
  ]);

  const { data: balanceData, refetch: refetchBalanceData } = useReadContracts({
    contracts: depositableTokenInfos.map((token) => ({
      chainId: 999,
      address: token.value.hyperevmAddress,
      functionName: 'balanceOf',
      abi: hyperbeatVaultsBalanceOfAbi,
      args: [wallet?.ethereumMainAddress],
    })),
    query: {
      enabled: !!wallet?.ethereumMainAddress,
      refetchInterval: isOpen ? 5000 : false,
    },
  });
  const dnVaults = useMemo(() => {
    return Array.from(hyperbeatVaultsContractMap.entries()).filter(
      ([_, value]) => value.key.includes('dn'),
    );
  }, []);
  const { data: totalSupplyData, refetch: refetchTotalSupplyData } =
    useReadContracts({
      contracts: dnVaults.map(([address]) => ({
        chainId: 999,
        address: address as `0x${string}`,
        functionName: 'totalSupply',
        abi: totalSupplyAbi,
        args: [],
      })),
      query: {
        enabled: !!wallet?.ethereumMainAddress,
        refetchInterval: isOpen ? 5000 : false,
      },
    });

  const depositableTokenList = useMemo(() => {
    return depositableTokenInfos
      .map((token) => {
        const balanceIndex = depositableTokenInfos.findIndex(
          (t) => t.key === token.key,
        );
        const balance = balanceData?.[balanceIndex].result;
        const hyperevmAmountNative =
          typeof balance === 'bigint'
            ? formatUnits(balance, token.value.hyperevmDecimals)
            : '0';
        const hyperevmAmountUSD = BigNumber(hyperevmAmountNative)
          .multipliedBy(token.value.currentPriceInUSD)
          .toString();
        const result: VaultActionsToken = {
          id: `hyperbeat-${token.key}`,
          name: token.value.displaySymbol,
          symbol: token.value.symbol,
          decimals: token.value.sizeDecimals,
          hyperevmDecimals: token.value.hyperevmDecimals,
          hypercoreAddress: token.value.address,
          amountNative: BigNumber(token.value.withdrawableBalanceInNative)
            .plus(hyperevmAmountNative)
            .toString(),
          amountUSD: BigNumber(token.value.withdrawableBalanceInUSD)
            .plus(hyperevmAmountUSD)
            .toString(),
          usdPrice: Number(token.value.currentPriceInUSD),
          imageUrl: token.value.imageUrl,
          isHyperPerpsUSDC: false,
          isHyperSpotUSDC: false,
          isHYPE: token.value.isHype,
          hypercoreIndex: token.value.hyperliquidCoinSymtemAddressIndex,
          hyperevmAddress: token.value.hyperevmAddress,
          hyperevmAmountNative,
          hyperevmAmountUSD,
        };
        const contractInfo = hyperbeatVaultsContractMap.get(
          selectedVaultAddress?.toLowerCase() ?? '',
        );
        if (contractInfo?.key.startsWith('dn')) {
          const index = dnVaults.findIndex(
            ([address]) => address === selectedVaultAddress?.toLowerCase(),
          );
          const totalSupply =
            typeof totalSupplyData?.[index].result === 'bigint'
              ? Number(formatUnits(totalSupplyData?.[index].result, 18))
              : 0;
          result.hyperbeat = {
            capacity: {
              max: contractInfo?.maxCapacity ?? 0,
              current: totalSupply,
              tokenSymbol: contractInfo?.capacityTokenSymbol ?? '',
            },
          };
        }
        return result;
      })
      .filter(truthy);
  }, [
    balanceData,
    depositableTokenInfos,
    dnVaults,
    selectedVaultAddress,
    totalSupplyData,
  ]);

  useEffect(() => {
    const refetch = () => {
      refetchBalanceData();
      refetchTotalSupplyData();
    };
    window.addEventListener('hyperbeat-deposit-withdraw-success', refetch);
    return () => {
      window.removeEventListener('hyperbeat-deposit-withdraw-success', refetch);
    };
  }, [refetchBalanceData, refetchTotalSupplyData]);

  return useMemo<{
    availableTokenList: VaultActionsToken[];
    destinationTokenList: VaultActionsToken[];
  }>(() => {
    switch (type) {
      case VaultActionsType.HyperbeatDeposit: {
        return {
          availableTokenList: depositableTokenList,
          destinationTokenList: [],
        };
      }
      case VaultActionsType.HyperbeatWithdraw: {
        const contractInfo = hyperbeatVaultsContractMap.get(
          selectedVaultAddress?.toLowerCase() ?? '',
        );
        const vaultInfo = hyperbeatVaultList.find(
          (vault) =>
            vault.vaultInfo.address.toLowerCase() ===
            selectedVaultAddress?.toLowerCase(),
        );
        if (!vaultInfo || !contractInfo) {
          return {
            availableTokenList: [],
            destinationTokenList: [],
          };
        }
        return {
          availableTokenList: [
            {
              id: `hyperbeat-${vaultInfo.balance.symbol}`,
              name: vaultInfo.balance.symbol,
              symbol: vaultInfo.balance.symbol,
              decimals: vaultInfo.balance.decimals,
              hyperevmDecimals: vaultInfo.balance.decimals,
              hypercoreAddress: '',
              amountNative: vaultInfo.balance.native,
              amountUSD: vaultInfo.balance.usd,
              usdPrice: Number(vaultInfo.balance.usdPrice),
              imageUrl: vaultInfo.imageUrl ?? '',
              isHyperPerpsUSDC: false,
              isHyperSpotUSDC: false,
              isHYPE: false,
              hypercoreIndex: -1,
              hyperevmAddress: vaultInfo.balance.contract,
              hyperevmAmountNative: vaultInfo.balance.native,
              hyperevmAmountUSD: vaultInfo.balance.usd,
            },
          ],
          destinationTokenList: depositableTokenList.filter((token) =>
            contractInfo.withdrawableTokens.includes(token.symbol),
          ),
        };
      }
      default: {
        return {
          availableTokenList: [],
          destinationTokenList: [],
        };
      }
    }
  }, [depositableTokenList, hyperbeatVaultList, selectedVaultAddress, type]);
}
