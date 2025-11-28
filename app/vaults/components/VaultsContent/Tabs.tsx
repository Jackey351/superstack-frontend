import { Button } from '@/components/ui/button';
import { IS_PROD_ENV } from '@/constants';
import { cn } from '@/lib/utils';
import { motion } from 'framer-motion';
import { useTranslations } from 'next-intl';
import Link from 'next/link';
import React, { FC } from 'react';

export enum VaultsTabs {
  Vaults = 'Vaults',
  ActivePositions = 'ActivePositions',
  Points = 'Points',
  History = 'History',
}

const Tabs: FC<{
  activeTab: VaultsTabs;
  isRootPage?: boolean;
}> = ({ activeTab, isRootPage }) => {
  const t = useTranslations();

  return (
    <div className="flex gap-2 overflow-auto">
      {Object.values(VaultsTabs)
        .filter((tab) => (IS_PROD_ENV ? tab !== VaultsTabs.Points : true))
        .filter((tab) =>
          isRootPage
            ? true
            : ![VaultsTabs.History, VaultsTabs.Points].includes(tab),
        )
        .map((tab) => (
          <Link
            key={tab}
            href={
              isRootPage ? `/vaults?tab=${tab}` : `/vaults/users?tab=${tab}`
            }
          >
            <Button
              variant={activeTab === tab ? 'secondary' : 'ghost'}
              className={cn(
                'relative h-8! rounded-md border-none px-3 text-sm',
                activeTab === tab
                  ? 'bg-transparent text-slate-50 hover:border-transparent hover:bg-transparent'
                  : 'text-slate-500 hover:text-slate-500',
              )}
            >
              {activeTab === tab && (
                <motion.div
                  layoutId="vaults-tab-background"
                  className="border-white-100 absolute inset-0 rounded-md border bg-white/8"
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
          </Link>
        ))}
    </div>
  );
};

export default Tabs;
