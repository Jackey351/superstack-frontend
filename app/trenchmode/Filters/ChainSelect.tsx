import React from 'react';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import { ChevronDown } from 'lucide-react';
import Image from 'next/image';
import { Check } from 'lucide-react';
import BSCIcon from '@/public/bsc.svg';
import SolIcon from '@/public/sol_black_bg.webp';
import BaseIcon from '@/public/base.svg';
import { useTranslations } from 'next-intl';

const ChainSelect = () => {
  const t = useTranslations();
  return (
    <Popover>
      <PopoverTrigger asChild>
        <div className="bg-dark-800 border-dark-700 hover:bg-dark-700 data-[state=open]:bg-dark-700 flex h-8 cursor-pointer items-center gap-2 rounded-md border px-2 py-0 transition-colors duration-200">
          <span className="text-sm">{t('Chains')}</span>
          <ChevronDown className="size-4 text-slate-500" />
        </div>
      </PopoverTrigger>
      <PopoverContent className="bg-dark-900 w-[240px] border-none p-3">
        <div className="space-y-3">
          <div className="flex items-center justify-between rounded-md">
            <div className="flex items-center gap-2">
              <Image src={SolIcon} alt="sol" className="size-4" />
              <span className="text-sm text-slate-50">Solana</span>
            </div>
            <Check className="text-brand-primary h-4 w-4" />
          </div>

          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 opacity-50">
              <BaseIcon className="size-4" />
              <span className="text-sm text-slate-50">Base</span>
            </div>
            <span className="text-xs text-slate-500">{t('Coming Soon')} </span>
          </div>

          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 opacity-50">
              <BSCIcon className="size-4" />
              <span className="text-sm text-slate-50">BSC</span>
            </div>
            <span className="text-xs text-slate-500">{t('Coming Soon')}</span>
          </div>
        </div>
      </PopoverContent>
    </Popover>
  );
};

export default ChainSelect;
