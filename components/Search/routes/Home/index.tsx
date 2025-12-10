import PerpsTable from '../../components/PerpsTable';
import SpotTable from '../../components/SpotTable';
import { useHighlighted } from '../../context/useHighlighted';
import { usePoolsData } from '../../context/usePoolsData';
import { useSpotsData } from '../../context/useSpotsData';

import { PerpsTableDataWithExtra } from '@/app/perps/hooks/usePerpsTableData';
import { IS_PROD_UAT_ENV } from '@/constants';
import { SearchMode } from '../../context/useSearch';
import { useSearchContext } from '../../context/useSearchContext';
import {
  PerpsSearchTableData,
  usePerpsSearchTableData,
} from '../../hooks/usePerpsSearchTableData';
import VaultTable from '../../components/VaultTable';
import {
  useVaultOrStakeData,
  VaultOrStakeSearchTableData,
} from '../../context/useVaultOrStakeData';
import { cn } from '@/lib/utils';

const Home = () => {
  const {
    spotsData: hypercoreData,
    isLoadingSpotsData: isLoadingHypercoreData,
  } = useSpotsData({ chain: 'hypercore' });
  const { spotsData: solanaData, isLoadingSpotsData: isLoadingSolanasData } =
    useSpotsData({ chain: 'solana', enabled: !IS_PROD_UAT_ENV });
  const { perpsData } = usePerpsSearchTableData({
    refetchOnMount: false,
  });
  const spotsData = [
    ...hypercoreData,
    ...(IS_PROD_UAT_ENV ? [] : solanaData),
  ].sort((a, b) => b.volume24h - a.volume24h);

  const vaultsData = useVaultOrStakeData();
  const isLoadingSpotsData = isLoadingHypercoreData && isLoadingSolanasData;
  const { poolsData } = usePoolsData(4);
  const { mode, cryptoSubMode, setCryptoSubMode } = useSearchContext();
  const {
    highlightedRowIndex,
    highlightedType,
    handleHoverOnRow,
    highlightedSource,
  } = useHighlighted({
    spotsData,
    perpsData,
    poolsData,
    vaultsData,
    mode,
  });

  return (
    <div className="flex flex-col gap-2 overflow-y-auto">
      {mode === SearchMode.Crypto && (
        <>
          {/* Spot/Perps Toggle */}
          <div className="flex justify-center px-4 pt-3">
            <div className="inline-flex rounded-lg border border-white/10 bg-white/5 p-1">
              <button
                onClick={() => setCryptoSubMode('spot')}
                className={cn(
                  'rounded-md border border-transparent px-4 py-1.5 text-sm font-medium transition-all duration-200',
                  cryptoSubMode === 'spot'
                    ? 'text-blue border-[#0092FF]/5 bg-[#0092FF]/15'
                    : 'text-slate-400 hover:text-slate-200',
                )}
              >
                Spot
              </button>
              <button
                onClick={() => setCryptoSubMode('perps')}
                className={cn(
                  'rounded-md border border-transparent px-4 py-1.5 text-sm font-medium transition-all duration-200',
                  cryptoSubMode === 'perps'
                    ? 'text-blue border-[#0092FF]/5 bg-[#0092FF]/15'
                    : 'text-slate-400 hover:text-slate-200',
                )}
              >
                Perps
              </button>
            </div>
          </div>

          {cryptoSubMode === 'spot' ? (
            <div className="flex h-full flex-1 flex-col">
              <SpotTable
                scrollable={true}
                spotsData={spotsData}
                isLoading={isLoadingSpotsData}
                highlightedRowIndex={
                  highlightedType === 'spot' ? highlightedRowIndex : undefined
                }
                handleHoverOnRow={handleHoverOnRow('spot')}
                highlightedSource={highlightedSource}
              />
            </div>
          ) : (
            <div className="flex h-full flex-1 flex-col">
              <PerpsTable
                scrollable={true}
                perpsData={
                  perpsData.sort(
                    (a, b) => b.dayNtlVlm - a.dayNtlVlm,
                  ) as (PerpsSearchTableData & PerpsTableDataWithExtra)[]
                }
                isLoading={false}
                highlightedRowIndex={
                  highlightedType === 'perps' ? highlightedRowIndex : undefined
                }
                handleHoverOnRow={handleHoverOnRow('perps')}
                highlightedSource={highlightedSource}
              />
            </div>
          )}
        </>
      )}

      {mode === SearchMode.Vaults && (
        <div className="flex h-full flex-1 flex-col">
          <VaultTable
            scrollable={true}
            vaultsData={
              vaultsData.sort(
                (a, b) => Number(b.tvl ?? 0) - Number(a.tvl ?? 0),
              ) as VaultOrStakeSearchTableData[]
            }
            isLoading={false}
            highlightedRowIndex={
              highlightedType === 'vaults' ? highlightedRowIndex : undefined
            }
            handleHoverOnRow={handleHoverOnRow('vaults')}
            highlightedSource={highlightedSource}
          />
        </div>
      )}
    </div>
  );
};

export default Home;
