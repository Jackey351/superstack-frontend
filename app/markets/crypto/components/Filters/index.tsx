import CustomFilters from '@/components/CustomFilters';
import { ChainSelector } from './ChainSelector';
import Period from './Period';
import { SettingsSelector } from './SettingsSelector';
import { IS_PROD_ENV } from '@/constants';

const Filters = ({
  columnStates,
  onColumnStatesChange,
}: {
  columnStates?: Record<string, boolean | undefined>;
  onColumnStatesChange?: (
    newStates: Record<string, boolean | undefined>,
  ) => void;
}) => {
  return (
    <div className="bg-card-gradient border-white-200 flex h-13 w-full max-w-[1500px] items-center justify-between gap-2 rounded-xl border px-4">
      <div className="flex items-center gap-2">
        {!IS_PROD_ENV && <ChainSelector />}
        <CustomFilters />
      </div>
      <div className="ml-auto flex items-center justify-end gap-3">
        <Period />
        <SettingsSelector
          columnStates={columnStates}
          onColumnStatesChange={onColumnStatesChange}
        />
      </div>
    </div>
  );
};

export default Filters;
