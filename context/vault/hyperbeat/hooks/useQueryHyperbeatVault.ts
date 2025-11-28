import {
  fetchHyperbeatDnVaultsApyInfos,
  fetchHyperbeatVaultInfo,
} from '@/api/hyperbeat';
import { hyperevmPublicClient } from '@/app/vaults/components/VaultActions/Start/handlers/hyperbeat/publicClient';
import { useVault } from '@/hooks/use-vault';
import { useQuery } from '@tanstack/react-query';
import { useMemo } from 'react';
import { formatUnits } from 'viem';

export function useQueryHyperbeatVault(vaultAddress: string) {
  const {
    hyperbeat: { hyperbeatVaultList, isLoading },
  } = useVault();

  const { data: hyperbeatVaultInfo, isLoading: isLoadingHyperbeatVaultInfo } =
    useQuery({
      queryKey: ['hyperbeat-vault-info', vaultAddress],
      queryFn: () => fetchHyperbeatVaultInfo(vaultAddress),
    });

  const isDnVault = useMemo(() => {
    return (
      hyperbeatVaultInfo?.vaultInfo.name.toLowerCase() === 'dnhype' ||
      hyperbeatVaultInfo?.vaultInfo.name.toLowerCase() === 'dnpump'
    );
  }, [hyperbeatVaultInfo]);

  const { data: dnVaultApyInfos, isLoading: isLoadingDnVaultApyInfos } =
    useQuery({
      queryKey: [
        'hyperbeat-dn-vaults-apy-infos',
        hyperbeatVaultInfo?.vaultInfo.name.toLowerCase() as 'dnhype' | 'dnpump',
      ],
      queryFn: ({ queryKey: [_, vaultName] }) =>
        fetchHyperbeatDnVaultsApyInfos(vaultName),
      enabled: Boolean(isDnVault && !!hyperbeatVaultInfo?.vaultInfo.name),
    });

  const { data: totalSupply, isLoading: isLoadingTotalSupply } = useQuery({
    queryKey: ['hyperbeat-dnvault-totalSupply', vaultAddress],
    queryFn: async () => {
      const totalSupply = await hyperevmPublicClient.readContract({
        address: vaultAddress as `0x${string}`,
        abi: [
          {
            name: 'totalSupply',
            type: 'function',
            stateMutability: 'view',
            inputs: [],
            outputs: [{ type: 'uint256' }],
          },
        ],
        functionName: 'totalSupply',
      });
      return formatUnits(totalSupply, 18);
    },
    enabled: Boolean(isDnVault && !!vaultAddress),
  });

  return useMemo(() => {
    if (isLoading || isLoadingHyperbeatVaultInfo) {
      return {
        data: undefined,
        isLoading: true,
      };
    }

    const vault = hyperbeatVaultList?.find(
      (vault) => vault.vaultInfo.address === vaultAddress,
    );

    return {
      data: {
        ...vault,
        ...hyperbeatVaultInfo,
        dnVaultApyInfos,
        totalSupply,
      },
      isLoading:
        isLoadingHyperbeatVaultInfo ||
        isLoading ||
        isLoadingDnVaultApyInfos ||
        isLoadingTotalSupply,
    };
  }, [
    isLoading,
    isLoadingHyperbeatVaultInfo,
    hyperbeatVaultList,
    hyperbeatVaultInfo,
    dnVaultApyInfos,
    isLoadingDnVaultApyInfos,
    vaultAddress,
    totalSupply,
    isLoadingTotalSupply,
  ]);
}
