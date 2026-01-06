import { fetchPerps, PerpDetail, PerpsTimeframe } from '@/api/perps';
import { HYPERLIQUID_EXTRA_DEX_MAP } from '@/constants';
import { hyperliquidService } from '@/services/hyperliquid';
import {
  MetaAndAssetCtxsResponse,
  WebSocketSubscription,
  AssetCtxsWsEvent,
} from '@nktkas/hyperliquid';
import { useQuery } from '@tanstack/react-query';
import { useEffect, useMemo, useState } from 'react';
import { AssetData, assetDataAtom } from './useWebDataCtxs';
import { atom, useSetAtom } from 'jotai';
import { throttle } from 'lodash-es';

export const perpsDetailAtom = atom<Record<string, PerpDetail> | null>(null);

export const perpsImgsAtom = atom((get) => {
  const perpsDetail = get(perpsDetailAtom);
  if (!perpsDetail) return null;
  return Object.values(perpsDetail).reduce<Record<string, string>>(
    (acc, curr) => {
      if (curr?.info?.image_url) {
        acc[curr.info.symbol] = curr.info.image_url;
        acc[curr.info.perp_id] = curr.info.image_url;
      }
      return acc;
    },
    {},
  );
});

export type PerpData = MetaAndAssetCtxsResponse['0']['universe'][number] &
  MetaAndAssetCtxsResponse['1'][number] & {
    displaySymbol: string;
    coinIndex: number;
    metaIndex: number;
    lastPx: string;
    change24h: number;
    openInterestUsd: number;
    marginTables: MetaAndAssetCtxsResponse['0']['marginTables'];
    collateralTokenIndex: number;
  };

const getFullData = (
  meta: MetaAndAssetCtxsResponse['0'],
  assetCtxs: MetaAndAssetCtxsResponse['1'],
  dex: string,
) => {
  return meta.universe.map((universe, index) => {
    let coinIndex = index;
    let displaySymbol = universe.name;
    if (dex !== 'hyperliquid') {
      const dexInfo = Object.values(HYPERLIQUID_EXTRA_DEX_MAP).find(
        (dexData) => dexData.name === dex,
      );
      coinIndex = 100000 + (dexInfo?.index ?? 0) * 10000 + index;
      displaySymbol = universe.name.replace(`${dex}:`, '');
    }
    const item: PerpData = {
      ...universe,
      ...(assetCtxs[index] ?? {
        funding: '0',
        openInterest: '0',
        prevDayPx: '0',
        dayNtlVlm: '0',
        premium: '0',
        oraclePx: '0',
        markPx: '0',
        midPx: '0',
        impactPxs: ['0', '0'],
        dayBaseVlm: '0',
      }),
      displaySymbol,
      coinIndex,
      metaIndex: index,
      marginTables: meta.marginTables,
      lastPx:
        assetCtxs[index]?.midPx ??
        assetCtxs[index]?.markPx ??
        assetCtxs[index]?.oraclePx ??
        '0',
      change24h: assetCtxs[index]
        ? (Number(assetCtxs[index].markPx) -
            Number(assetCtxs[index].prevDayPx)) /
          Number(assetCtxs[index].prevDayPx)
        : 0,
      openInterestUsd: assetCtxs[index]
        ? Number(assetCtxs[index].openInterest) *
          Number(assetCtxs[index].oraclePx)
        : 0,
      collateralTokenIndex: meta.collateralToken,
    };
    return {
      item,
      universe,
      assetCtx: assetCtxs[index] ?? {
        funding: '0',
        openInterest: '0',
        prevDayPx: '0',
        dayNtlVlm: '0',
        premium: '0',
        oraclePx: '0',
        markPx: '0',
        midPx: '0',
        impactPxs: ['0', '0'],
        dayBaseVlm: '0',
      },
    };
  });
};

