import CustomFilters from '@/components/CustomFilters';
import { CategorySelector } from '@/app/perps/components/Filters/CategorySelector';
import { PerpsChainSelector } from '@/app/perps/components/Filters/PerpsChainSelector';
import { TableColumnSelector } from '@/app/perps/components/Filters/TableColumnSelector';
import { TimeframeSelector } from '@/app/perps/components/Filters/TimeframeSelector';
import { commoditiesFilterAtom } from '@/app/perps/hooks/usePerpsTableData';
import { ChainSelector } from '@/app/markets/crypto/components/Filters/ChainSelector';
import Period from '@/app/markets/crypto/components/Filters/Period';
import { SettingsSelector } from '@/app/markets/crypto/components/Filters/SettingsSelector';
import { IS_PROD_UAT_ENV } from '@/constants';
import SpotPerpsToggle from '@/components/SpotPerpsToggle';
import { useAtomValue } from 'jotai';

const CommoditiesFilters = ({
  columnStates,
  onColumnStatesChange,
  spotColumnStates,
  onSpotColumnStatesChange,
  commodityMarketType,
  onCommodityMarketTypeChange,
}: {
  onColumnStatesChange?: (
    newStates: Record<string, boolean | undefined>,
  ) => void;
  columnStates?: Record<string, boolean | undefined>;
  onSpotColumnStatesChange?: (
    newStates: Record<string, boolean | undefined>,
  ) => void;
  spotColumnStates?: Record<string, boolean | undefined>;
  commodityMarketType?: 'spot' | 'perps';
  onCommodityMarketTypeChange?: (newType: 'spot' | 'perps') => void;
}) => {
  const filter = useAtomValue(commoditiesFilterAtom);
  const selectedChain = filter.chains?.[0];

  return (
    <div className="bg-card-gradient border-white-200 flex h-13 w-full max-w-[1500px] items-center justify-between gap-2 rounded-xl border px-4">
      <div className="flex items-center gap-4">
        <span className="hidden md:block">
          {commodityMarketType === 'spot' ? (
            <ChainSelector />
          ) : (
            <>
              <PerpsChainSelector filterAtom={commoditiesFilterAtom} />
              {!IS_PROD_UAT_ENV && selectedChain === 'lighter' && (
                <CategorySelector filterAtom={commoditiesFilterAtom} />
              )}
            </>
          )}
        </span>
        <SpotPerpsToggle
          mode={commodityMarketType || 'perps'}
          onChange={onCommodityMarketTypeChange || (() => {})}
        />
      </div>
      <div className="ml-auto flex items-center justify-end gap-3">
        {commodityMarketType === 'spot' ? (
          <>
            <Period />
            <CustomFilters />
            <SettingsSelector
              columnStates={spotColumnStates}
              onColumnStatesChange={onSpotColumnStatesChange}
            />
          </>
        ) : (
          <>
            <TimeframeSelector />
            <CustomFilters commodities={true} />
            <TableColumnSelector
              columnStates={columnStates}
              onColumnStatesChange={onColumnStatesChange}
              filterAtom={commoditiesFilterAtom}
            />
          </>
        )}
      </div>
    </div>
  );
};

export default CommoditiesFilters;
