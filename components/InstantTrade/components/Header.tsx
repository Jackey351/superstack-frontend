import { X } from 'lucide-react';
import { Keyboard } from 'lucide-react';
import React, { FC } from 'react';
import { cn } from '@/lib/utils';
import Tooltip from '@/components/Tooltip';
import { useTranslations } from 'next-intl';
import SpotPresetSelector from '@/components/SpotPreset/SpotPresetSelector';
import { SpotPresetSide } from '@/components/SpotPreset/formSchema';
import { useOrderService } from '@/services/OrderService/OrderServiceProvider';
import { useInstantTrade } from '../context';
import { useMisc } from '@/hooks/use-misc';
import { TokenChain } from '@/services/OrderService/types';

const Header: FC<{
  handleToggleExpand: (e: React.MouseEvent) => void;
  isInstantTradeMinimized: boolean;
}> = () => {
  const t = useTranslations();
  const { tradingToken } = useOrderService();
  const { setInstantTradeOpen } = useMisc();
  const { showShortCuts } = useInstantTrade();

  return (
    <div className="flex w-full items-center justify-between px-3 pt-1">
      <div className="flex items-center gap-2">
        <Tooltip
          trigger={
            <Keyboard
              className={cn(
                'size-3.5 transition-colors duration-200',
                showShortCuts
                  ? 'text-brand-primary drop-shadow-[0_0_3px_rgba(0,146,255,0.8)]'
                  : 'text-slate-500',
              )}
            />
          }
        >
          <span>{t('instant_trade_shortcut_tip')}</span>
        </Tooltip>
        <SpotPresetSelector
          side={SpotPresetSide.BUY}
          defaultTab={
            tradingToken.chain === TokenChain.HyperPerps ? 'perps' : 'spot'
          }
        />
        <button
          onClick={() => setInstantTradeOpen(false)}
          className="text-slate-500 transition-colors duration-200 hover:text-slate-50"
        >
          <X className="size-4 cursor-pointer" />
          {/* {isInstantTradeMinimized ? (
            <ExpandIcon className="size-3 cursor-pointer" />
          ) : (
            <MinimizeIcon className="size-3 cursor-pointer" />
          )} */}
        </button>
      </div>
    </div>
  );
};

export default Header;
