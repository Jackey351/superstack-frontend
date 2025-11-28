import { request } from '@/lib/request';
import { VaultSummariesResponse } from '@nktkas/hyperliquid';

export interface VaultItem {
  apr: number;
  summary: VaultSummariesResponse[number];
  vaultAddress: string;
}
export function fetchVaultList(isTestnet: boolean) {
  return request
    .get<
      VaultItem[]
    >(isTestnet ? 'https://stats-data.hyperliquid.xyz/Testnet/vaults' : 'https://stats-data.hyperliquid.xyz/Mainnet/vaults')
    .then((res) =>
      (res ?? []).map(
        (item) =>
          ({
            apr: item.apr,
            summary: item.summary,
            vaultAddress: item.summary.vaultAddress,
          }) as VaultItem,
      ),
    );
}

export async function fetchVaultDescriptionsList() {
  const res = await request.get<{
    chain: string;
    totalCount: number;
    vaults: {
      chain: string;
      name: string;
      description: string;
      leader: string;
      vaultAddress: string;
      createTime: number;
    }[];
  }>('/api/vaults?chain=hypercore');

  const vaults: Record<
    string,
    {
      chain: string;
      name: string;
      description: string;
      leader: string;
      vaultAddress: string;
      createTime: number;
    }
  > = {};

  for (const vault of res.vaults) {
    vaults[vault.vaultAddress.toLowerCase()] = vault;
  }

  return {
    ...res,
    vaults,
  };
}
