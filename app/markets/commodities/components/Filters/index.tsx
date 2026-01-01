import CustomFilters from '@/components/CustomFilters';
import { CategorySelector } from '@/app/perps/components/Filters/CategorySelector';
import { PerpsChainSelector } from '@/app/perps/components/Filters/PerpsChainSelector';
import { TableColumnSelector } from '@/app/perps/components/Filters/TableColumnSelector';
import { TimeframeSelector } from '@/app/perps/components/Filters/TimeframeSelector';
import { commoditiesFilterAtom } from '@/app/perps/hooks/usePerpsTableData';
import { IS_PROD_UAT_ENV } from '@/constants';
import SpotPerpsToggle from '@/components/SpotPerpsToggle';
import { useAtomValue } from 'jotai';

const CommoditiesFilters = ({
  columnStates,
  onColumnStatesChange,
  commodityMarketType,
  onCommodityMarketTypeChange,
}: {
  onColumnStatesChange?: (
    newStates: Record<string, boolean | undefined>,
  ) => void;
  columnStates?: Record<string, boolean | undefined>;
  commodityMarketType?: 'spot' | 'perps';
  onCommodityMarketTypeChange?: (newType: 'spot' | 'perps') => void;
}) => {
  const filter = useAtomValue(commoditiesFilterAtom);
  const selectedChain = filter.chains?.[0];

  return (
    <div className="bg-card-gradient border-white-200 flex h-13 w-full max-w-[1500px] items-center justify-between gap-2 rounded-lg border px-4">
      <div className="flex items-center gap-4">
        <SpotPerpsToggle
          mode={commodityMarketType || 'perps'}
          onChange={onCommodityMarketTypeChange || (() => {})}
          disableSpot={true}
          spotTooltip="Coming Soon"
        />
        <div className="bg-white-200 hidden h-7 w-0.5 rounded-full md:block" />
        <span className="hidden md:block">
          <PerpsChainSelector filterAtom={commoditiesFilterAtom} />
          {!IS_PROD_UAT_ENV && selectedChain === 'lighter' && (
            <CategorySelector filterAtom={commoditiesFilterAtom} />
          )}
        </span>
      </div>
      <div className="ml-auto flex items-center justify-end gap-3">
        <TimeframeSelector />
        <CustomFilters commodities={true} />
        <TableColumnSelector
          columnStates={columnStates}
          onColumnStatesChange={onColumnStatesChange}
          filterAtom={commoditiesFilterAtom}
        />
      </div>
    </div>
  );
};

export default CommoditiesFilters;