export const useQueryPerpsData = () => {
  const setAssetData = useSetAtom(assetDataAtom);
  const [perpsData, setPerpsData] = useState<PerpData[]>([]);
  const [perpsMetaDataByDex, setPerpsMetaDataByDex] = useState(
    new Map<
      string,
      {
        meta: MetaAndAssetCtxsResponse['0'];
        assetCtxs: MetaAndAssetCtxsResponse['1'];
      }
    >(),
  );

  const { data: initialPerpsMetaDataByDex, status } = useQuery({
    queryKey: ['perps-markets-data'],
    queryFn: async () => {
      const res = await Promise.all([
        hyperliquidService.infoClient.allPerpMetas(),
        hyperliquidService.infoClient.perpDexs(),
      ]);
      const [[meta, ...hip3Meta], dexMap] = res;
      const result = new Map<
        string,
        {
          meta: MetaAndAssetCtxsResponse['0'];
          assetCtxs: MetaAndAssetCtxsResponse['1'];
        }
      >([
        [
          'hyperliquid',
          {
            meta,
            assetCtxs: [],
          },
        ],
      ]);
      hip3Meta.forEach((meta, index) => {
        const dex = dexMap[index + 1];
        if (dex) {
          result.set(dex.name, {
            meta,
            assetCtxs: [],
          });
        }
      });
      return result;
    },
  });

  useEffect(() => {
    if (status === 'success') {
      setPerpsMetaDataByDex(initialPerpsMetaDataByDex ?? new Map());
    }
  }, [initialPerpsMetaDataByDex, status]);
  useEffect(() => {
    let cancelled = false;
    const unsub: WebSocketSubscription[] = [];
    Object.values(HYPERLIQUID_EXTRA_DEX_MAP)
      .map((dex) => dex.name)
      .forEach((dex) => {
        hyperliquidService.subscriptionClient
          .assetCtxs(
            { dex },
            throttle((data: AssetCtxsWsEvent) => {
              if (data.dex !== dex) {
                return;
              }
              setPerpsMetaDataByDex((prev) => {
                const newMap = new Map(prev);
                const key = dex === '' ? 'hyperliquid' : dex;
                newMap.set(key, {
                  meta: prev.get(key)?.meta ?? {
                    universe: [],
                    marginTables: [],
                    collateralToken: 0,
                  },
                  assetCtxs: data.ctxs,
                });
                return newMap;
              });
            }, 1000),
          )
          .then((sub) => {
            if (cancelled) {
              sub.unsubscribe();
            } else {
              unsub.push(sub);
            }
          });
      });
    return () => {
      cancelled = true;
      unsub.forEach((sub) => sub.unsubscribe());
    };
  }, []);
  useEffect(() => {
    const data = Array.from(perpsMetaDataByDex.entries())
      .map(([dex, { meta, assetCtxs }]) => getFullData(meta, assetCtxs, dex))
      .flat()
      .filter((i) => !i.item.isDelisted)
      .sort((a, b) => Number(b.item.dayNtlVlm) - Number(a.item.dayNtlVlm));
    setPerpsData(data.map((i) => i.item));
    setAssetData(
      data.reduce<Record<string, AssetData>>((acc, { universe, assetCtx }) => {
        acc[universe.name] = {
          assetCtx,
          universe,
        };
        return acc;
      }, {}),
    );
  }, [perpsMetaDataByDex, setAssetData]);

  return useMemo(() => {
    return {
      perpsData,
    };
  }, [perpsData]);
};

export const useQueryPerpDetail = <TData = Record<string, PerpDetail>>({
  refetchOnMount,
  select,
  enabled,
  timeframe,
  refetchInterval,
  initialData,
  exchange,
}: {
  refetchOnMount?: boolean;
  select?: (data: Record<string, PerpDetail>) => TData;
  enabled?: boolean;
  timeframe?: PerpsTimeframe;
  refetchInterval?: number;
  initialData?: Record<string, PerpDetail>;
  exchange?: 'lighter' | 'hyperliquid';
} = {}) => {
  const setPerpsDetail = useSetAtom(perpsDetailAtom);
  const queryResult = useQuery({
    queryKey: [
      'perps-detail',
      {
        timeframe,
        exchange,
      },
    ],
    queryFn: async ({ queryKey: [, { timeframe, exchange }] }) => {
      const result = await fetchPerps({
        timeframe,
        exchange,
      });
      return result.perps.reduce(
        (acc, perp) => {
          acc[perp.info.perp_id] = perp;
          return acc;
        },
        {} as Record<string, (typeof result.perps)[0]>,
      );
    },
    enabled,
    refetchOnMount,
    refetchInterval,
    select,
    initialData,
  });

  useEffect(() => {
    if (queryResult.data) {
      setPerpsDetail(queryResult.data);
    }
  }, [queryResult.data, setPerpsDetail]);

  return queryResult;
};

export type PerpDetailWithDeployers = PerpDetail & { deployers: string[] };

// Aggregation config: fields to sum, average, or max
const sumFields = {
  state: ['liquidity', 'day_ntl_vlm', 'day_base_vlm', 'open_interest'] as const,
  state_series: [
    'liquidity',
    'volume',
    'open_interest',
    'open_interest_usd',
  ] as const,
  timeframe_values: ['volume'] as const,
};

const avgFields = {
  state: ['funding'] as const,
  state_series: ['funding'] as const,
};

type Aggregates = {
  maxLeverage: number;
  sums: Record<string, number>;
  avgs: Record<string, number[]>;
};

