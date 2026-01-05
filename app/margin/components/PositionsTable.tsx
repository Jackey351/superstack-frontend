import { CreditTablesProvider } from '@/components/TradingTables/context/CreditTablesContext';
import { TradingTablesTabs } from '@/components/TradingTables/context/types';
import { CreditTables } from '@/components/TradingTables/CreditTables';
import { cn } from '@/lib/utils';
import { useState } from 'react';

export const PositionsTable = ({ className }: { className?: string }) => {
  const [activeSubTab, setActiveSubTab] = useState<TradingTablesTabs>(
    TradingTablesTabs.Positions,
  );

  return (
    <CreditTablesProvider
      loading={false}
      activeTab={activeSubTab}
      setActiveTab={setActiveSubTab}
    >
      <CreditTables className={cn('h-full min-h-[400px]', className)} />
    </CreditTablesProvider>
  );
};
