'use client';

import { SpotData } from '@/api/markets';
import { PerpDetail } from '@/api/perps';
import { useMemo, useState } from 'react';
import SpotFilters from './components/Filters';
import PerpsFilters from '@/app/perps/components/Filters';
import { SpotTable } from './components/Table/SpotTable';
import { PerpsTable } from '@/app/perps/components/Table/PerpsTable';
import { useEffect } from 'react';
import { useRouter, useParams, usePathname } from 'next/navigation';
import { useAtom } from 'jotai';
import { reflinkCodeAtom } from '@/context/referral';
import { useCWI } from '@/hooks/use-cwi';
import TradingPage from '@/components/TradingPage';
import { cn } from '@/lib/utils';

type MarketType = 'spot' | 'perps';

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
        {/* Market Type Toggle */}
        <div className="flex w-full justify-center px-2 pt-3 md:px-4">
          <div className="bg-card-gradient border-white-200 inline-flex rounded-lg border p-1">
            <button
              onClick={() => setMarketType('spot')}
              className={cn(
                'rounded-md px-6 py-2 text-base font-medium transition-all duration-200',
                marketType === 'spot'
                  ? 'bg-[#35F7FE]/10 text-[#35F7FE]'
                  : 'text-slate-400 hover:text-slate-200',
              )}
            >
              Spot
            </button>
            <button
              onClick={() => setMarketType('perps')}
              className={cn(
                'rounded-md px-6 py-2 text-base font-medium transition-all duration-200',
                marketType === 'perps'
                  ? 'bg-[#35F7FE]/10 text-[#35F7FE]'
                  : 'text-slate-400 hover:text-slate-200',
              )}
            >
              Perps
            </button>
          </div>
        </div>

        <div className="sticky top-[0.05rem] z-10 flex w-full justify-center gap-1 px-2 md:px-4">
          {marketType === 'spot' ? (
            <SpotFilters
              columnStates={spotColumnStates}
              onColumnStatesChange={setSpotColumnStates}
            />
          ) : (
            <PerpsFilters
              columnStates={perpsColumnStates}
              onColumnStatesChange={setPerpsColumnStates}
            />
          )}
        </div>
        <div className="flex w-full flex-1 justify-center overflow-hidden px-2 md:px-4">
          <div className="bg-card-gradient border-white-200 mb-1 flex w-full justify-center rounded-lg border shadow-lg lg:w-auto">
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
