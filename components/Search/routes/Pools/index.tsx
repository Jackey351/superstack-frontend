import React from 'react';
import { ChevronLeft } from 'lucide-react';
import PoolsTable from '../../components/PoolsTable';
import { usePoolsData } from '../../context/usePoolsData';
import { useNavigate } from 'react-router';
import { useHighlighted } from '../../context/useHighlighted';

const Pools = () => {
  const navigate = useNavigate();
  const { poolsData, isLoadingPoolsData } = usePoolsData();
  const {
    highlightedRowIndex,
    highlightedType,
    handleHoverOnRow,
    highlightedSource,
  } = useHighlighted({
    spotsData: [],
    perpsData: [],
    poolsData,
    vaultsData: [],
  });

  return (
    <div className="flex h-full flex-col overflow-y-auto">
      <div className="mb-1 flex items-center gap-2 px-3">
        <div onClick={() => navigate('/')}>
          <ChevronLeft className="size-4 cursor-pointer text-slate-500 hover:text-slate-50" />
        </div>
        <span>Trending Pools</span>
      </div>
      <PoolsTable
        poolsData={poolsData}
        isLoading={isLoadingPoolsData}
        highlightedRowIndex={
          highlightedType === 'pools' ? highlightedRowIndex : undefined
        }
        handleHoverOnRow={handleHoverOnRow('pools')}
        highlightedSource={highlightedSource}
      />
    </div>
  );
};

export default Pools;
