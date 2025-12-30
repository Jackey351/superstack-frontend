import CustomFilters from '@/components/CustomFilters';
import { CategorySelector } from './CategorySelector';
import { PerpsChainSelector } from './PerpsChainSelector';
import { TableColumnSelector } from './TableColumnSelector';
import { TimeframeSelector } from './TimeframeSelector';
import { perpsFilterAtom } from '../../hooks/usePerpsTableData';
import { IS_PROD_UAT_ENV } from '@/constants';
import { useAtomValue } from 'jotai';

const Filters = ({
  columnStates,
  onColumnStatesChange,
}: {
  onColumnStatesChange?: (
    newStates: Record<string, boolean | undefined>,
  ) => void;
  columnStates?: Record<string, boolean | undefined>;
}) => {
  const filter = useAtomValue(perpsFilterAtom);
  const selectedChain = filter.chains?.[0];

  return (
    <div className="bg-card-gradient border-white-200 flex h-13 w-full max-w-[1500px] items-center justify-between gap-2 rounded-lg border px-4">
      <div className="flex items-center gap-2">
        {!IS_PROD_UAT_ENV && (
          <PerpsChainSelector filterAtom={perpsFilterAtom} />
        )}
        {!IS_PROD_UAT_ENV && selectedChain === 'lighter' && (
          <CategorySelector filterAtom={perpsFilterAtom} />
        )}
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
    </div>
  );
};

export default Filters;
