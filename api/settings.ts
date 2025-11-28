import { SpotPresetEnum } from '@/components/SpotPreset/formSchema';
import { request } from '@/lib/request';
import { PartialDeep } from 'type-fest';

export interface QuickInputAmount {
  currency: string;
  fields: {
    one: string;
    two: string;
    three: string;
    four: string;
  };
}

export interface PercentAmount {
  one: string;
  two: string;
  three: string;
  four: string;
}

export interface TradeFields {
  perpsSlippage: string;
  spotSlippage: string;
  priority: string;
  bribe: string;
  mevReduction: boolean;
}

export interface PresetFields {
  Buy: TradeFields;
  Sell: TradeFields;
}

export interface PresetConfig {
  name: string;
  fields: PresetFields;
  buyInputAmount: QuickInputAmount;
  longInputAmount: QuickInputAmount;
  shortInputAmount: QuickInputAmount;
  sellPercentAmount: PercentAmount;
  closeLongPercentAmount: PercentAmount;
  closeShortPercentAmount: PercentAmount;
}

export interface Settings {
  quickTrade: {
    buy: string;
    sell: string;
  };
  walletSwapSlippage: {
    type: 'auto' | 'custom';
    value: string;
  };
  spotPresets: {
    sellUsePercent: boolean;
    currentPreset: SpotPresetEnum;
    customMaxSlippage: string | null;
    P1: PresetConfig;
    P2: PresetConfig;
    P3: PresetConfig;
    P4: PresetConfig;
  };
  perpsPresets: {
    quickInputAmount: QuickInputAmount;
  };
}

export function fetchSettings(params: {
  accountType?: 'main' | 'hyper';
  walletAddress: string;
}) {
  return request.get<Settings>('/api/setting', { params });
}

export function requestUpdateSettings(data: {
  accountType?: 'main' | 'hyper';
  walletAddress: string;
  setting: PartialDeep<Settings>;
}) {
  return request.post<Settings>('/api/setting', { data });
}
