import { useHyperliquidAccountInfo } from '@/hooks/use-hyperliquid-account-info';
import { useHyperliquidMarketData } from '@/hooks/use-hyperliquid-market-data';
import { useVault } from '@/hooks/use-vault';
import { TokenChain } from '@/services/OrderService/types';
import { getHyperliquidCoinInfo } from '@/services/OrderService/utils/getHyperliquidCoinInfo';
import { useMemo } from 'react';

export interface VaultOrStakeSearchTableData {
  name: string;
  address: string;
  type: 'vault' | 'validator';
  apr: number;
  tvl: number | undefined;
  status: string;
}

export function useVaultOrStakeData() {
  const {
    vault: { vaultList },
    stake: { validatorsList },
  } = useVault();
  const { hyperliquidUserData } = useHyperliquidAccountInfo();
  const { hyperCoreMarketData } = useHyperliquidMarketData();

  const hypeTokenInfo = useMemo(() => {
    return getHyperliquidCoinInfo({
      pairName: 'HYPE_USDC',
      chain: TokenChain.HyperCore,
      spotBalances: hyperliquidUserData?.spotBalances ?? [],
      hyperCoreMarketData: hyperCoreMarketData,
    });
  }, [hyperliquidUserData?.spotBalances, hyperCoreMarketData]);

  return useMemo(() => {
    const vaulrOrStakeData: VaultOrStakeSearchTableData[] = [];
    vaultList.data.forEach((vault) => {
      vaulrOrStakeData.push({
        name: vault.summary.name,
        address: vault.summary.vaultAddress,
        type: 'vault',
        apr: vault.apr,
        tvl: Number(vault.summary.tvl),
        status: '-',
      });
    });
    validatorsList.data.forEach((validator) => {
      vaulrOrStakeData.push({
        name: validator.name,
        address: validator.validator,
        type: 'validator',
        apr: Number(validator.apr),
        tvl:
          (validator.stake /
            10 ** (hypeTokenInfo?.hyperliquidWeiDecimals ?? 8)) *
          Number(hypeTokenInfo?.currentPriceInUSD ?? 0),
        status: validator.status,
      });
    });
    return vaulrOrStakeData;
  }, [vaultList, validatorsList, hypeTokenInfo]);
}
