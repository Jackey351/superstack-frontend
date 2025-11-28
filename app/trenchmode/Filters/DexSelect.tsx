import React from 'react';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import { Check, ChevronDown } from 'lucide-react';
// import { useSelectedDex, useSupportedDexes } from '../store';
import DexIcon from '@/components/DexIcon';

const DexSelect = () => {
  // const [supportedDexes] = useSupportedDexes();
  // const [selectedDexes, setSelectedDexes] = useSelectedDex();

  return (
    <Popover>
      <PopoverTrigger asChild>
        <div className="bg-dark-800 border-dark-700 hover:bg-dark-700 data-[state=open]:bg-dark-700 flex h-8 cursor-pointer items-center gap-2 rounded-md border px-2 py-0 transition-colors duration-200">
          <span className="text-sm">Launchpads</span>
          <ChevronDown className="size-4 text-slate-500" />
        </div>
      </PopoverTrigger>
      <PopoverContent className="bg-dark-900 w-[240px] border-none p-3">
        <div className="space-y-3">
          <div className="flex items-center justify-between rounded-md">
            <div className="flex items-center gap-2">
              <DexIcon dex="pumpfun" className="size-4" />
              <span className="text-sm text-slate-50">Pump.fun</span>
            </div>
            <Check className="text-brand-primary h-4 w-4" />
          </div>

          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 opacity-50">
              <DexIcon dex="believe" className="size-4" />
              <span className="text-sm text-slate-50">Believe</span>
            </div>
            <span className="text-xs text-slate-500">Coming Soon</span>
          </div>

          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 opacity-50">
              <DexIcon dex="raydium" className="size-4" />
              <span className="text-sm text-slate-50">LaunchLab</span>
            </div>
            <span className="text-xs text-slate-500">Coming Soon</span>
          </div>

          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 opacity-50">
              <DexIcon dex="boop" className="size-4" />
              <span className="text-sm text-slate-50">Boop</span>
            </div>
            <span className="text-xs text-slate-500">Coming Soon</span>
          </div>

          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 opacity-50">
              <DexIcon dex="bonk" className="size-4" />
              <span className="text-sm text-slate-50">Bonk</span>
            </div>
            <span className="text-xs text-slate-500">Coming Soon</span>
          </div>
        </div>
      </PopoverContent>
    </Popover>
  );
};

export default DexSelect;
