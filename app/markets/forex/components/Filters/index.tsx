import CustomFilters from '@/components/CustomFilters';
import { CategorySelector } from '@/app/perps/components/Filters/CategorySelector';
import { PerpsChainSelector } from '@/app/perps/components/Filters/PerpsChainSelector';
import { TableColumnSelector } from '@/app/perps/components/Filters/TableColumnSelector';
import { TimeframeSelector } from '@/app/perps/components/Filters/TimeframeSelector';
import { forexFilterAtom } from '@/app/perps/hooks/usePerpsTableData';
import { IS_PROD_UAT_ENV } from '@/constants';
import SpotPerpsToggle from '@/components/SpotPerpsToggle';
import { useAtomValue } from 'jotai';

const ForexFilters = ({
  columnStates,
  onColumnStatesChange,
  forexMarketType,
  onForexMarketTypeChange,
}: {
  onColumnStatesChange?: (
    newStates: Record<string, boolean | undefined>,
  ) => void;
  columnStates?: Record<string, boolean | undefined>;
  forexMarketType?: 'spot' | 'perps';
  onForexMarketTypeChange?: (newType: 'spot' | 'perps') => void;
}) => {
  const filter = useAtomValue(forexFilterAtom);
  const selectedChain = filter.chains?.[0];

  return (
    <div className="bg-card-gradient border-white-200 flex h-13 w-full max-w-[1500px] items-center justify-between gap-2 rounded-lg border px-4">
      <div className="flex items-center gap-4">
        <SpotPerpsToggle
          mode={forexMarketType || 'perps'}
          onChange={onForexMarketTypeChange || (() => {})}
          disableSpot={true}
          spotTooltip="Coming Soon"
        />
        <div className="bg-white-200 hidden h-7 w-0.5 rounded-full md:block" />
        <span className="hidden md:block">
          <PerpsChainSelector filterAtom={forexFilterAtom} />
          {!IS_PROD_UAT_ENV && selectedChain === 'lighter' && (
            <CategorySelector filterAtom={forexFilterAtom} />
          )}
        </span>
      </div>
      <div className="ml-auto flex items-center justify-end gap-3">
        <TimeframeSelector />
        <CustomFilters forex={true} />
        <TableColumnSelector
          columnStates={columnStates}
          onColumnStatesChange={onColumnStatesChange}
          filterAtom={forexFilterAtom}
        />
      </div>
    </div>
  );
};

export default ForexFilters;
