'use client';

import { PerpDetail } from '@/api/perps';
import CommoditiesFilters from './components/Filters';
import { PerpsTable } from '@/app/perps/components/Table/PerpsTable';
import { commoditiesFilterAtom } from '@/app/perps/hooks/usePerpsTableData';
import { useState } from 'react';
import { AssetType } from '@/types/asset';

export default function CommoditiesPage({
  initialData,
  initialColumnStates,
}: {
  initialData?: Record<string, PerpDetail>;
  initialColumnStates?: Record<string, boolean | undefined>;
}) {
  const [columnStates, setColumnStates] = useState<
    Record<string, boolean | undefined>
  >(initialColumnStates || {});
  const [commodityMarketType, setCommodityMarketType] = useState<
    'spot' | 'perps'
  >('perps');

  return (
    <div className="flex h-full flex-col items-center overflow-hidden">
      <div className="flex h-full w-full flex-col gap-3 overflow-hidden">
        <div className="sticky top-[0.05rem] z-10 flex w-full justify-center gap-1 px-2 md:px-4">
          <CommoditiesFilters
            columnStates={columnStates}
            onColumnStatesChange={setColumnStates}
            commodityMarketType={commodityMarketType}
            onCommodityMarketTypeChange={setCommodityMarketType}
          />
        </div>
        <div className="flex w-full flex-1 justify-center overflow-hidden px-2 md:px-4">
          <div className="bg-card-gradient border-white-200 mb-1 w-full rounded-lg border shadow-lg sm:w-auto">
            <PerpsTable
              initialData={initialData}
              columnStates={columnStates}
              asset={AssetType.Commodities}
              filterAtom={commoditiesFilterAtom}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
