import { HLP_VAULT_ADDRESS } from '@/constants';
import { useSetAtom } from 'jotai';
import { useCallback, useEffect, useMemo } from 'react';
import { userVaultEquitiesAtom } from '../atom';
import { useQueryUserVaultDetails } from './hooks/useQueryUserVaultDetails';
import { useQueryUserVaultEquities } from './hooks/useQueryUserVaultEquities';
import { useQueryVaultsList } from './hooks/useQueryVaultsList';
import { useActiveWallet } from '@/context/wallet';
import { useQueryUserLeadingVaults } from './hooks/useQueryUserLeadingVaults';

export function useVault() {
  const { wallet } = useActiveWallet();
  const setUserVaultEquities = useSetAtom(userVaultEquitiesAtom);

  const {
    data: vaultList = [],
    error,
    status,
    refetch,
    isLoading: vaultListLoading,
  } = useQueryVaultsList();

  const {
    data: userVaultEquities = [],
    isLoading: userVaultEquitiesLoading,
    refetch: refetchUserVaultEquities,
  } = useQueryUserVaultEquities(wallet?.ethereumMainAddress ?? undefined);

  const {
    data: userLeadingVaults = [],
    refetch: refetchUserLeadingVaults,
    status: userLeadingVaultsStatus,
  } = useQueryUserLeadingVaults(wallet?.ethereumMainAddress);

  const userVaultEquitiesKey = useMemo(
    () => userVaultEquities.map((i) => i.vaultAddress),
    [userVaultEquities],
  );

  const refetchVaultsData = useCallback(() => {
    setTimeout(() => {
      refetchUserVaultEquities();
      refetchUserLeadingVaults();
    }, 1000);
  }, [refetchUserVaultEquities, refetchUserLeadingVaults]);

  const userVaultsDetails = useQueryUserVaultDetails(
    wallet?.ethereumMainAddress ?? undefined,
    userVaultEquitiesKey,
    {
      concurrency: 5,
    },
  );

  useEffect(() => {
    setUserVaultEquities({
      data: userVaultEquities,
      isLoading: userVaultEquitiesLoading,
    });
  }, [setUserVaultEquities, userVaultEquities, userVaultEquitiesLoading]);

  const vaultListData = useMemo(() => {
    const data = vaultList.filter(
      (vault) => vault.summary.relationship.type !== 'child',
    );
    const addressSet = new Set(data.map((v) => v.vaultAddress));
    userVaultsDetails.data.forEach((detail) => {
      if (!addressSet.has(detail.vaultAddress)) {
        const vaultItem = {
          apr: detail.apr,
          summary: {
            name: detail.name,
            vaultAddress: detail.vaultAddress,
            leader: detail.leader,
            tvl: detail.portfolio[0][1].vlm,
            isClosed: detail.isClosed,
            createTimeMillis: Date.now(),
            relationship: detail.relationship,
          },
          description: detail.description,
          vaultAddress: detail.vaultAddress,
        };
        addressSet.add(detail.vaultAddress);
        data.push(vaultItem);
      }
    });
    return data;
  }, [vaultList, userVaultsDetails.data]);

  return useMemo(() => {
    return {
      vaultList: {
        data: vaultListData,
        error,
        status,
        refetch,
        isLoading: vaultListLoading,
      },
      hlpVault: vaultListData.find(
        (vault) => vault.summary.vaultAddress === HLP_VAULT_ADDRESS,
      ),
      userVaultList: vaultListData.filter(
        (i) => i.summary.vaultAddress !== HLP_VAULT_ADDRESS,
      ),
      userVaultEquities,
      hlpVaultEquity: userVaultEquities.find(
        (vault) => vault.vaultAddress === HLP_VAULT_ADDRESS,
      ),
      nonHlpVaultEquities: userVaultEquities.filter(
        (vault) => vault.vaultAddress !== HLP_VAULT_ADDRESS,
      ),
      refetchVaultsData,
      userVaultsDetails,
      userLeadingVaults: {
        data: userLeadingVaults,
        status: userLeadingVaultsStatus,
      },
    };
  }, [
    vaultListData,
    error,
    status,
    refetch,
    userVaultEquities,
    refetchVaultsData,
    userVaultsDetails,
    userLeadingVaults,
    userLeadingVaultsStatus,
    vaultListLoading,
  ]);
}
