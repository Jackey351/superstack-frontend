import { atom, useAtom } from 'jotai';
import { z } from 'zod';
import { filterSchema, TrenchModeTab } from './FilterPanel/formSchema';
import { defaultValues } from './FilterPanel/formSchema';
import { fetchTrenchData, TrenchDataParams } from '@/api/trench';
import { isNil, trim } from 'lodash-es';
import { useQuery } from '@tanstack/react-query';
import { useCallback, useState } from 'react';

const supportedChainsAtom = atom<string[]>(['Solana']);
export const useSupportedChains = () => {
  return useAtom(supportedChainsAtom);
};

const selectedChainAtom = atom<string[]>(['Solana']);
export const useSelectedChain = () => {
  return useAtom(selectedChainAtom);
};

const supportedDexesAtom = atom<string[]>(['Pumpfun']);
export const useSupportedDexes = () => {
  return useAtom(supportedDexesAtom);
};

const selectedDexAtom = atom<string[]>(['Pumpfun']);
export const useSelectedDex = () => {
  return useAtom(selectedDexAtom);
};

const filterCustomAtom = atom<z.infer<typeof filterSchema>>(defaultValues);
export const useFilterCustom = () => {
  return useAtom(filterCustomAtom);
};

function getAPIParams({
  tab,
  filterCustom,
  selectedChain,
  selectedDex,
}: {
  tab: TrenchModeTab;
  filterCustom: z.infer<typeof filterSchema>;
  selectedChain: string[];
  selectedDex: string[];
}): TrenchDataParams {
  const filterValues = filterCustom[tab];

  const params: TrenchDataParams = {
    limit: 30,
    mode:
      tab === TrenchModeTab.NewPairs
        ? 'NewPairs'
        : tab === TrenchModeTab.FinalStretch
          ? 'FinalStretch'
          : 'Migrated',
    chains: selectedChain.length > 0 ? selectedChain.join(',') : undefined,
    dexes: selectedDex.length > 0 ? selectedDex.join(',') : undefined,
    has_social: filterValues.withAtLeast1Social,
    has_twitter: filterValues.hasTwitter,
    has_telegram: filterValues.hasTelegram,
    has_website: filterValues.hasWebsite,
    creation_time_min: filterValues.creationTime.min,
    creation_time_max: filterValues.creationTime.max,
    bonding_curve_min:
      !isNil(filterValues.boundingCurve.min) &&
      !!trim(filterValues.boundingCurve.min)
        ? Number(trim(filterValues.boundingCurve.min)) / 100
        : undefined,
    bonding_curve_max:
      !isNil(filterValues.boundingCurve.max) &&
      !!trim(filterValues.boundingCurve.max)
        ? Number(trim(filterValues.boundingCurve.max)) / 100
        : undefined,
    dev_holding_min:
      !isNil(filterValues.devHoldingPercent.min) &&
      !!trim(filterValues.devHoldingPercent.min)
        ? Number(trim(filterValues.devHoldingPercent.min)) / 100
        : undefined,
    dev_holding_max:
      !isNil(filterValues.devHoldingPercent.max) &&
      !!trim(filterValues.devHoldingPercent.max)
        ? Number(trim(filterValues.devHoldingPercent.max)) / 100
        : undefined,
    top10_holding_min:
      !isNil(filterValues.top10Holders.min) &&
      !!trim(filterValues.top10Holders.min)
        ? Number(trim(filterValues.top10Holders.min)) / 100
        : undefined,
    top10_holding_max:
      !isNil(filterValues.top10Holders.max) &&
      !!trim(filterValues.top10Holders.max)
        ? Number(trim(filterValues.top10Holders.max)) / 100
        : undefined,
    holders_min:
      !isNil(filterValues.holders.min) && !!trim(filterValues.holders.min)
        ? Number(trim(filterValues.holders.min))
        : undefined,
    holders_max:
      !isNil(filterValues.holders.max) && !!trim(filterValues.holders.max)
        ? Number(trim(filterValues.holders.max))
        : undefined,
    snipers_min:
      !isNil(filterValues.sniperWallets.min) &&
      !!trim(filterValues.sniperWallets.min)
        ? Number(trim(filterValues.sniperWallets.min))
        : undefined,
    snipers_max:
      !isNil(filterValues.sniperWallets.max) &&
      !!trim(filterValues.sniperWallets.max)
        ? Number(trim(filterValues.sniperWallets.max))
        : undefined,
    insiders_min:
      !isNil(filterValues.insiderWalletsSupply.min) &&
      !!trim(filterValues.insiderWalletsSupply.min)
        ? Number(trim(filterValues.insiderWalletsSupply.min))
        : undefined,
    insiders_max:
      !isNil(filterValues.insiderWalletsSupply.max) &&
      !!trim(filterValues.insiderWalletsSupply.max)
        ? Number(trim(filterValues.insiderWalletsSupply.max))
        : undefined,
    bot_min:
      !isNil(filterValues.botUsers.min) && !!trim(filterValues.botUsers.min)
        ? Number(trim(filterValues.botUsers.min))
        : undefined,
    bot_max:
      !isNil(filterValues.botUsers.max) && !!trim(filterValues.botUsers.max)
        ? Number(trim(filterValues.botUsers.max))
        : undefined,
    market_cap_min:
      !isNil(filterValues.mcap.min) && !!trim(filterValues.mcap.min)
        ? Number(trim(filterValues.mcap.min))
        : undefined,
    market_cap_max:
      !isNil(filterValues.mcap.max) && !!trim(filterValues.mcap.max)
        ? Number(trim(filterValues.mcap.max))
        : undefined,
    fdv_min:
      !isNil(filterValues.fdv.min) && !!trim(filterValues.fdv.min)
        ? Number(trim(filterValues.fdv.min))
        : undefined,
    fdv_max:
      !isNil(filterValues.fdv.max) && !!trim(filterValues.fdv.max)
        ? Number(trim(filterValues.fdv.max))
        : undefined,
    liquidity_min:
      !isNil(filterValues.liquidity.min) && !!trim(filterValues.liquidity.min)
        ? Number(trim(filterValues.liquidity.min))
        : undefined,
    liquidity_max:
      !isNil(filterValues.liquidity.max) && !!trim(filterValues.liquidity.max)
        ? Number(trim(filterValues.liquidity.max))
        : undefined,
    volume_min:
      !isNil(filterValues.volume.min) && !!trim(filterValues.volume.min)
        ? Number(trim(filterValues.volume.min))
        : undefined,
    volume_max:
      !isNil(filterValues.volume.max) && !!trim(filterValues.volume.max)
        ? Number(trim(filterValues.volume.max))
        : undefined,
    txns_min:
      !isNil(filterValues.txns.min) && !!trim(filterValues.txns.min)
        ? Number(trim(filterValues.txns.min))
        : undefined,
    txns_max:
      !isNil(filterValues.txns.max) && !!trim(filterValues.txns.max)
        ? Number(trim(filterValues.txns.max))
        : undefined,
    buys_min:
      !isNil(filterValues.buys.min) && !!trim(filterValues.buys.min)
        ? Number(trim(filterValues.buys.min))
        : undefined,
    buys_max:
      !isNil(filterValues.buys.max) && !!trim(filterValues.buys.max)
        ? Number(trim(filterValues.buys.max))
        : undefined,
    sells_min:
      !isNil(filterValues.sells.min) && !!trim(filterValues.sells.min)
        ? Number(trim(filterValues.sells.min))
        : undefined,
    sells_max:
      !isNil(filterValues.sells.max) && !!trim(filterValues.sells.max)
        ? Number(trim(filterValues.sells.max))
        : undefined,
    change_min:
      !isNil(filterValues.changePercent.min) &&
      !!trim(filterValues.changePercent.min)
        ? Number(trim(filterValues.changePercent.min)) / 100
        : undefined,
    change_max:
      !isNil(filterValues.changePercent.max) &&
      !!trim(filterValues.changePercent.max)
        ? Number(trim(filterValues.changePercent.max)) / 100
        : undefined,
  };
  return params;
}
export const useTrenchData = (tab: TrenchModeTab) => {
  const [filterCustom] = useFilterCustom();
  const [selectedChain] = useSelectedChain();
  const [selectedDex] = useSelectedDex();
  const [isPaused, setIsPaused] = useState(false);
  const {
    data: trenchData,
    isLoading: trenchLoading,
    error: trenchError,
  } = useQuery({
    queryKey: [
      'trench-data',
      getAPIParams({
        tab,
        filterCustom,
        selectedChain,
        selectedDex,
      }),
    ],
    queryFn: ({ queryKey: [, params] }) => fetchTrenchData(params),
    enabled: !isPaused,
    refetchInterval: 1000,
  });

  const handleMouseEnter = useCallback(() => {
    setIsPaused(true);
  }, []);
  const handleMouseLeave = useCallback(() => {
    setIsPaused(false);
  }, []);

  return {
    trenchData: trenchData ?? [],
    trenchLoading,
    trenchError,
    handleMouseEnter,
    handleMouseLeave,
    isPaused,
  };
};
