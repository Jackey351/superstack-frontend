'use client';

import { cn } from '@/lib/utils';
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
        <div className="flex gap-2">
          {Object.values(OverviewTab).map((tab) => (
            <button
              key={tab}
              className={cn(
                'flex h-7 cursor-pointer items-center justify-center rounded-sm px-2 text-sm transition-colors duration-200 hover:text-slate-50',
                tabType === tab
                  ? 'border-white-100 bg-white-400 border text-slate-50'
                  : 'hover:bg-white-400 border border-transparent text-slate-500',
              )}
              onClick={() => setTabType(tab as OverviewTab)}
            >
              <span>{t(tab)}</span>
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
