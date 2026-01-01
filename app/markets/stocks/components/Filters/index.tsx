import CustomFilters from '@/components/CustomFilters';
import { CategorySelector } from '@/app/perps/components/Filters/CategorySelector';
import { PerpsChainSelector } from '@/app/perps/components/Filters/PerpsChainSelector';
import { TableColumnSelector } from '@/app/perps/components/Filters/TableColumnSelector';
import { TimeframeSelector } from '@/app/perps/components/Filters/TimeframeSelector';
import { stocksFilterAtom } from '@/app/perps/hooks/usePerpsTableData';
import { IS_PROD_UAT_ENV } from '@/constants';
import SpotPerpsToggle from '@/components/SpotPerpsToggle';
import { useAtomValue } from 'jotai';

const StocksFilters = ({
  columnStates,
  onColumnStatesChange,
  stockMarketType,
  onStockMarketTypeChange,
}: {
  onColumnStatesChange?: (
    newStates: Record<string, boolean | undefined>,
  ) => void;
  columnStates?: Record<string, boolean | undefined>;
  stockMarketType?: 'spot' | 'perps';
  onStockMarketTypeChange?: (newType: 'spot' | 'perps') => void;
}) => {
  const filter = useAtomValue(stocksFilterAtom);
  const selectedChain = filter.chains?.[0];

  return (
    <div className="bg-card-gradient border-white-200 flex h-13 w-full max-w-[1500px] items-center justify-between gap-2 rounded-lg border px-4">
      <div className="flex items-center gap-4">
        <SpotPerpsToggle
          mode={stockMarketType || 'perps'}
          onChange={onStockMarketTypeChange || (() => {})}
          disableSpot={true}
          spotTooltip="Coming Soon"
        />
        <div className="bg-white-200 hidden h-7 w-0.5 rounded-full md:block" />
        <span className="hidden md:block">
          <PerpsChainSelector filterAtom={stocksFilterAtom} />
          {!IS_PROD_UAT_ENV && selectedChain === 'lighter' && (
            <CategorySelector filterAtom={stocksFilterAtom} />
          )}
        </span>
      </div>
      <div className="ml-auto flex items-center justify-end gap-3">
        <TimeframeSelector />
        <CustomFilters stocks={true} />
        <TableColumnSelector
          columnStates={columnStates}
          onColumnStatesChange={onColumnStatesChange}
          filterAtom={stocksFilterAtom}
        />
      </div>
    </div>
  );
};

export default StocksFilters;
