'use client';

import { SpotData } from '@/api/markets';
import { PerpDetail } from '@/api/perps';
import { useMemo, useState } from 'react';
import { SpotTable } from './components/Table/SpotTable';
import { PerpsTable } from '@/app/perps/components/Table/PerpsTable';
import { useEffect } from 'react';
import { useRouter, useParams, usePathname } from 'next/navigation';
import { atom, useAtom } from 'jotai';
import { reflinkCodeAtom } from '@/context/referral';
import { useCWI } from '@/hooks/use-cwi';
import TradingPage from '@/components/TradingPage';
import CustomFilters from '@/components/CustomFilters';
import { CategorySelector as SpotCategorySelector } from './components/Filters/CategorySelector';
import { ChainSelector } from './components/Filters/ChainSelector';
import Period from './components/Filters/Period';
import { SettingsSelector } from './components/Filters/SettingsSelector';
import { CategorySelector as PerpsCategorySelector } from '@/app/perps/components/Filters/CategorySelector';
import { PerpsChainSelector } from '@/app/perps/components/Filters/PerpsChainSelector';
import { TableColumnSelector } from '@/app/perps/components/Filters/TableColumnSelector';
import { TimeframeSelector } from '@/app/perps/components/Filters/TimeframeSelector';
import { perpsFilterAtom } from '@/app/perps/hooks/usePerpsTableData';
import SpotPerpsToggle from '@/components/SpotPerpsToggle';

export const marketsPathAtom = atom<string>('/markets/crypto');

type MarketType = 'spot' | 'perps';

// Spot filters content without the outer container
export const SpotFiltersContent = ({
  columnStates,
  onColumnStatesChange,
  isSearch,
}: {
  columnStates?: Record<string, boolean | undefined>;
  onColumnStatesChange?: (
    newStates: Record<string, boolean | undefined>,
  ) => void;
  isSearch?: boolean;
}) => {
  return (
    <>
      <div className="hidden items-center gap-3 md:flex">
        <SpotCategorySelector isSearch={isSearch} />
      </div>
      <div className="ml-auto flex items-center justify-end gap-3">
        <Period />
        <CustomFilters />
        <SettingsSelector
          columnStates={columnStates}
          onColumnStatesChange={onColumnStatesChange}
        />
      </div>
    </>
  );
};

// Perps filters content without the outer container
export const PerpsFiltersContent = ({
  columnStates,
  onColumnStatesChange,
}: {
  onColumnStatesChange?: (
    newStates: Record<string, boolean | undefined>,
  ) => void;
  columnStates?: Record<string, boolean | undefined>;
}) => {
  return (
    <>
      <div className="hidden items-center gap-3 md:flex">
        <PerpsCategorySelector filterAtom={perpsFilterAtom} />
      </div>
      <div className="ml-auto flex items-center justify-end gap-3">
        <TimeframeSelector />
        <CustomFilters perps={true} />
        <TableColumnSelector
          columnStates={columnStates}
          onColumnStatesChange={onColumnStatesChange}
          filterAtom={perpsFilterAtom}
        />
      </div>
    </>
  );
};

export default function MarketsPage({
  initialData,
  initialColumnStates,
  initialPerpsData,
  initialPerpsColumnStates,
}: {
  initialData?: SpotData[];
  initialColumnStates?: Record<string, boolean | undefined>;
  initialPerpsData?: Record<string, PerpDetail>;
  initialPerpsColumnStates?: Record<string, boolean | undefined>;
}) {
  const [marketType, setMarketType] = useState<MarketType>(() => {
    if (typeof window === 'undefined') return 'spot';
    const saved = localStorage.getItem('marketType');
    return (saved as MarketType) || 'spot';
  });

  const [spotColumnStates, setSpotColumnStates] = useState<
    Record<string, boolean | undefined>
  >(initialColumnStates || {});
  const [perpsColumnStates, setPerpsColumnStates] = useState<
    Record<string, boolean | undefined>
  >(initialPerpsColumnStates || {});

  const pathname = usePathname();
  const router = useRouter();
  const params = useParams<{ code: string }>();
  const [, setReflinkCode] = useAtom(reflinkCodeAtom);
  const { isResetOpenOnMarketsPage } = useCWI();

  useEffect(() => {
    if (params?.code) {
      setReflinkCode(params.code);
    }
  }, [params, router, setReflinkCode]);

  useEffect(() => {
    localStorage.setItem('marketType', marketType);
  }, [marketType]);

  const openOnMarketsPage = useMemo(
    () => localStorage.getItem('openOnMarketsPage'),
    [],
  );
  if (
    pathname === '/' &&
    // !isSettingOpenOnMarketsPage &&
    !isResetOpenOnMarketsPage
  ) {
    if (!openOnMarketsPage || !JSON.parse(openOnMarketsPage)) {
      return <TradingPage />;
    }
  }

  return (
    <div className="flex h-full flex-col items-center overflow-hidden">
      <div className="flex h-full w-full flex-col gap-3 overflow-hidden">
        <div className="sticky top-[0.05rem] z-10 flex w-full justify-center gap-1 px-2 md:px-4">
          <div className="bg-card-gradient border-white-200 flex h-13 w-full max-w-[1500px] items-center gap-4 rounded-xl border px-4">
            {/* Chain Selector */}
            <div className="hidden md:block">
              {marketType === 'spot' ? (
                <ChainSelector />
              ) : (
                <PerpsChainSelector filterAtom={perpsFilterAtom} />
              )}
            </div>

            {/* Market Type Toggle */}
            <SpotPerpsToggle mode={marketType} onChange={setMarketType} />

            {/* Filter Content */}
            {marketType === 'spot' ? (
              <SpotFiltersContent
                columnStates={spotColumnStates}
                onColumnStatesChange={setSpotColumnStates}
              />
            ) : (
              <PerpsFiltersContent
                columnStates={perpsColumnStates}
                onColumnStatesChange={setPerpsColumnStates}
              />
            )}
          </div>
        </div>
        <div className="flex w-full flex-1 justify-center overflow-hidden px-2 md:px-4">
          <div className="bg-card-gradient border-white-200 mb-1 flex w-full justify-center rounded-xl border shadow-lg lg:w-auto">
            {marketType === 'spot' ? (
              <SpotTable
                initialData={initialData}
                columnStates={spotColumnStates}
              />
            ) : (
              <PerpsTable
                initialData={initialPerpsData}
                columnStates={perpsColumnStates}
              />
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
