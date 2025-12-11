import {
  useQueries,
  useQuery,
  useQueryClient,
  UseQueryResult,
} from '@tanstack/react-query';
import { useCallback, useMemo } from 'react';
import { hyperbeatVaultsContractMap } from './hyperbeatVaultsContractMap';
import {
  HyperbeatVaultApy,
  fetchHyperbeatVaultApy,
  fetchHyperbeatVaultPoints,
  fetchHyperbeatVaultsInfos,
  fetchHyperbeatVaultsTvlInfos,
  fetchHyperbeatVaultYieldEarned,
  HyperbeatVaultYieldEarned,
} from '@/api/hyperbeat';
import { HyperbeatVault } from '@/api/hyperbeat';
import { useActiveWallet } from '@/context/wallet';
import { useReadContracts } from 'wagmi';
import { formatUnits } from 'viem';
import { pick } from 'lodash-es';
import BigNumber from 'bignumber.js';
import { VAULT_CONFIGS_AUGUST } from './VAULT_CONFIGS_AUGUST';
import { VAULT_CONFIGS_MIDAS } from './VAULT_CONFIGS_MIDAS';
import { VAULT_CONFIGS_MIDAS_DN } from './VAULT_CONFIGS_MIDAS_DN';
import { IS_HYPERBEAT_ENABLED } from '@/constants';

export interface HyperbeatVaultSummary
  extends Pick<
    HyperbeatVault,
    | 'vaultInfo'
    | 'metadata'
    | 'currentAPY'
    | 'currentTVL'
    | 'currentPositions'
    | 'history'
    | 'metadata'
    | 'currentVolume'
    | 'currentPnL'
  > {
  apyInPercentage: string;
  vaultConfig?: (typeof config)[number];
  apy?: HyperbeatVaultApy;
  tvl: string;
  imageUrl: string | undefined;
  balance: {
    contract: `0x${string}`;
    usd: string;
    usdPrice: string;
    native: string;
    decimals: number;
    symbol: string;
  };
  yieldEarned: HyperbeatVaultYieldEarned | undefined;
}

