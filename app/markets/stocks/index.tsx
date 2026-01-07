'use client';

import { PerpDetail } from '@/api/perps';
import StocksFilters from './components/Filters';
import { PerpsTable } from '@/app/perps/components/Table/PerpsTable';
import { stocksFilterAtom } from '@/app/perps/hooks/usePerpsTableData';
import { useState } from 'react';
import { AssetType } from '@/types/asset';

export default function StocksPage({
  initialData,
  initialColumnStates,
}: {
  initialData?: Record<string, PerpDetail>;
  initialColumnStates?: Record<string, boolean | undefined>;
}) {
  const [columnStates, setColumnStates] = useState<
    Record<string, boolean | undefined>
  >(initialColumnStates || {});
  const [stockMarketType, setStockMarketType] = useState<'spot' | 'perps'>(
    'perps',
  );

  return (
    <div className="flex h-full flex-col items-center overflow-hidden">
      <div className="flex h-full w-full flex-col gap-3 overflow-hidden">
        <div className="sticky top-[0.05rem] z-10 flex w-full justify-center gap-1 px-2 md:px-4">
          <StocksFilters
            columnStates={columnStates}
            onColumnStatesChange={setColumnStates}
            stockMarketType={stockMarketType}
            onStockMarketTypeChange={setStockMarketType}
          />
        </div>
        <div className="flex w-full flex-1 justify-center overflow-hidden px-2 md:px-4">
          <div className="bg-card-gradient border-white-200 mb-1 w-full rounded-xl border shadow-lg sm:w-auto">
            <PerpsTable
              initialData={initialData}
              columnStates={columnStates}
              asset={AssetType.Stocks}
              filterAtom={stocksFilterAtom}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
