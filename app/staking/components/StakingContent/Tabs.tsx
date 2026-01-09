import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { motion } from 'framer-motion';
import { useTranslations } from 'next-intl';
import React, { FC } from 'react';

export enum StakingTabs {
  Validators = 'Validators',
  ActivePositions = 'ActivePositions',
  RewardHistory = 'RewardHistory',
  // StakingHistory = 'StakingHistory',
}

const Tabs: FC<{
  activeTab: StakingTabs;
  setActiveTab: (tab: StakingTabs) => void;
}> = ({ activeTab, setActiveTab }) => {
  const t = useTranslations();

  return (
    <div className="flex gap-2 overflow-auto">
      {Object.values(StakingTabs).map((tab) => (
        <Button
          key={tab}
          variant={activeTab === tab ? 'secondary' : 'ghost'}
          className={cn(
            'relative h-8! rounded-lg border-none px-3 text-sm',
            activeTab === tab
              ? 'bg-transparent text-slate-50 hover:border-transparent hover:bg-transparent'
              : 'text-slate-500 hover:text-slate-500',
          )}
          onClick={() => setActiveTab(tab)}
        >
          {activeTab === tab && (
            <motion.div
              layoutId="staking-tab-background"
              className="border-white-100 absolute inset-0 rounded-lg border bg-white/8"
              initial={false}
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
          <span className="relative z-10">{t(tab)}</span>
        </Button>
      ))}
    </div>
  );
};

export default Tabs;
