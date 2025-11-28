import React, { FC, useCallback, useState } from 'react';
import PresetSettingIcon from '@/public/preset_setting.svg';
import { Button } from '@/components/ui/button';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import { NumericFormat } from 'react-number-format';
import { useDrawerContext } from '@/components/ui/DrawerContext';

const SlippageSetting: FC<{
  slippage: {
    type: 'auto' | 'custom';
    value: string;
  };
  handleSetSlippage: (type: 'auto' | 'custom', value?: string) => void;
}> = ({ slippage, handleSetSlippage }) => {
  const [open, setOpen] = useState(false);
  const [slippageType, setSlippageType] = useState<'auto' | 'custom'>(
    slippage.type,
  );
  const [slippageValue, setSlippageValue] = useState(slippage.value);

  const { drawerRef } = useDrawerContext();

  const handleOpenChange = useCallback(
    (open: boolean) => {
      setOpen(open);
      if (!open) {
        // If custom is selected but value is empty or invalid, revert to auto
        if (
          slippageType === 'custom' &&
          (slippageValue === undefined ||
            slippageValue === null ||
            isNaN(parseFloat(slippageValue)))
        ) {
          setSlippageType('auto');
          handleSetSlippage('auto');
        } else {
          handleSetSlippage(slippageType, slippageValue);
        }
      }
    },
    [handleSetSlippage, slippageType, slippageValue],
  );

  return (
    <Popover open={open} onOpenChange={handleOpenChange}>
      <PopoverTrigger asChild>
        <Button
          variant="icon"
          className="group flex h-auto items-center gap-1.5 p-0"
        >
          {slippageType === 'auto' ? (
            <span
              className={`text-sm ${open ? 'text-slate-50' : 'text-slate-500 group-hover:text-slate-50'}`}
            >
              Auto
            </span>
          ) : (
            <span
              className={`text-sm ${open ? 'text-slate-50' : 'text-slate-500 group-hover:text-slate-50'}`}
            >
              {slippageValue}%
            </span>
          )}
          <PresetSettingIcon
            className={`size-4 flex-shrink-0 cursor-pointer transition-colors duration-200 ${
              open
                ? 'text-slate-50'
                : 'text-slate-500 group-hover:text-slate-50'
            }`}
          />
        </Button>
      </PopoverTrigger>
      <PopoverContent
        className="bg-dark-900 border-dark-800 border"
        container={drawerRef?.current}
      >
        <div className="flex w-full flex-col gap-3 overflow-hidden">
          <div className="flex items-center gap-2">
            <PresetSettingIcon className="size-4 flex-shrink-0 text-slate-50" />
            <span className="text-sm">Max Slippage</span>
          </div>
          <div className="text-xs text-slate-400">
            Set the allowed percentage difference between the quoted price and
            actual execution price of your trade.
          </div>
          <div className="flex flex-row items-center gap-2">
            <Button
              variant={slippageType === 'auto' ? 'secondary' : 'ghost'}
              onClick={() => setSlippageType('auto')}
              className={`h-8 flex-1 rounded-full px-0 ${slippageType === 'auto' ? 'bg-dark-700' : ''}`}
            >
              Auto
            </Button>
            {slippageType === 'auto' ? (
              <Button
                variant="ghost"
                onClick={() => setSlippageType('custom')}
                className="h-8 flex-1 rounded-full px-0 text-slate-500"
              >
                Custom
              </Button>
            ) : (
              <div className="flex-1">
                <NumericFormat
                  className="border-dark-800 bg-dark-950 h-8 w-full rounded-full border text-center text-sm placeholder:text-slate-500 focus-visible:ring-0 focus-visible:outline-none"
                  value={slippageValue}
                  onValueChange={(values, sourceInfo) => {
                    if (sourceInfo.source === 'event') {
                      setSlippageValue(values.value);
                    }
                  }}
                  isAllowed={(amount) => {
                    if (amount.floatValue === undefined) {
                      return true;
                    }
                    return amount.floatValue <= 100 && amount.floatValue >= 0;
                  }}
                  placeholder="1"
                  suffix="%"
                />
              </div>
            )}
          </div>
        </div>
      </PopoverContent>
    </Popover>
  );
};

export default SlippageSetting;
