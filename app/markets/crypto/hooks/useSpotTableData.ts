import { fetchSpotsData, SpotData, SpotTimeframe } from '@/api/markets';
import { useFilterCustom } from '@/components/CustomFilters/atoms';
import {
  spotAssetAtom,
  useSubscribeAllMids,
} from '@/context/hyperliquid/useWebDataCtxs';
import { useQuery } from '@tanstack/react-query';
import { atom, useAtomValue } from 'jotai';
import { isNil, trim } from 'lodash-es';
import { useEffect, useMemo, useState } from 'react';

export const spotTimeframeAtom = atom<SpotTimeframe>(SpotTimeframe.H24);

export type SpotTableData = SpotData & {
  dayNtlVlm?: number;
  prevDayPx?: number;
};

export const useSpotTableData = (
  selectedChain: string,
  {
    filterCustom,
    filterPeriod,
    category: propCategory,
  }: {
    filterPeriod: SpotTimeframe;
    filterCustom: ReturnType<typeof useFilterCustom>[0];
    category?: string;
  },
  {
    offset = 0,
    refetchInterval = 3 * 1000 * 60,
    initialData,
    enabled = true,
  }: {
    offset?: number;
    refetchInterval?: number;
    initialData?: SpotData[];
    enabled?: boolean;
  } = {},
) => {
  // Subscribe to all mids
  useSubscribeAllMids({
    enabled: Boolean(enabled && selectedChain === 'hypercore'),
  });

  const [sortKey, setSortKey] = useState<
    | {
        key: string;
        direction: 'asc' | 'desc' | 'changeRateAsc' | 'changeRateDesc';
      }
    | undefined
  >();
  const [accumulatedData, setAccumulatedData] = useState<SpotData[]>([]);
  const spotAssetData = useAtomValue(spotAssetAtom);

  // Use prop category if provided, otherwise use filter category
  const effectiveCategory =
    propCategory ||
    (filterCustom.spots.category && filterCustom.spots.category !== 'all'
      ? filterCustom.spots.category
      : undefined);

  const {
    data: _spotHypercoreData,
    isLoading: spotHypercoreLoading,
    error: spotHypercoreError,
  } = useQuery({
    queryKey: [
      'spot-markets-hypercore-data',
      {
        time: filterPeriod,
        limit: 300,
        chain:
          filterCustom.spots.chains.length > 0
            ? filterCustom.spots.chains.join(',')
            : undefined,
        category: effectiveCategory,
        market_cap_min: filterCustom.spots.mcap.min,
        market_cap_max: filterCustom.spots.mcap.max,
        fdv_min: filterCustom.spots.fdv.min,
        fdv_max: filterCustom.spots.fdv.max,
        liquidity_min: filterCustom.spots.liquidity.min,
        liquidity_max: filterCustom.spots.liquidity.max,
        volume_min: filterCustom.spots.volume.min,
        volume_max: filterCustom.spots.volume.max,
        txns_min: filterCustom.spots.txns.min,
        txns_max: filterCustom.spots.txns.max,
        buys_min: filterCustom.spots.buys.min,
        buys_max: filterCustom.spots.buys.max,
        sells_min: filterCustom.spots.sells.min,
        sells_max: filterCustom.spots.sells.max,
        makers_min: filterCustom.spots.makers.min,
        makers_max: filterCustom.spots.makers.max,
        change_min:
          !isNil(filterCustom.spots.changePercent.min) &&
          !!trim(filterCustom.spots.changePercent.min)
            ? Number(trim(filterCustom.spots.changePercent.min)) / 100
            : undefined,
        change_max:
          !isNil(filterCustom.spots.changePercent.max) &&
          !!trim(filterCustom.spots.changePercent.max)
            ? Number(trim(filterCustom.spots.changePercent.max)) / 100
            : undefined,
      },
    ],
    queryFn: ({ queryKey: [, params] }) => fetchSpotsData(params),
    enabled: Boolean(enabled && selectedChain === 'hypercore'),
    initialData,
    refetchInterval,
  });

  const spotHypercoreData = useMemo(() => {
    return _spotHypercoreData?.map((item) => {
      if (spotAssetData?.[item.poolAddress]?.midPx !== undefined) {
        const midPx = Number(spotAssetData?.[item.poolAddress]?.midPx);
        const basePrice = item.priceUsd / (item.priceChange + 1);
        return {
          ...item,
          priceUsd: midPx,
          priceChange: midPx / basePrice - 1,
          dayNtlVlm: Number(spotAssetData?.[item.poolAddress]?.dayNtlVlm),
          prevDayPx: Number(spotAssetData?.[item.poolAddress]?.prevDayPx),
        };
      }

      return item;
    });
  }, [_spotHypercoreData, spotAssetData]);

  const {
    data: spotSolanaData,
    isLoading: spotSolanaLoading,
    error: spotSolanaError,
  } = useQuery({
    queryKey: [
      'spot-markets-solana-data',
      {
        offset,
        time: filterPeriod,
        limit: 200,
        chain:
          filterCustom.spots.chains.length > 0
            ? filterCustom.spots.chains.join(',')
            : undefined,
        market_cap_min: filterCustom.spots.mcap.min,
        market_cap_max: filterCustom.spots.mcap.max,
        fdv_min: filterCustom.spots.fdv.min,
        fdv_max: filterCustom.spots.fdv.max,
        liquidity_min: filterCustom.spots.liquidity.min,
        liquidity_max: filterCustom.spots.liquidity.max,
        volume_min: filterCustom.spots.volume.min,
        volume_max: filterCustom.spots.volume.max,
        txns_min: filterCustom.spots.txns.min,
        txns_max: filterCustom.spots.txns.max,
        buys_min: filterCustom.spots.buys.min,
        buys_max: filterCustom.spots.buys.max,
        sells_min: filterCustom.spots.sells.min,
        sells_max: filterCustom.spots.sells.max,
        makers_min: filterCustom.spots.makers.min,
        makers_max: filterCustom.spots.makers.max,
        change_min:
          !isNil(filterCustom.spots.changePercent.min) &&
          !!trim(filterCustom.spots.changePercent.min)
            ? Number(trim(filterCustom.spots.changePercent.min)) / 100
            : undefined,
        change_max:
          !isNil(filterCustom.spots.changePercent.max) &&
          !!trim(filterCustom.spots.changePercent.max)
            ? Number(trim(filterCustom.spots.changePercent.max)) / 100
            : undefined,
      },
    ],
    queryFn: ({ queryKey: [, params] }) => fetchSpotsData(params),
    enabled: Boolean(enabled && selectedChain === 'solana'),
    refetchInterval,
  });

  useEffect(() => {
    const currentData =
      selectedChain === 'hypercore' ? spotHypercoreData : spotSolanaData;

    if (currentData) {
      if (offset === 0) {
        setAccumulatedData(currentData);
      } else {
        setAccumulatedData((prev) => {
          const newItems = currentData.filter(
            (item) =>
              !prev.some((existing) => existing.tokenMint === item.tokenMint),
          );
          return [...prev, ...newItems];
        });
      }
    }
  }, [offset, selectedChain, spotHypercoreData, spotSolanaData]);

  // Reset accumulated data when filters change (excluding offset)
  useEffect(() => {
    setAccumulatedData([]);
  }, [selectedChain, filterPeriod, filterCustom]);

  const finalData = useMemo(() => {
    const data =
      accumulatedData.length > 0
        ? accumulatedData
        : selectedChain === 'hypercore'
          ? spotHypercoreData
          : spotSolanaData;

    if (!data) return data;

    // Apply category filter on frontend
    if (effectiveCategory && effectiveCategory !== 'all') {
      return data.filter((item) =>
        item.categories?.includes(effectiveCategory),
      );
    }

    // Filter out commodities from the default crypto view (when no specific category is set)
    return data
      .filter((item) => !item.categories?.includes('commodities'))
      .sort((a, b) => b.volumeUsd - a.volumeUsd);
  }, [
    accumulatedData,
    selectedChain,
    spotHypercoreData,
    spotSolanaData,
    effectiveCategory,
  ]);

  const currentPageData =
    selectedChain === 'hypercore' ? spotHypercoreData : spotSolanaData;
  const currentLoading =
    selectedChain === 'hypercore' ? spotHypercoreLoading : spotSolanaLoading;

  // Determine if there are more items to load
  // For Solana chain: if the current page has full limit (200 items), there might be more
  const hasMore = !!(
    selectedChain === 'solana' &&
    currentPageData &&
    currentPageData.length === 200 && // API limit is 200 per page
    !currentLoading
  );

  const currentError =
    selectedChain === 'hypercore' ? spotHypercoreError : spotSolanaError;

  return {
    spotData: finalData,
    spotLoading: currentLoading,
    spotError: currentError,
    setSortKey,
    sortKey,
    hasMore,
    isLoadingMore: offset > 0 && currentLoading,
    hasLoadMoreError: offset > 0 && !!currentError && !currentLoading,
  };
};
