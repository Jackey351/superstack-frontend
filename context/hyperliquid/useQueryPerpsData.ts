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
import { useSetAtom } from 'jotai';
import { throttle } from 'lodash-es';

export type PerpData = MetaAndAssetCtxsResponse['0']['universe'][number] &
  MetaAndAssetCtxsResponse['1'][number] & {
    displaySymbol: string;
    coinIndex: number;
    metaIndex: number;
    lastPx: string;
    change24h: number;
    openInterestUsd: number;
    marginTables: MetaAndAssetCtxsResponse['0']['marginTables'];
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
  return useQuery({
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
};
