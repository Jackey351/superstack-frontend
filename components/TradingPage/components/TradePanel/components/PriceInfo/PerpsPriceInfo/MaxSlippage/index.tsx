import React from 'react';
import { useTranslations } from 'next-intl';
import PresetSettingIcon from '@/public/preset_setting.svg';
import { useOrderService } from '@/services/OrderService/OrderServiceProvider';
import SpotPresetDrawer from '@/components/SpotPreset/SpotPresetDrawer';
import { TokenChain, OrderType } from '@/services/OrderService/types';
import { SpotPresetSide } from '@/components/SpotPreset/formSchema';
import { useSettings } from '@/hooks/use-settings';
import { Row } from '@/components/TradingPage/components/DetailsInfo/components/Row';

const MaxSlippage = () => {
  const t = useTranslations();
  const { tradingToken, orderType, isOpenPosition, isLongOrder } =
    useOrderService();
  const { spotSettings } = useSettings();
  const currentPreset =
    spotSettings?.[spotSettings.currentPreset]?.fields?.[
      isOpenPosition ? 'Buy' : 'Sell'
    ];
  const slippagePercent = Number(
    currentPreset[
      tradingToken.chain === TokenChain.HyperPerps
        ? 'perpsSlippage'
        : 'spotSlippage'
    ],
  );

  if (![OrderType.MARKET].includes(orderType)) {
    return null;
  }

  return (
    <Row
      label={t('Max Slippage')}
      labelClassName="text-xs"
      valueClassName="text-[11px] text-slate-50"
      value={
        <div>
          <SpotPresetDrawer
            trigger={
              <button className="ml-auto flex cursor-pointer items-center justify-center gap-1 rounded-md transition-colors duration-200">
                {slippagePercent}%
                <PresetSettingIcon className="text-brand-primary size-3" />
              </button>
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
      }
    />
  );
};

export default MaxSlippage;
