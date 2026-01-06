import { PerpCategories, PerpDetail, PerpsTimeframe } from '@/api/perps';
import {
  filterCustomAtom,
  searchFilterCustomAtom,
} from '@/components/CustomFilters/atoms';
import { filterSchema } from '@/components/CustomFilters/formSchema';
import {
  PerpDetailWithDeployers,
  useQueryPerpTableData,
} from '@/context/hyperliquid/useQueryPerpsData';
import {
  uniqueAssetDataAtom,
  useSubscribeAllMids,
} from '@/context/hyperliquid/useWebDataCtxs';
import { applyRangeFilter } from '@/lib/utils';
import { atom, useAtomValue } from 'jotai';
import { useMemo } from 'react';
import z from 'zod';
import { Asset, AssetType } from '@/types/asset';

export type PerpsFilter = z.infer<typeof filterSchema>['perps'];

export const perpsFilterAtom = atom(
  (get) => get(filterCustomAtom).perps,
  (get, set, update: PerpsFilter) => {
    const current = get(filterCustomAtom);
    set(filterCustomAtom, { ...current, perps: update });
  },
);

export const perpsSearchFilterAtom = atom(
  (get) => get(searchFilterCustomAtom).perps,
  (get, set, update: PerpsFilter) => {
    const current = get(searchFilterCustomAtom);
    set(searchFilterCustomAtom, { ...current, perps: update });
  },
);

export const stocksFilterAtom = atom(
  (get) => get(filterCustomAtom).stocks,
  (get, set, update: PerpsFilter) => {
    const current = get(filterCustomAtom);
    set(filterCustomAtom, { ...current, stocks: update });
  },
);

export const stocksSearchFilterAtom = atom(
  (get) => get(searchFilterCustomAtom).stocks,
  (get, set, update: PerpsFilter) => {
    const current = get(searchFilterCustomAtom);
    set(searchFilterCustomAtom, { ...current, stocks: update });
  },
);

export const commoditiesFilterAtom = atom(
  (get) => get(filterCustomAtom).commodities,
  (get, set, update: PerpsFilter) => {
    const current = get(filterCustomAtom);
    set(filterCustomAtom, { ...current, commodities: update });
  },
);

export const commoditiesSearchFilterAtom = atom(
  (get) => get(filterCustomAtom).commodities,
  (get, set, update: PerpsFilter) => {
    const current = get(filterCustomAtom);
    set(filterCustomAtom, { ...current, commodities: update });
  },
);

export const forexFilterAtom = atom(
  (get) => get(filterCustomAtom).forex,
  (get, set, update: PerpsFilter) => {
    const current = get(filterCustomAtom);
    set(filterCustomAtom, { ...current, forex: update });
  },
);

export const forexSearchFilterAtom = atom(
  (get) => get(filterCustomAtom).forex,
  (get, set, update: PerpsFilter) => {
    const current = get(filterCustomAtom);
    set(filterCustomAtom, { ...current, forex: update });
  },
);

export type PerpsTableData = PerpDetail;

export type PerpsTableDataWithExtra = PerpsTableData & {
  OICoverage: number;
  perpId: string;
  openInterestUsd: number;
  maxLeverage: number;
  totalNtl: number;
  majoritySide: 'long' | 'short';
  lsRatio?: number;
  prevLsRatio?: number;
  majoritySideNotional?: number;
  majoritySidePnl?: number;
  majoritySideEntry?: number;
  majorityLiqDist?: number;
  prevMajoritySideNotional?: number;
  prevMajoritySidePnl?: number;
  prevMajoritySideEntry?: number;
  prevMajoritySideLiqDist?: number;
  markPx: number;
  midPx: number;
  prevDayPx?: number;
  funding: number;
  funding8h?: number;
  dayNtlVlm: number;
  priceChange?: number;
  change24h?: number;
  displaySymbol: string;
  deployers: string[];
};

