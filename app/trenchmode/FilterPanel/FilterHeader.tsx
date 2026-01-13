import { X } from 'lucide-react';
import { DrawerClose } from '@/components/ui/drawer';
import { DrawerTitle } from '@/components/ui/drawer';
import { DrawerHeader } from '@/components/ui/drawer';
import { ListFilter } from 'lucide-react';
import React, { FC } from 'react';
import { TrenchModeCategory, TrenchModeTab } from './formSchema';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { motion } from 'framer-motion';

const FilterHeader: FC<{
  selectedTab: TrenchModeTab;
  setSelectedTab: (tab: TrenchModeTab) => void;
  category: TrenchModeCategory;
  setCategory: (category: TrenchModeCategory) => void;
  diff: {
    [key in TrenchModeTab]: number;
  };
}> = ({ selectedTab, setSelectedTab, category, setCategory, diff }) => {
  return (
    <>
      <DrawerHeader className="flex h-12 items-center justify-center border-b p-4">
        <DrawerTitle className="w-full">
          <div className="flex items-center gap-2">
            <ListFilter className="size-4 flex-shrink-0" />
            <span className="mt-0.5 font-medium">Trench Mode Filter</span>
            <DrawerClose asChild>
              <X className="ml-auto size-4 cursor-pointer text-slate-500" />
            </DrawerClose>
          </div>
        </DrawerTitle>
      </DrawerHeader>
      <div className="relative mb-4 flex min-h-[2.5rem] items-center overflow-x-auto border-b md:h-auto">
        {Object.values(TrenchModeTab).map((tab) => (
          <button
            key={tab}
            className={`relative flex h-9 cursor-pointer items-center gap-2 px-4 text-sm whitespace-nowrap transition-colors duration-200 hover:text-slate-50 ${
              selectedTab === tab ? 'text-slate-50' : 'text-slate-500'
            }`}
            onClick={() => setSelectedTab(tab)}
          >
            {tab}
            {diff[tab] > 0 && (
              <span className="bg-brand-primary flex size-4 items-center justify-center rounded-xs text-xs text-slate-50">
                {diff[tab]}
              </span>
            )}
            {selectedTab === tab && (
              <motion.div
                className="absolute right-0 bottom-0 left-0 h-px bg-slate-50"
                layoutId="activeTrenchModeTabLine"
                style={{
                  originY: '0px',
                }}
                transition={{
                  type: 'spring',
                  stiffness: 400,
                  damping: 30,
                  mass: 0.5,
                }}
              />
            )}
          </button>
        ))}
      </div>
      <div className="flex items-center gap-1 px-4">
        {Object.values(TrenchModeCategory).map((option) => (
          <Button
            key={option}
            variant={category === option ? 'secondary' : 'ghost'}
            className={cn(
              'h-7 rounded border-none px-2.5 py-0 text-sm',
              category !== option && 'text-slate-500 hover:text-slate-500',
            )}
            onClick={() => setCategory(option)}
          >
            {option}
          </Button>
        ))}
      </div>
    </>
  );
};

export default FilterHeader;
