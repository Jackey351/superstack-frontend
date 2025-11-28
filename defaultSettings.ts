import { Settings, PresetConfig } from './api/settings';
import { SpotPresetEnum } from './components/SpotPreset/formSchema';
import { DEFAULT_MAX_SLIPPAGE } from './constants';

const presetDefaultValues = {
  perpsSlippage: DEFAULT_MAX_SLIPPAGE,
  spotSlippage: DEFAULT_MAX_SLIPPAGE,
  priority: '0.0001',
  bribe: '0.001',
  mevReduction: true,
};

const presetSideDefaultValues = {
  Buy: presetDefaultValues,
  Sell: presetDefaultValues,
};

const quickInputAmountDefaultValues = {
  currency: 'USD',
  fields: {
    one: '25',
    two: '50',
    three: '100',
    four: '500',
  },
};
const quickInputAmountInitialValues = {
  currency: 'USD',
  fields: {
    one: '',
    two: '',
    three: '',
    four: '',
  },
};

const percentAmountDefaultValues = {
  one: '25',
  two: '50',
  three: '75',
  four: '100',
};
const percentAmountInitialValues = {
  one: '',
  two: '',
  three: '',
  four: '',
};

const createPresetConfig = ({
  name,
  quickInputAmount,
  percentAmount,
}: {
  name: string;
  quickInputAmount: typeof quickInputAmountDefaultValues;
  percentAmount: typeof percentAmountDefaultValues;
}): PresetConfig => ({
  name,
  fields: presetSideDefaultValues,
  buyInputAmount: quickInputAmount,
  longInputAmount: quickInputAmount,
  shortInputAmount: quickInputAmount,
  sellPercentAmount: percentAmount,
  closeLongPercentAmount: percentAmount,
  closeShortPercentAmount: percentAmount,
});

export const DEFAULT_SETTINGS: Settings = {
  quickTrade: {
    buy: '20',
    sell: '100',
  },
  walletSwapSlippage: {
    type: 'auto',
    value: '1',
  },
  spotPresets: {
    sellUsePercent: true,
    customMaxSlippage: DEFAULT_MAX_SLIPPAGE,
    currentPreset: SpotPresetEnum.PRESET1,
    [SpotPresetEnum.PRESET1]: createPresetConfig({
      name: 'P1',
      quickInputAmount: quickInputAmountDefaultValues,
      percentAmount: percentAmountDefaultValues,
    }),
    [SpotPresetEnum.PRESET2]: createPresetConfig({
      name: 'P2',
      quickInputAmount: quickInputAmountDefaultValues,
      percentAmount: percentAmountDefaultValues,
    }),
    [SpotPresetEnum.PRESET3]: createPresetConfig({
      name: 'P3',
      quickInputAmount: quickInputAmountDefaultValues,
      percentAmount: percentAmountDefaultValues,
    }),
    [SpotPresetEnum.PRESET4]: createPresetConfig({
      name: 'P4',
      quickInputAmount: quickInputAmountDefaultValues,
      percentAmount: percentAmountDefaultValues,
    }),
  },
  perpsPresets: {
    quickInputAmount: quickInputAmountDefaultValues,
  },
};

export const INITIAL_SETTINGS: Settings = {
  quickTrade: {
    buy: '',
    sell: '',
  },
  walletSwapSlippage: {
    type: 'auto',
    value: '',
  },
  spotPresets: {
    sellUsePercent: true,
    customMaxSlippage: '',
    currentPreset: SpotPresetEnum.PRESET1,
    [SpotPresetEnum.PRESET1]: createPresetConfig({
      name: 'P1',
      quickInputAmount: quickInputAmountInitialValues,
      percentAmount: percentAmountInitialValues,
    }),
    [SpotPresetEnum.PRESET2]: createPresetConfig({
      name: 'P2',
      quickInputAmount: quickInputAmountInitialValues,
      percentAmount: percentAmountInitialValues,
    }),
    [SpotPresetEnum.PRESET3]: createPresetConfig({
      name: 'P3',
      quickInputAmount: quickInputAmountInitialValues,
      percentAmount: percentAmountInitialValues,
    }),
    [SpotPresetEnum.PRESET4]: createPresetConfig({
      name: 'P4',
      quickInputAmount: quickInputAmountInitialValues,
      percentAmount: percentAmountInitialValues,
    }),
  },
  perpsPresets: {
    quickInputAmount: quickInputAmountInitialValues,
  },
};
