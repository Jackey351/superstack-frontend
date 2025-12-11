import { HyperliquidUserData } from '@/hooks/use-hyperliquid-user-data';
import { getDisplaySymbolAndName } from '@/lib/utils';
import { hyperliquidService } from '@/services/hyperliquid';
import {
  AllMidsWsEvent,
  MetaAndAssetCtxsResponse,
  SpotMetaAndAssetCtxsResponse,
  SpotMetaResponse,
  WebData2WsEvent,
  WebSocketSubscription,
} from '@nktkas/hyperliquid';
import { atom, useSetAtom } from 'jotai';
import { atomFamily } from 'jotai/utils';
import { useEffect } from 'react';

export type AssetData = {
  assetCtx: MetaAndAssetCtxsResponse[1][number];
  universe: MetaAndAssetCtxsResponse[0]['universe'][number];
};
export const webData2Atom = atom<HyperliquidUserData | null>(null);
export const spotMetaAndAssetCtxsAtom = atom<
  (SpotMetaResponse & { assetCtxs: SpotMetaAndAssetCtxsResponse[1] }) | null
>(null);

export const assetDataAtom = atom<Record<string, AssetData | undefined> | null>(
  null,
);

export const assetDataFamily = atomFamily((symbol: string) =>
  atom<AssetData | undefined>((get) => get(assetDataAtom)?.[symbol]),
);

export const spotAssetAtom = atom<Record<
  string,
  WebData2WsEvent['spotAssetCtxs'][number] | undefined
> | null>(null);

export const allMidsAtom = atom<AllMidsWsEvent['mids'] | null>(null);

export const useSubscribeAllMids = ({
  enabled = true,
}: {
  enabled?: boolean;
} = {}) => {
  const setAllMids = useSetAtom(allMidsAtom);
  useEffect(() => {
    if (!enabled) return;
    let canceled = false;

    let sub: WebSocketSubscription;

    hyperliquidService
      .subscribeToAllMids((data) => {
        setAllMids(data.mids);
      })
      .then((result) => {
        if (canceled) {
          result.unsubscribe();
        } else {
          sub = result;
        }
      });

    return () => {
      canceled = true;
      sub?.unsubscribe();
    };
  }, [setAllMids, enabled]);
};

const findTokenByTokenIndex = (
  tokens: SpotMetaResponse['tokens'][number][],
  index: number,
) => {
  let token: SpotMetaResponse['tokens'][number] | undefined = tokens[index];
  if (token.index !== index) {
    token = tokens.find((token) => token.index === index);
  }
  return token;
};

export const spotMetaCtxsByCoinNameAtom = atom<Partial<
  Record<
    string,
    SpotMetaResponse['tokens'][number] & {
      universe?: [SpotMetaResponse['universe'][number]];
    }
  >
> | null>((get) => {
  const spotMetaAndAssetCtxs = get(spotMetaAndAssetCtxsAtom);
  if (!spotMetaAndAssetCtxs) return null;
  const universe = spotMetaAndAssetCtxs.universe;
  const tokens = spotMetaAndAssetCtxs.tokens;

  const universeByPair0Index: Record<
    number,
    SpotMetaResponse['universe'][number]
  > = {};
  for (const item of universe) {
    // current only support pair with quote token is USDC
    if (item.tokens[1] !== 0) continue;
    const pair0Index = item.tokens[0];
    const token = findTokenByTokenIndex(tokens, pair0Index);
    if (!token) continue;
    universeByPair0Index[pair0Index] = item;
  }

  const result: Partial<
    Record<
      string,
      SpotMetaResponse['tokens'][number] & {
        universe?: [SpotMetaResponse['universe'][number]];
      }
    >
  > = {};

  for (const item of tokens) {
    const tokenIndex = item.index;
    const universe = universeByPair0Index[tokenIndex];
    result[item.name] = {
      ...item,
      universe: universe ? [universe] : undefined,
    };
  }

  return result;
});

export const spotUniverseByPairNameAtom = atom((get) => {
  const spotMetaAndAssetCtxs = get(spotMetaAndAssetCtxsAtom);
  if (!spotMetaAndAssetCtxs) return null;
  const universe = spotMetaAndAssetCtxs.universe;
  const tokens = spotMetaAndAssetCtxs.tokens;

  const result: Partial<
    Record<
      string,
      SpotMetaResponse['universe'][number] & {
        pairName: string;
        pair0: SpotMetaResponse['tokens'][number];
        pair1: SpotMetaResponse['tokens'][number];
        pair0DisplaySymbol: string;
        pair1DisplaySymbol: string;
      }
    >
  > = {};

  for (const item of universe) {
    const pair0Token = findTokenByTokenIndex(tokens, item.tokens[0]);
    const pair1Token = findTokenByTokenIndex(tokens, item.tokens[1]);
    if (!pair0Token || !pair1Token) continue;
    const pairName = `${pair0Token.name}_${pair1Token.name}`;
    const [pair0DisplaySymbol] = getDisplaySymbolAndName(
      pair0Token.name,
      pair0Token.fullName ?? '',
    );
    const [pair1DisplaySymbol] = getDisplaySymbolAndName(
      pair1Token.name,
      pair1Token.fullName ?? '',
    );
    result[pairName] = {
      ...item,
      pair0DisplaySymbol,
      pair1DisplaySymbol,
      pair0: pair0Token,
      pair1: pair1Token,
      pairName,
    };
  }

  return result;
});

export const hypeAssetCtxAtom = atom((get) => {
  const spotAsset = get(spotAssetAtom);
  const spotMetaCtxs = get(spotMetaCtxsByCoinNameAtom);
  const hypeAsset = spotMetaCtxs?.['HYPE'];
  const universeName = hypeAsset?.universe?.[0].name;
  if (!universeName) return;
  return spotAsset?.[universeName];
});

export const collateralTokenCtxsAtom = atom((get) => {
  const spotMetaCtxs = get(spotMetaCtxsByCoinNameAtom);
  return {
    btc: {
      ...spotMetaCtxs?.['UBTC'],
    },
  };
});