const config = Object.values({
  ...VAULT_CONFIGS_AUGUST,
  ...VAULT_CONFIGS_MIDAS,
  ...VAULT_CONFIGS_MIDAS_DN,
});
const balanceOfAbi = [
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
const contractEntries = Array.from(hyperbeatVaultsContractMap.entries());

export function useHyperbeat() {
  const { wallet } = useActiveWallet();
  const queryClient = useQueryClient();

  const {
    data: hyperbeatVaultsInfo,
    refetch: refetchHyperbeatVaultsInfo,
    isLoading: isLoadingHyperbeatVaultsInfo,
  } = useQuery({
    queryKey: ['hyperbeat-vaults-infos'],
    queryFn: () => fetchHyperbeatVaultsInfos(),
    select: (data: HyperbeatVault[]) =>
      data.filter((vault) => {
        return Array.from(hyperbeatVaultsContractMap.keys()).includes(
          vault.vaultInfo.address.toLowerCase(),
        );
      }),
    enabled: IS_HYPERBEAT_ENABLED,
  });
  const {
    data: hyperbeatVaultsTvlInfo,
    refetch: refetchHyperbeatVaultsTvlInfo,
    isLoading: isLoadingHyperbeatVaultsTvlInfo,
  } = useQuery({
    queryKey: ['hyperbeat-vaults-tvl-infos'],
    queryFn: () => fetchHyperbeatVaultsTvlInfos(),
    enabled: IS_HYPERBEAT_ENABLED,
  });
  const {
    data: hyperbeatVaultsApyInfo,
    refetch: refetchHyperbeatVaultsApyInfo,
    isLoading: isLoadingHyperbeatVaultsApyInfo,
  } = useQuery({
    queryKey: ['hyperbeat-vaults-apy'],
    queryFn: () => fetchHyperbeatVaultApy(),
    enabled: IS_HYPERBEAT_ENABLED,
  });
  const {
    data: yieldEarnedData,
    isLoading: isLoadingYieldEarned,
    refetch: refetchYieldEarned,
  } = useQueries({
    queries: contractEntries.map(([address]) => ({
      queryKey: [
        'hyperbeat-vault-yield-earned',
        address,
        wallet?.ethereumMainAddress ?? '',
      ],
      queryFn: () =>
        fetchHyperbeatVaultYieldEarned(
          address,
          wallet?.ethereumMainAddress ?? '',
        ),
      enabled: IS_HYPERBEAT_ENABLED && !!wallet?.ethereumMainAddress,
    })),
    combine: useCallback(
      (data: UseQueryResult<HyperbeatVaultYieldEarned | null, Error>[]) => {
        return data.reduce<{
          data: Record<string, HyperbeatVaultYieldEarned | undefined>;
          isLoading: boolean;
          refetch: () => void;
        }>(
          (acc, item, index, array) => {
            acc.data[contractEntries[index][0]] = item.data ?? undefined;
            acc.isLoading = array.some((item) => item.isLoading);
            acc.refetch = () => array.forEach((item) => item.refetch());
            return acc;
          },
          {
            data: {} as Record<string, HyperbeatVaultYieldEarned | undefined>,
            isLoading: false,
            refetch: () => {},
          } as {
            data: Record<string, HyperbeatVaultYieldEarned | undefined>;
            isLoading: boolean;
            refetch: () => void;
          },
        );
      },
      [],
    ),
  });
  const {
    data: balanceData,
    refetch: refetchBalanceData,
    isLoading: isLoadingBalanceData,
  } = useReadContracts({
    contracts: contractEntries.map(([_, contract]) => ({
      address: contract.balanceToken.address as `0x${string}`,
      abi: balanceOfAbi,
      functionName: 'balanceOf',
      chainId: 999,
      args: [(wallet?.ethereumMainAddress ?? '') as `0x${string}`],
    })),
    query: {
      enabled: IS_HYPERBEAT_ENABLED && !!wallet?.ethereumMainAddress,
    },
  });
  const {
    data: vaultPointsData,
    isLoading: isLoadingVaultPoints,
    refetch: refetchVaultPoints,
  } = useQuery({
    queryKey: ['hyperbeat-vault-points', wallet?.ethereumMainAddress ?? ''],
    queryFn: ({ queryKey: [, userWallet] }) =>
      fetchHyperbeatVaultPoints(userWallet),
    enabled: IS_HYPERBEAT_ENABLED && !!wallet?.ethereumMainAddress,
  });

  return useMemo(() => {
    const hyperbeatVaultList: HyperbeatVaultSummary[] =
      hyperbeatVaultsInfo?.map((vault) => {
        const contractInfo = hyperbeatVaultsContractMap.get(
          vault.vaultInfo.address.toLowerCase(),
        );
        const apyInPercentage =
          hyperbeatVaultsApyInfo?.data?.find(
            (apy) =>
              apy.vault_address.toLowerCase() ===
              vault.vaultInfo.address.toLowerCase(),
          )?.apy_7d ?? '0';
        const balanceIndex = contractEntries.findIndex(
          ([address]) =>
            address.toLowerCase() === vault.vaultInfo.address.toLowerCase(),
        );
        const balance = balanceData?.[balanceIndex];
        const tvlInfo = hyperbeatVaultsTvlInfo?.find(
          (tvl) =>
            tvl.vaultContract.toLowerCase() ===
            vault.vaultInfo.address.toLowerCase(),
        );
        return {
          ...pick(vault, [
            'vaultInfo',
            'metadata',
            'currentAPY',
            'currentTVL',
            'currentPositions',
            'history',
            'metadata',
            'currentVolume',
            'currentPnL',
          ]),
          vaultConfig: config.find(
            (config) => config.vaultContract === vault.vaultInfo.address,
          ),
          apy: hyperbeatVaultsApyInfo?.data?.find(
            (apy) =>
              apy.vault_address.toLowerCase() ===
              vault.vaultInfo.address.toLowerCase(),
          ),
          apyInPercentage,
          tvl: tvlInfo?.tvlUsd ?? '0',
          imageUrl: contractInfo?.imageUrl,
          balance: {
            contract: (contractInfo?.balanceToken.address ??
              '') as `0x${string}`,
            usd: BigNumber(
              formatUnits(
                balance?.result ?? BigInt(0),
                contractInfo?.balanceToken.decimals ?? 0,
              ),
            )
              .times(tvlInfo?.sharePrice ?? '1')
              .times(tvlInfo?.underlyingPrice ?? '1')
              .toString(),
            usdPrice: BigNumber(
              tvlInfo?.sharePrice ?? tvlInfo?.underlyingPrice ?? '0',
            ).toString(),
            native: formatUnits(
              balance?.result ?? BigInt(0),
              contractInfo?.balanceToken.decimals ?? 0,
            ),
            decimals: contractInfo?.balanceToken.decimals ?? 0,
            symbol: contractInfo?.balanceToken.symbol ?? '',
          },
          yieldEarned: yieldEarnedData?.[vault.vaultInfo.address.toLowerCase()],
        };
      }) ?? [];

    return {
      hyperbeatVaultList,
      vaultPointsData: {
        data: vaultPointsData?.data?.points ?? [],
        isLoading: isLoadingVaultPoints,
      },
      isLoading:
        isLoadingHyperbeatVaultsInfo ||
        isLoadingHyperbeatVaultsTvlInfo ||
        isLoadingHyperbeatVaultsApyInfo ||
        isLoadingBalanceData ||
        isLoadingYieldEarned,
      refetchHyperbeatData: () => {
        setTimeout(() => {
          refetchHyperbeatVaultsInfo();
          refetchHyperbeatVaultsTvlInfo();
          refetchHyperbeatVaultsApyInfo();
          refetchBalanceData();
          refetchVaultPoints();
          refetchYieldEarned();
        }, 2000);

        // Execute invalidateQueries twice to ensure history data update
        [4000, 8000].forEach((delay) => {
          setTimeout(() => {
            queryClient.invalidateQueries({
              predicate: (query) =>
                query.queryKey[0] ===
                'hyperbeat-vault-deposit-withdraw-activity',
            });
          }, delay);
        });
      },
    };
  }, [
    hyperbeatVaultsInfo,
    vaultPointsData?.data?.points,
    isLoadingVaultPoints,
    isLoadingHyperbeatVaultsInfo,
    isLoadingHyperbeatVaultsTvlInfo,
    isLoadingHyperbeatVaultsApyInfo,
    isLoadingBalanceData,
    hyperbeatVaultsApyInfo,
    balanceData,
    hyperbeatVaultsTvlInfo,
    refetchHyperbeatVaultsInfo,
    refetchHyperbeatVaultsTvlInfo,
    refetchHyperbeatVaultsApyInfo,
    refetchBalanceData,
    refetchVaultPoints,
    refetchYieldEarned,
    isLoadingYieldEarned,
    yieldEarnedData,
    queryClient,
  ]);
}
