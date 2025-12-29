import CustomFilters from '@/components/CustomFilters';
import { CategorySelector } from '@/app/perps/components/Filters/CategorySelector';
import { PerpsChainSelector } from '@/app/perps/components/Filters/PerpsChainSelector';
import { TableColumnSelector } from '@/app/perps/components/Filters/TableColumnSelector';
import { TimeframeSelector } from '@/app/perps/components/Filters/TimeframeSelector';
import { IS_PROD_UAT_ENV } from '@/constants';
import { useFilterCustom } from '@/components/CustomFilters/atoms';
import SpotPerpsToggle from '@/components/SpotPerpsToggle';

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
  const [filterCustom] = useFilterCustom();
  const selectedChain = filterCustom.perps.chains?.[0];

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
          <PerpsChainSelector />
          {!IS_PROD_UAT_ENV && selectedChain === 'lighter' && (
            <CategorySelector />
          )}
        </span>
      </div>
      <div className="ml-auto flex items-center justify-end gap-3">
        <TimeframeSelector />
        <CustomFilters perps={true} />
        <TableColumnSelector
          columnStates={columnStates}
          onColumnStatesChange={onColumnStatesChange}
        />
      </div>
    </div>
  );
};

export default StocksFilters;
