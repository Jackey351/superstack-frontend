'use client';

import { PerpDetail } from '@/api/perps';

import { useFilterCustom } from '@/components/CustomFilters/atoms';
import { TokenTableInnerVirtualList } from '@/components/TradingTables/tables/TokenTableInnerVirtualList';
import { useIsMobile } from '@/hooks/use-mobile';
import { cn } from '@/lib/utils';
import { useAtomValue } from 'jotai';
import { useRouter } from 'next/navigation';
import { useCallback, useRef } from 'react';
import { usePerpsTableColumns } from '../../hooks/usePerpsTableColumns';
import {
  perpsFilterAtom,
  PerpsTableDataWithExtra,
  usePerpsTableData,
} from '../../hooks/usePerpsTableData';
import { selectedTimeframeAtom } from '../Filters/TimeframeSelector';
import { PerpsMobileTable } from './PerpsMobileTable';

import { Asset, AssetType } from '@/types/asset';

export const PerpsTable = ({
  initialData,
  columnStates,
  asset = AssetType.Crypto,
}: {
  initialData?: Record<string, PerpDetail>;
  columnStates?: Record<string, boolean | undefined>;
  asset?: Asset;
}) => {
  const isMobile = useIsMobile();
  const timeframe = useAtomValue(selectedTimeframeAtom);
  const filterPerps = useAtomValue(perpsFilterAtom);
  const [filterCustom] = useFilterCustom();
  const selectedChain = filterCustom.perps.chains?.[0] as
    | 'lighter'
    | 'hyperliquid';
  const category = filterCustom.perps.category;

  const { perpsData, perpsLoading } = usePerpsTableData({
    category,
    timeframe,
    refetchInterval: 1000 * 5,
    initialData,
    filterPerps,
    exchange: selectedChain,
    asset,
  });

  const { columns: perpsColumns } = usePerpsTableColumns({
    columnStates,
    selectedChain,
  });
  const router = useRouter();
  const containerRef = useRef<HTMLDivElement>(null);

  const handlePerpsClick = useCallback(
    (row: PerpsTableDataWithExtra) => {
      router.push(`/perps/${row.perpId}`);
    },
    [router],
  );

  const columns = perpsColumns;

  return (
    <div
      className="relative flex h-full w-full max-w-[1500px] justify-center overflow-hidden"
      ref={containerRef}
    >
      {isMobile ? (
        <PerpsMobileTable
          data={perpsData}
          handlePerpsClick={handlePerpsClick}
          columnStates={columnStates}
        />
      ) : (
        <div
          className={cn(
            'h-full w-[calc(100vw-32px)] max-w-[calc(100vw-32px)] overflow-y-auto',
            '[&_div[data-slot="table-container"]]:justify-center',
            '[&_div[data-slot="table-container"]]:max-w-[1500px]',
          )}
        >
          <TokenTableInnerVirtualList
            type="perps"
            data={perpsData}
            loading={perpsLoading}
            columns={columns}
            timeframe={timeframe}
            onRowClick={handlePerpsClick}
          />
        </div>
      )}
    </div>
  );
};
