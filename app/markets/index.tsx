'use client';

import { SpotData } from '@/api/markets';
import { useMemo, useState } from 'react';
import Filters from './components/Filters';
import { SpotTable } from './components/Table/SpotTable';
import { useEffect } from 'react';
import { useRouter, useParams, usePathname } from 'next/navigation';
import { useAtom } from 'jotai';
import { reflinkCodeAtom } from '@/context/referral';
import { useCWI } from '@/hooks/use-cwi';
import TradingPage from '@/components/TradingPage';
export default function MarketsPage({
  initialData,
  initialColumnStates,
}: {
  initialData?: SpotData[];
  initialColumnStates?: Record<string, boolean | undefined>;
}) {
  const [columnStates, setColumnStates] = useState<
    Record<string, boolean | undefined>
  >(initialColumnStates || {});

  const pathname = usePathname();
  const router = useRouter();
  const params = useParams<{ code: string }>();
  const [, setReflinkCode] = useAtom(reflinkCodeAtom);
  const { isSettingOpenOnTradingPage, isResetOpenOnTradingPage } = useCWI();

  useEffect(() => {
    if (params?.code) {
      setReflinkCode(params.code);
    }
  }, [params, router, setReflinkCode]);

  const openOnTradingPage = useMemo(
    () => localStorage.getItem('openOnTradingPage'),
    [],
  );

  if (
    pathname === '/' &&
    !isSettingOpenOnTradingPage &&
    !isResetOpenOnTradingPage
  ) {
    if (openOnTradingPage && JSON.parse(openOnTradingPage)) {
      return <TradingPage />;
    }
  }

  return (
    <div className="flex h-full flex-col items-center overflow-hidden">
      <div className="flex h-full w-full flex-col gap-3 overflow-hidden">
        <div className="sticky top-[0.05rem] z-10 flex w-full justify-center gap-1 px-2 md:px-4">
          <Filters
            columnStates={columnStates}
            onColumnStatesChange={setColumnStates}
          />
        </div>
        <div className="flex w-full flex-1 justify-center overflow-hidden px-2 md:px-4">
          <div className="bg-card-gradient border-white-200 mb-1 flex w-full justify-center rounded-lg border shadow-lg lg:w-auto">
            <SpotTable initialData={initialData} columnStates={columnStates} />
          </div>
        </div>
      </div>
    </div>
  );
}
