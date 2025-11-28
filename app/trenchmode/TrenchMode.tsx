'use client';

import BottomTab from '@/components/BottomTab';
import { TrenchModeTab } from './FilterPanel/formSchema';
import Filters from './Filters';
import PoolsCard from './PoolsCard';
import { useEffect, useState } from 'react';
import { useIsMobile } from '@/hooks/use-mobile';
import { useRouter } from 'next/navigation';

export default function TrenchMode() {
  const isMobile = useIsMobile();
  const [activeTab, setActiveTab] = useState(TrenchModeTab.NewPairs);
  const router = useRouter();

  useEffect(() => {
    router.prefetch('/spot/id');
  }, [router]);

  return (
    <div className="flex flex-1 flex-col overflow-hidden">
      <Filters />
      {isMobile ? (
        <PoolsCard label={activeTab} />
      ) : (
        <div className="grid flex-1 grid-cols-3 gap-3 overflow-hidden px-4 pb-3">
          <PoolsCard label={TrenchModeTab.NewPairs} />
          <PoolsCard label={TrenchModeTab.FinalStretch} />
          <PoolsCard label={TrenchModeTab.Migrated} />
        </div>
      )}

      <BottomTab
        tabs={[
          TrenchModeTab.NewPairs,
          TrenchModeTab.FinalStretch,
          TrenchModeTab.Migrated,
        ]}
        activeTab={activeTab}
        onChange={(tab) => {
          setActiveTab(tab as TrenchModeTab);
        }}
        className="flex md:hidden"
      />
    </div>
  );
}
