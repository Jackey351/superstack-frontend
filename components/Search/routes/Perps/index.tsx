import React from 'react';
import { ChevronLeft } from 'lucide-react';
import PerpsTable from '../../components/PerpsTable';
import { useNavigate } from 'react-router';
import { useHighlighted } from '../../context/useHighlighted';
import {
  PerpsSearchTableData,
  usePerpsSearchTableData,
} from '../../hooks/usePerpsSearchTableData';
import { PerpsTableDataWithExtra } from '@/app/perps/hooks/usePerpsTableData';

const Perps = () => {
  const navigate = useNavigate();
  const { perpsData } = usePerpsSearchTableData({
    refetchOnMount: false,
  });

  const {
    highlightedRowIndex,
    highlightedType,
    handleHoverOnRow,
    highlightedSource,
  } = useHighlighted({
    spotsData: [],
    perpsData,
    poolsData: [],
    vaultsData: [],
  });

  return (
    <div className="flex h-full flex-col overflow-y-auto">
      <div className="mb-1 flex items-center gap-2 px-3">
        <div onClick={() => navigate('/')}>
          <ChevronLeft className="size-4 cursor-pointer text-slate-500 hover:text-slate-50" />
        </div>
      </div>
      <PerpsTable
        perpsData={
          perpsData as (PerpsSearchTableData & PerpsTableDataWithExtra)[]
        }
        isLoading={false}
        highlightedRowIndex={
          highlightedType === 'perps' ? highlightedRowIndex : undefined
        }
        handleHoverOnRow={handleHoverOnRow('perps')}
        highlightedSource={highlightedSource}
      />
    </div>
  );
};

export default Perps;
