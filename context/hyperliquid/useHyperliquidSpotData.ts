import { hyperliquidService } from '@/services/hyperliquid';
import {
  SpotMetaAndAssetCtxsResponse,
  SpotMetaResponse,
  WebSocketSubscription,
  WebData2WsEvent,
} from '@nktkas/hyperliquid';
import { useQuery } from '@tanstack/react-query';
import { useEffect, useMemo, useState } from 'react';
import { spotAssetAtom, spotMetaAndAssetCtxsAtom } from './useWebDataCtxs';
import { useSetAtom } from 'jotai';
import { throttle } from 'lodash-es';

export type HyperCoreMarketData = SpotMetaResponse & {
  assetCtxs: SpotMetaAndAssetCtxsResponse[1];
};
export const useHyperliquidSpotData = () => {
  const setSpotAssetData = useSetAtom(spotAssetAtom);
  const setSpotMetaAndAssetCtxs = useSetAtom(spotMetaAndAssetCtxsAtom);
  const [spotData, setSpotData] = useState<HyperCoreMarketData>({
    universe: [],
    tokens: [],
    assetCtxs: [],
  });

  const {
    data: initialSpotData = { universe: [], tokens: [], assetCtxs: [] },
    status,
  } = useQuery({
    queryKey: ['hypercore-markets-data'],
    queryFn: () => hyperliquidService.getSpotMarketMeta(),
  });
  useEffect(() => {
    if (status === 'success') {
      setSpotData(initialSpotData);
    }
  }, [initialSpotData, status]);
  useEffect(() => {
    let cancelled = false;
    let unsub: WebSocketSubscription | null = null;
    hyperliquidService.subscriptionClient
      .webData2(
        { user: '0x0000000000000000000000000000000000000000' },
        throttle((data: WebData2WsEvent) => {
          setSpotData((prev) => ({
            ...prev,
            assetCtxs: data.spotAssetCtxs,
          }));
        }, 1000),
      )
      .then((sub) => {
        if (cancelled) {
          sub.unsubscribe();
        } else {
          unsub = sub;
        }
      });
    return () => {
      cancelled = true;
      unsub?.unsubscribe();
    };
  }, []);
  useEffect(() => {
    setSpotAssetData(
      spotData.assetCtxs.reduce<
        Record<string, WebData2WsEvent['spotAssetCtxs'][number]>
      >((acc, curr) => {
        acc[curr.coin] = curr;
        return acc;
      }, {}),
    );
    setSpotMetaAndAssetCtxs(spotData);
  }, [spotData, setSpotAssetData, setSpotMetaAndAssetCtxs]);

  return useMemo(() => {
    return {
      spotData,
    };
  }, [spotData]);
};
