import { Button } from '@/components/ui/button';
import { X, Keyboard } from 'lucide-react';
import React, { FC, ReactNode } from 'react';
import { cn } from '@/lib/utils';
import { useInstantTrade } from '../context';
import Tooltip from '@/components/Tooltip';
import { useTranslations } from 'next-intl';
import SpotPresetSelector from '@/components/SpotPreset/SpotPresetSelector';
import { SpotPresetSide } from '@/components/SpotPreset/formSchema';
import { useOrderService } from '@/services/OrderService/OrderServiceProvider';
import { useMisc } from '@/hooks/use-misc';
import { TokenChain } from '@/services/OrderService/types';

const TradeSection: FC<{
  inputVariant: 'buy' | 'sell' | 'close';
  title: ReactNode;
  titleSuffix?: ReactNode;
  subFooter?: ReactNode;
  buttons: Array<{
    amount: string;
    label: string;
    shortcut: string;
  }>;
  onQuickInputClick: (amount: string) => void;
  extraButton?: ReactNode;
  isInstantTradeMinimized: boolean;
  loading: Set<string>;
  className?: string;
  titleClassName?: string;
  showHeaderControls?: boolean;
}> = ({
  inputVariant,
  title,
  titleSuffix,
  subFooter,
  buttons,
  onQuickInputClick,
  extraButton,
  isInstantTradeMinimized,
  // loading,
  className,
  titleClassName,
  showHeaderControls = false,
}) => {
  const { showShortCuts } = useInstantTrade();
  const t = useTranslations();
  const { tradingToken } = useOrderService();
  const { setInstantTradeOpen } = useMisc();

  return (
    <div className={cn('flex flex-col gap-2.5', className)}>
      <div className={cn('flex items-center justify-between', titleClassName)}>
        <div className="flex items-center gap-2">
          <div className="text-sm">{title}</div>
          {titleSuffix && (
            <span className="text-xs text-slate-500">{titleSuffix}</span>
          )}
        </div>
        {showHeaderControls && (
          <div className="flex items-center gap-3">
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
            </button>
          </div>
        )}
      </div>
      <div className="flex w-full items-center justify-between gap-1.5">
        {buttons.map((item, index) => (
          <Button
            key={index}
            variant={inputVariant === 'close' ? 'secondary' : inputVariant}
            className="relative flex h-8 items-center justify-center rounded-md px-0 py-0 font-mono text-[13px]"
            style={{
              flexShrink: 0,
              flexGrow: 0,
              flexBasis: `calc(${100 / (buttons.length + (!!extraButton ? 1 : 0))}% - 6px)`,
            }}
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              onQuickInputClick(item.amount);
            }}
            // disabled={loading.has(item.amount)}
          >
            {showShortCuts && !isInstantTradeMinimized && (
              <div
                className={cn(
                  'absolute bottom-[-22px] flex size-5 items-center justify-center leading-6',
                  'rounded-md text-xs text-slate-50',
                  'border-white-200 border bg-[#303849]',
                  // 'backdrop-blur-[50px]',
                )}
              >
                {item.shortcut}
              </div>
            )}
            {/* {loading.has(item.amount) ? (
              <Loader2 className="size-4 animate-spin" />
            ) : (
              <span>{item.label}</span>
            )} */}
            <span>{item.label}</span>
          </Button>
        ))}
        {extraButton}
      </div>
      <div className="flex flex-row items-center justify-between">
        {subFooter}
      </div>
    </div>
  );
};

export default TradeSection;
