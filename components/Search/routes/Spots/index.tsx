import React from 'react';
import { ChevronLeft } from 'lucide-react';
import { useSpotsData } from '../../context/useSpotsData';
import SpotTable from '../../components/SpotTable';
import { useNavigate } from 'react-router';
import { useHighlighted } from '../../context/useHighlighted';

const Spots = () => {
  const navigate = useNavigate();
  const { spotsData, isLoadingSpotsData } = useSpotsData({});
  const {
    highlightedRowIndex,
    highlightedType,
    handleHoverOnRow,
    highlightedSource,
  } = useHighlighted({
    spotsData,
    perpsData: [],
    poolsData: [],
    vaultsData: [],
  });

  return (
    <div className="flex h-full flex-col overflow-y-auto">
      <div className="mb-1 flex items-center gap-2 px-3">
        <div onClick={() => navigate('/')}>
          <ChevronLeft className="size-4 cursor-pointer text-slate-500 hover:text-slate-50" />
        </div>
        <span>Trending Tokens</span>
      </div>
      <SpotTable
        spotsData={spotsData}
        isLoading={isLoadingSpotsData}
        highlightedRowIndex={
          highlightedType === 'spot' ? highlightedRowIndex : undefined
        }
        handleHoverOnRow={handleHoverOnRow('spot')}
        highlightedSource={highlightedSource}
      />
    </div>
  );
};

export default Spots;