export const usePerpsTableData = ({
  category,
  limit,
  isSearch,
  refetchOnMount,
  timeframe,
  refetchInterval = 3 * 1000 * 60,
  initialData,
  enabled = true,
  filterPerps,
  exchange,
  asset,
}: {
  category?: string;
  limit?: number;
  isSearch?: boolean;
  refetchOnMount?: boolean;
  timeframe?: PerpsTimeframe;
  refetchInterval?: number;
  initialData?: Record<string, PerpDetail>;
  enabled?: boolean;
  filterPerps?: z.infer<typeof filterSchema>['perps'];
  exchange?: 'lighter' | 'hyperliquid';
  asset?: Asset;
} = {}) => {
  // Subscribe to all mids
  useSubscribeAllMids();

  const { data: perpList, isLoading: perpDetailLoading } =
    useQueryPerpTableData({
      refetchOnMount,
      timeframe,
      refetchInterval,
      initialData,
      enabled,
      exchange,
    });

  const assetData = useAtomValue(uniqueAssetDataAtom);

  const fullData = useMemo<PerpsTableDataWithExtra[]>(() => {
    if (!perpList) return [];

    // Filter based on asset type
    let filteredPerps = Object.values(perpList) as PerpDetailWithDeployers[];
    if (asset === AssetType.Stocks) {
      // Stocks page: show ONLY stocks category
      filteredPerps = filteredPerps.filter(
        (item) => item.categorys[PerpCategories.STOCKS] ?? false,
      );
    } else if (asset === AssetType.Commodities) {
      // Commodities page: show ONLY commodities category
      filteredPerps = filteredPerps.filter(
        (item) => item.categorys[PerpCategories.COMMODITIES] ?? false,
      );
    } else if (asset === AssetType.Forex) {
      // Forex page: show ONLY forex category
      filteredPerps = filteredPerps.filter(
        (item) => item.categorys[PerpCategories.FOREX] ?? false,
      );
    } else if (asset === AssetType.Crypto) {
      // Crypto/Perps page: filter OUT stocks, commodities, and forex categories
      filteredPerps = filteredPerps.filter(
        (item) =>
          !(item.categorys[PerpCategories.STOCKS] ?? false) &&
          !(item.categorys[PerpCategories.COMMODITIES] ?? false) &&
          !(item.categorys[PerpCategories.FOREX] ?? false),
      );
    }

    const tableData = filteredPerps.map((item) => {
      const symbol = item.info.symbol;
      const perpId = item.info.perp_id;
      const displaySymbol = symbol.includes(':')
        ? symbol.split(':')[1]
        : symbol;
      const openInterestUsd =
        Number(item.state.open_interest) *
        (Number(item.state.oracle_px) || Number(item.state.mark_px));
      const detail = item;
      const totalNtl = Number(detail?.extra_state.total_ntl);
      const OICoverage = totalNtl / openInterestUsd;
      const lsRatio =
        detail?.extra_state.long_ntl && totalNtl
          ? Number(detail?.extra_state.long_ntl) / Number(totalNtl)
          : undefined;
      const prevLsRatio =
        detail?.state_series?.long_ntl && detail?.state_series?.short_ntl
          ? Number(detail?.state_series?.long_ntl) /
            (Number(detail?.state_series?.long_ntl) +
              Number(detail?.state_series?.short_ntl))
          : undefined;

      const majoritySide = detail?.extra_state.majority_side;
      const majoritySideNotional =
        majoritySide === 'long'
          ? Number(detail?.extra_state.long_ntl)
          : majoritySide === 'short'
            ? Number(detail?.extra_state.short_ntl)
            : undefined;
      const prevMajoritySideNotional =
        majoritySide === 'long'
          ? Number(detail?.state_series?.long_ntl)
          : majoritySide === 'short'
            ? Number(detail?.state_series?.short_ntl)
            : undefined;

      const majoritySidePnl =
        majoritySide === 'long'
          ? Number(detail?.extra_state.long_pnl)
          : majoritySide === 'short'
            ? Number(detail?.extra_state.short_pnl)
            : undefined;

      const prevMajoritySidePnl =
        majoritySide === 'long'
          ? Number(detail?.state_series?.long_pnl)
          : majoritySide === 'short'
            ? Number(detail?.state_series?.short_pnl)
            : undefined;

      const majoritySideEntry =
        majoritySide === 'long'
          ? Number(detail?.extra_state.long_entry)
          : majoritySide === 'short'
            ? Number(detail?.extra_state.short_entry)
            : undefined;

      const prevMajoritySideEntry =
        majoritySide === 'long'
          ? Number(detail?.state_series?.long_entry)
          : majoritySide === 'short'
            ? Number(detail?.state_series?.short_entry)
            : undefined;

      const majorityLiqDist =
        majoritySide === 'long'
          ? Number(detail?.extra_state.long_liq_dist)
          : majoritySide === 'short'
            ? Number(detail?.extra_state.short_liq_dist)
            : undefined;

      const prevMajoritySideLiqDist =
        majoritySide === 'long'
          ? Number(detail?.state_series?.long_liq_dist)
          : majoritySide === 'short'
            ? Number(detail?.state_series?.short_liq_dist)
            : undefined;

      return {
        ...item,
        perpId,
        displaySymbol,
        openInterestUsd,
        detail,
        OICoverage,
        totalNtl,
        majoritySide,
        majoritySideNotional,
        majoritySidePnl,
        majoritySideEntry,
        majorityLiqDist,
        prevMajoritySideNotional,
        prevMajoritySidePnl,
        prevMajoritySideEntry,
        prevMajoritySideLiqDist,
        lsRatio,
        prevLsRatio,
        dayNtlVlm: Number(item.state.day_ntl_vlm),
        maxLeverage: item.state.max_leverage,
        markPx: Number(item.state.mark_px),
        midPx: Number(item.state.mid_px),
        funding: Number(item.state.funding),
        funding8h: Number(item.state.funding) * 8,
        priceChange: item.state_series?.mark_px
          ? Number(item.state.mark_px) -
            Number(item.state_series.mark_px) /
              Number(item.state_series.mark_px)
          : undefined,
        change24h:
          item.state?.mark_px && item.state?.prev_day_px
            ? Number(item.state.mark_px) -
              Number(item.state.prev_day_px) / Number(item.state.prev_day_px)
            : undefined,
        deployers: item.deployers,
      };
    });

    if (isSearch) {
      return tableData.slice(0, limit);
    }

    return tableData;
  }, [perpList, isSearch, limit, asset]);

  const combinedData = useMemo(() => {
    let data: PerpsTableDataWithExtra[];
    if (exchange === 'lighter') {
      data = fullData;
    } else {
      data = fullData.map((item) => {
        const perpData = assetData?.[item.info.symbol];
        return perpData &&
          Object.entries(perpData.assetCtx).some(
            ([key, value]) =>
              key !== 'impactPxs' &&
              value !== '0' &&
              value !== null &&
              value !== undefined,
          )
          ? {
              ...item,
              markPx: Number(perpData.assetCtx.markPx),
              midPx: Number(perpData.assetCtx.midPx),
              openInterestUsd:
                Number(perpData.assetCtx.markPx) *
                Number(perpData.assetCtx.openInterest),
              funding: Number(perpData.assetCtx.funding),
              funding8h: Number(perpData.assetCtx.funding) * 8,
              dayNtlVlm: Number(perpData.assetCtx.dayNtlVlm),
              prevDayPx: Number(perpData.assetCtx.prevDayPx),
              change24h:
                perpData.assetCtx.midPx && perpData.assetCtx.prevDayPx
                  ? (Number(perpData.assetCtx.midPx) -
                      Number(perpData.assetCtx.prevDayPx)) /
                    Number(perpData.assetCtx.prevDayPx)
                  : undefined,
              priceChange: item.state_series?.mark_px
                ? (Number(perpData.assetCtx.markPx) -
                    Number(item.state_series.mark_px)) /
                  Number(item.state_series.mark_px)
                : undefined,
            }
          : item;
      });
    }
    return data.filter((item) => {
      // Apply category filter on frontend
      if (category && category !== PerpCategories.ALL) {
        if (!(item?.categorys[category as PerpCategories] ?? false)) {
          return false;
        }
      }

      const deployer = filterPerps?.deployer;
      if (deployer && deployer !== 'all') {
        if (!item.deployers.includes(deployer)) {
          return false;
        }
      }

      const filters: Record<string, boolean> = {};

      if (filterPerps) {
        Object.keys(filterPerps).forEach((field) => {
          if (
            field === 'chains' ||
            field === 'deployer' ||
            field === 'category'
          )
            return;
          const filterRange = filterPerps[
            field as keyof typeof filterPerps
          ] as { min?: string; max?: string };
          let value: number | undefined;
          if (field === 'volumePercent' && item.timeframe_values?.volume) {
            value = Number(item.timeframe_values.volume);
          } else if (
            field === 'changePercent' &&
            item.priceChange !== undefined
          ) {
            value = item.priceChange * 100;
          } else if (field === 'funding') {
            // 8h funding
            value = item.funding * 100 * 8;
          } else {
            value = Number(item[field as keyof PerpsTableDataWithExtra]);
          }
          filters[field] = applyRangeFilter(value ?? NaN, filterRange);
        });
      }

      return Object.values(filters).every((value) => value);
    });
  }, [category, filterPerps, fullData, assetData, exchange]);

  return {
    perpsData: combinedData.sort(
      (a, b) => Number(b.dayNtlVlm) - Number(a.dayNtlVlm),
      // Number(b.timeframe_values.volume) - Number(a.timeframe_values.volume),
    ),
    perpsLoading: perpDetailLoading,
  };
};
