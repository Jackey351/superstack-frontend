'use client';

import { cn } from '@/lib/utils';
import { motion } from 'framer-motion';
import { useTranslations } from 'next-intl';
import { useMemo, useState } from 'react';

export enum OverviewTab {
  OVERVIEW = 'Overview',
  ABOUT = 'About',
}

export const Overview = ({
  className,
  tabs,
}: {
  className?: string;
  tabs: {
    key: OverviewTab;
    label: React.ReactNode;
    content: React.ReactNode;
  }[];
}) => {
  const t = useTranslations();
  const [tabType, setTabType] = useState<OverviewTab>(tabs[0].key);

  const tabContent = useMemo(
    () => tabs.find((tab) => tab.key === tabType)?.content,
    [tabs, tabType],
  );

  return (
    <div
      className={cn(
        'border-white-200 bg-card-gradient flex h-70 max-h-70 min-h-70 w-full flex-1 flex-col overflow-hidden rounded-lg border',
        className,
      )}
    >
      <div className="mb-5 flex flex-col gap-2 px-4 pt-4">
        <div className="flex gap-1">
          {Object.values(OverviewTab).map((tab) => (
            <button
              key={tab}
              className={cn(
                'relative flex h-7 cursor-pointer items-center justify-center rounded-md px-2.5 text-sm font-medium transition-colors duration-200',
                tabType === tab
                  ? 'text-slate-50'
                  : 'text-slate-500 hover:text-slate-50',
              )}
              onClick={() => setTabType(tab as OverviewTab)}
            >
              {tabType === tab && (
                <motion.div
                  layoutId="overview-tab-button-background"
                  className="bg-white-200 border-white-100 absolute inset-[-1px] rounded-md border"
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
            </button>
          ))}
        </div>
      </div>
      <div className="flex flex-col gap-5 overflow-y-auto p-4 pt-0">
        {tabContent}
      </div>
    </div>
  );
};
