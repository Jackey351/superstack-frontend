import {
  SpotPresetCurrency,
  SpotPresetSide,
} from '@/components/SpotPreset/formSchema';
import { TokenChain } from '@/services/OrderService/types';
import numbro from 'numbro';
import React, { FC } from 'react';
import { useSettings } from '@/hooks/use-settings';
import { useOrderService } from '@/services/OrderService/OrderServiceProvider';
import { isValidNumber } from '@/lib/isValidNumber';
import SpotPresetDrawer from '@/components/SpotPreset/SpotPresetDrawer';
import PresetSettingIcon from '@/public/preset_setting.svg';

const QuickAmount: FC<{
  handleClickQuickAmount: (
    amount: string,
    currency: string | undefined,
  ) => () => void;
}> = ({ handleClickQuickAmount }) => {
  const { tradingToken, isOpenPosition, isLongOrder } = useOrderService();
  const isPerps = tradingToken.chain === TokenChain.HyperPerps;
  const { spotSettings } = useSettings();

  const currentPreset = spotSettings[spotSettings.currentPreset];
  const {
    buyInputAmount,
    sellPercentAmount,
    longInputAmount,
    shortInputAmount,
  } = currentPreset;

  const createQuickInputButtons = () => {
    const shortcuts = {
      buy: ['A', 'S', 'D', 'F'],
      sell: ['Z', 'X', 'C', 'V'],
    };

    if (isOpenPosition) {
      if (isLongOrder) {
        const inputAmount = isPerps ? longInputAmount : buyInputAmount;
        return Object.entries(inputAmount?.fields).map(([_, value], index) => ({
          value,
          currency: inputAmount.currency,
          shortcut: shortcuts.buy[index],
        }));
      } else {
        const inputAmount = shortInputAmount;
        return Object.entries(inputAmount?.fields).map(([_, value], index) => ({
          value,
          currency: inputAmount.currency,
          shortcut: shortcuts.sell[index],
        }));
      }
    } else {
      const percentAmount = sellPercentAmount;
      return Object.entries(percentAmount).map(([_, value], index) => ({
        value,
        currency: undefined,
        shortcut: shortcuts.sell[index],
      }));
    }
  };

  const buttonConfigs = createQuickInputButtons();

  return (
    <div className="flex h-7 w-full flex-row items-center justify-start gap-1.5 transition-colors duration-150 ease-in-out">
      {buttonConfigs.map((config, index) => (
        <div
          key={index}
          onClick={handleClickQuickAmount(config.value, config.currency)}
          className="bg-white-300 border-white-100 relative flex h-full flex-1 cursor-pointer flex-row items-center justify-center rounded-md border transition-colors duration-200 hover:bg-white/8"
        >
          {/* {showShortCuts && orderType === OrderType.MARKET && (
          <div className="bg-dark-600 border-dark-500 absolute bottom-[-28px] flex size-6 items-center justify-center rounded-md border text-sm text-slate-50">
            {config.shortcut}
          </div>
        )} */}
          <span className="font-regular font-mono text-xs leading-4">
            {config.currency && config.currency === SpotPresetCurrency.USD
              ? '$'
              : ''}
            {isValidNumber(config.value)
              ? numbro(config.value).format({
                  thousandSeparated: true,
                  trimMantissa: true,
                  mantissa: 2,
                  average: Number(config.value) >= 1000,
                })
              : ''}
            {!isOpenPosition && '%'}
          </span>
        </div>
      ))}
      <SpotPresetDrawer
        trigger={
          <div className="bg-white-300 border-white-100 flex h-full cursor-pointer items-center rounded-md border p-2 transition-colors duration-200 hover:bg-white/8">
            <PresetSettingIcon className="size-3.5 cursor-pointer text-slate-50 transition-colors duration-200 hover:text-slate-50" />
          </div>
        }
        side={
          isOpenPosition
            ? isLongOrder
              ? SpotPresetSide.BUY
              : SpotPresetSide.SELL
            : SpotPresetSide.SELL
        }
        defaultTab={
          tradingToken.chain === TokenChain.HyperPerps ? 'perps' : 'spot'
        }
      />
    </div>
  );
};

export default QuickAmount;
