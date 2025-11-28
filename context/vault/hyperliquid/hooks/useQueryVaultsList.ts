import {
  fetchVaultDescriptionsList,
  fetchVaultList,
  VaultItem,
} from '@/api/vaults';
import { isHyperliquidTestnet } from '@/constants';
import { useEventCallback } from '@/hooks/use-event-callback';
import { useQueries } from '@tanstack/react-query';
import { Dexie, type EntityTable } from 'dexie';
import { useMemo } from 'react';

export const useQueryVaultsList = ({
  enabled = true,
}: { enabled?: boolean } = {}) => {
  const db = new Dexie('VaultDatabase') as Dexie & {
    testnet: EntityTable<VaultItem, 'vaultAddress'>;
    mainnet: EntityTable<VaultItem, 'vaultAddress'>;
  };
  db.version(1).stores({
    testnet: 'vaultAddress',
    mainnet: 'vaultAddress',
  });
  const { data, isLoading, error, status, queries } = useQueries({
    queries: [
      {
        queryKey: ['vaults-list', isHyperliquidTestnet()],
        queryFn: ({ queryKey: [, isTestnet] }) =>
          fetchVaultList(isTestnet as boolean)
            .then(async (res) => {
              try {
                window.localStorage.removeItem('vaults-list-testnet');
                window.localStorage.removeItem('vaults-list-mainnet');

                if (res.length > 0) {
                  const table = isTestnet ? db.testnet : db.mainnet;
                  await table.bulkPut(res);
                }
              } catch {}
              return res;
            })
            .catch(async (err) => {
              try {
                const table = isTestnet ? db.testnet : db.mainnet;
                const data = await table.toArray();
                if (data.length > 0) {
                  return data;
                }
                throw err;
              } catch (error) {
                throw error;
              }
            }),
        enabled,
      },
      {
        queryKey: ['vaults-descriptions-list'],
        queryFn: () => fetchVaultDescriptionsList(),
      },
    ],
    combine: ([vaultsList, vaultsDescriptionsList]) => {
      return {
        queries: [vaultsList, vaultsDescriptionsList],
        data: {
          vaultsList: vaultsList.data,
          vaultsDescriptionsList: vaultsDescriptionsList.data,
        },
        isLoading: vaultsList.isLoading || vaultsDescriptionsList.isLoading,
        error: vaultsList.error || vaultsDescriptionsList.error,
        status: vaultsList.status || vaultsDescriptionsList.status,
      };
    },
  });

  const { vaultsList, vaultsDescriptionsList } = data ?? {};

  const refetch = useEventCallback(() => {
    queries.forEach((item) => item.refetch());
  });

  return useMemo(() => {
    return {
      data: (vaultsList ?? []).map((vault) => {
        const description =
          vaultsDescriptionsList?.vaults?.[vault.vaultAddress.toLowerCase()]
            ?.description;

        return {
          ...vault,
          description,
        };
      }),
      isLoading: isLoading,
      error: error,
      status: status,
      refetch: refetch,
    };
  }, [
    vaultsList,
    isLoading,
    error,
    status,
    refetch,
    vaultsDescriptionsList?.vaults,
  ]);
};
