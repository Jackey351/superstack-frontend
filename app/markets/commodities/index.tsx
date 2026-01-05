'use client';

import { PerpDetail } from '@/api/perps';
import { SpotData } from '@/api/markets';
import CommoditiesFilters from './components/Filters';
import { PerpsTable } from '@/app/perps/components/Table/PerpsTable';
import { SpotTable } from '@/app/markets/crypto/components/Table/SpotTable';
import { commoditiesFilterAtom } from '@/app/perps/hooks/usePerpsTableData';
import { useState, useEffect } from 'react';
import { AssetType } from '@/types/asset';

export default function CommoditiesPage({
  initialData,
  initialColumnStates,
  initialSpotData,
  initialSpotColumnStates,
}: {
  initialData?: Record<string, PerpDetail>;
  initialColumnStates?: Record<string, boolean | undefined>;
  initialSpotData?: SpotData[];
  initialSpotColumnStates?: Record<string, boolean | undefined>;
}) {
  const [columnStates, setColumnStates] = useState<
    Record<string, boolean | undefined>
  >(initialColumnStates || {});
  const [spotColumnStates, setSpotColumnStates] = useState<
    Record<string, boolean | undefined>
  >(initialSpotColumnStates || {});
  const [commodityMarketType, setCommodityMarketType] = useState<
    'spot' | 'perps'
  >(() => {
    if (typeof window === 'undefined') return 'spot';
    const saved = localStorage.getItem('commodityMarketType');
    return (saved as 'spot' | 'perps') || 'spot';
  });

  // Persist commodity market type to localStorage
  useEffect(() => {
    localStorage.setItem('commodityMarketType', commodityMarketType);
  }, [commodityMarketType]);

  return (
    <div className="flex h-full flex-col items-center overflow-hidden">
      <div className="flex h-full w-full flex-col gap-3 overflow-hidden">
        <div className="sticky top-[0.05rem] z-10 flex w-full justify-center gap-1 px-2 md:px-4">
          <CommoditiesFilters
            columnStates={columnStates}
            onColumnStatesChange={setColumnStates}
            spotColumnStates={spotColumnStates}
            onSpotColumnStatesChange={setSpotColumnStates}
            commodityMarketType={commodityMarketType}
            onCommodityMarketTypeChange={setCommodityMarketType}
          />
        </div>
        <div className="flex w-full flex-1 justify-center overflow-hidden px-2 md:px-4">
          <div className="bg-card-gradient border-white-200 mb-1 w-full rounded-lg border shadow-lg sm:w-auto">
            {commodityMarketType === 'spot' ? (
              <SpotTable
                initialData={initialSpotData}
                columnStates={spotColumnStates}
                category="commodities"
              />
            ) : (
              <PerpsTable
                initialData={initialData}
                columnStates={columnStates}
                asset={AssetType.Commodities}
                filterAtom={commoditiesFilterAtom}
              />
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