const initAggregates = (item: PerpDetail): Aggregates => {
  const sums: Record<string, number> = {};
  const avgs: Record<string, number[]> = {};

  // Initialize sums
  for (const field of sumFields.state) {
    sums[`state.${field}`] = Number(item.state[field]) || 0;
  }
  for (const field of sumFields.state_series) {
    sums[`state_series.${field}`] = Number(item.state_series?.[field]) || 0;
  }
  for (const field of sumFields.timeframe_values) {
    sums[`timeframe_values.${field}`] =
      Number(item.timeframe_values?.[field]) || 0;
  }

  // Initialize avgs
  for (const field of avgFields.state) {
    avgs[`state.${field}`] = [Number(item.state[field]) || 0];
  }
  for (const field of avgFields.state_series) {
    if (item.state_series?.[field] !== undefined) {
      avgs[`state_series.${field}`] = [Number(item.state_series[field]) || 0];
    } else {
      avgs[`state_series.${field}`] = [];
    }
  }

  return { maxLeverage: item.state.max_leverage, sums, avgs };
};

const updateAggregates = (agg: Aggregates, item: PerpDetail) => {
  // Update max leverage
  if (item.state.max_leverage > agg.maxLeverage) {
    agg.maxLeverage = item.state.max_leverage;
  }

  // Update sums
  for (const field of sumFields.state) {
    agg.sums[`state.${field}`] += Number(item.state[field]) || 0;
  }
  for (const field of sumFields.state_series) {
    agg.sums[`state_series.${field}`] +=
      Number(item.state_series?.[field]) || 0;
  }
  for (const field of sumFields.timeframe_values) {
    agg.sums[`timeframe_values.${field}`] +=
      Number(item.timeframe_values?.[field]) || 0;
  }

  // Update avgs
  for (const field of avgFields.state) {
    agg.avgs[`state.${field}`].push(Number(item.state[field]) || 0);
  }
  for (const field of avgFields.state_series) {
    if (item.state_series?.[field] !== undefined) {
      agg.avgs[`state_series.${field}`].push(
        Number(item.state_series[field]) || 0,
      );
    }
  }
};

const selectPerpList = (
  data: Record<string, PerpDetail>,
): PerpDetailWithDeployers[] => {
  const items = Object.values(data);

  const groupedBySymbol = new Map<
    string,
    { base: PerpDetailWithDeployers; agg: Aggregates }
  >();

  for (const item of items) {
    const symbol = item.info.symbol;
    const perpId = item.info.perp_id;
    const deployer = perpId.includes(':')
      ? perpId.split(':')[0]
      : 'hyperliquid';
    const openInterest = Number(item.state.open_interest) || 0;

    const existing = groupedBySymbol.get(symbol);

    if (!existing) {
      groupedBySymbol.set(symbol, {
        base: { ...item, deployers: [deployer] },
        agg: initAggregates(item),
      });
    } else {
      if (!existing.base.deployers.includes(deployer)) {
        existing.base.deployers.push(deployer);
      }
      updateAggregates(existing.agg, item);
      // Keep the one with highest open_interest as base data
      if (openInterest > Number(existing.base.state.open_interest)) {
        existing.base = {
          ...item,
          deployers: existing.base.deployers,
        };
      }
    }
  }

  return Array.from(groupedBySymbol.values()).map(({ base, agg }) => {
    const calcAvg = (key: string) => {
      const arr = agg.avgs[key];
      return arr.length > 0 ? arr.reduce((s, v) => s + v, 0) / arr.length : 0;
    };

    return {
      ...base,
      state: {
        ...base.state,
        max_leverage: agg.maxLeverage,
        funding: String(calcAvg('state.funding')),
        liquidity: String(agg.sums['state.liquidity']),
        day_ntl_vlm: String(agg.sums['state.day_ntl_vlm']),
        day_base_vlm: String(agg.sums['state.day_base_vlm']),
        open_interest: String(agg.sums['state.open_interest']),
      },
      state_series: base.state_series
        ? {
            ...base.state_series,
            funding:
              agg.avgs['state_series.funding'].length > 0
                ? String(calcAvg('state_series.funding'))
                : base.state_series.funding,
            liquidity: String(agg.sums['state_series.liquidity']),
            volume: String(agg.sums['state_series.volume']),
            open_interest: String(agg.sums['state_series.open_interest']),
            open_interest_usd: String(
              agg.sums['state_series.open_interest_usd'],
            ),
          }
        : base.state_series,
      timeframe_values: {
        ...base.timeframe_values,
        volume: String(agg.sums['timeframe_values.volume']),
      },
    };
  });
};

export const useQueryPerpTableData = ({
  refetchOnMount,
  enabled,
  timeframe,
  refetchInterval,
  initialData,
  exchange,
}: {
  refetchOnMount?: boolean;
  enabled?: boolean;
  timeframe?: PerpsTimeframe;
  refetchInterval?: number;
  initialData?: Record<string, PerpDetail>;
  exchange?: 'lighter' | 'hyperliquid';
} = {}) => {
  return useQueryPerpDetail({
    refetchOnMount,
    enabled,
    timeframe,
    refetchInterval,
    initialData,
    exchange,
    select: selectPerpList,
  });
};
