import { hyperliquidService } from '@/services/hyperliquid';
import {
  Subscription,
  WsWebData2Event,
  WsWebData3Event,
} from '@nktkas/hyperliquid';
import { atom, useAtom } from 'jotai';
import { useEffect, useMemo, useRef } from 'react';
import { Hex } from 'viem';

export interface HyperliquidUserData {
  userState: WsWebData3Event['userState'];
  spotState: {
    balances: NonNullable<WsWebData2Event['spotState']>['balances'];
    evmEscrows: NonNullable<
      NonNullable<WsWebData2Event['spotState']>['evmEscrows']
    >;
  };
  clearinghouseState: WsWebData3Event['perpDexStates'][number]['clearinghouseState'];
  leadingVaults: NonNullable<
    WsWebData3Event['perpDexStates'][number]['leadingVaults']
  >;
  openOrders: NonNullable<
    WsWebData3Event['perpDexStates'][number]['openOrders']
  >;
  twapStates: NonNullable<WsWebData2Event['twapStates']>;
  spotBalances: NonNullable<WsWebData2Event['spotState']>['balances'];
  perpsPositions: NonNullable<
    WsWebData3Event['perpDexStates'][number]['clearinghouseState']['assetPositions']
  >;
}

const multiAddressWebDataAtom = atom<Record<string, HyperliquidUserData>>({});

const defaultHyperliquidUserData: HyperliquidUserData = {
  userState: {
    agentAddress: null,
    agentValidUntil: null,
    cumLedger: '0',
    serverTime: 0,
    isVault: false,
    user: '0x0000000000000000000000000000000000000000',
    optOutOfSpotDusting: true,
    dexAbstractionEnabled: false,
  },
  clearinghouseState: {
    assetPositions: [],
    marginSummary: {
      accountValue: '0',
      totalNtlPos: '0',
      totalRawUsd: '0',
      totalMarginUsed: '0',
    },
    crossMarginSummary: {
      accountValue: '0',
      totalNtlPos: '0',
      totalRawUsd: '0',
      totalMarginUsed: '0',
    },
    crossMaintenanceMarginUsed: '0',
    withdrawable: '0',
    time: 0,
  },
  leadingVaults: [],
  openOrders: [],
  twapStates: [],
  spotState: {
    balances: [],
    evmEscrows: [],
  },
  spotBalances: [],
  perpsPositions: [],
};

export function useHyperliquidUserData(
  ethereumAddress: string | null | undefined,
) {
  const [hyperliquidUserData, setHyperliquidUserData] = useAtom(
    multiAddressWebDataAtom,
  );
  const hyperliquidUserDataRef = useRef(hyperliquidUserData);

  useEffect(() => {
    hyperliquidUserDataRef.current = hyperliquidUserData;
  }, [hyperliquidUserData]);
  useEffect(() => {
    if (!ethereumAddress || hyperliquidUserDataRef.current[ethereumAddress]) {
      return;
    }
    let sub: Subscription | null = null;
    let cancelled = false;

    if (!hyperliquidUserDataRef.current[ethereumAddress]) {
      setHyperliquidUserData((prev) => {
        return {
          ...prev,
          [ethereumAddress.toLowerCase()]: defaultHyperliquidUserData,
        };
      });
    }

    hyperliquidService
      .subscribeToWebData3(ethereumAddress as Hex, (data) => {
        setHyperliquidUserData((prev) => {
          // const [mainPerpDexState] = data.perpDexStates;
          const assetPositions: WsWebData3Event['perpDexStates'][number]['clearinghouseState']['assetPositions'] =
            [];
          const openOrders: WsWebData3Event['perpDexStates'][number]['openOrders'] =
            [];
          const twapStates: WsWebData2Event['twapStates'] = [];
          for (const perpDexState of data.perpDexStates) {
            assetPositions.push(
              ...(perpDexState.clearinghouseState?.assetPositions ?? []),
            );
            openOrders.push(...(perpDexState?.openOrders ?? []));
            twapStates.push(
              ...((perpDexState as unknown as WsWebData2Event)?.twapStates ??
                []),
            );
          }
          return {
            ...prev,
            [ethereumAddress.toLowerCase()]: {
              ...prev[ethereumAddress.toLowerCase()],
              userState: data.userState,
              // clearinghouseState: {
              //   ...mainPerpDexState.clearinghouseState,
              //   assetPositions,
              // },
              // leadingVaults: mainPerpDexState.leadingVaults ?? [],
              // openOrders,
              // twapStates,
              // perpsPositions: assetPositions,
            },
          };
        });
      })
      .then((result) => {
        if (cancelled) {
          result.unsubscribe();
        } else {
          sub = result;
        }
      });

    return () => {
      cancelled = true;
      sub?.unsubscribe();
    };
  }, [ethereumAddress, setHyperliquidUserData]);
  useEffect(() => {
    if (!ethereumAddress || hyperliquidUserDataRef.current[ethereumAddress]) {
      return;
    }
    let sub: Subscription | null = null;
    let cancelled = false;

    if (!hyperliquidUserDataRef.current[ethereumAddress]) {
      setHyperliquidUserData((prev) => {
        return {
          ...prev,
          [ethereumAddress.toLowerCase()]: defaultHyperliquidUserData,
        };
      });
    }

    hyperliquidService
      .subscribeToWebData2(ethereumAddress as Hex, (data) => {
        setHyperliquidUserData((prev) => {
          return {
            ...prev,
            [ethereumAddress.toLowerCase()]: {
              ...prev[ethereumAddress.toLowerCase()],
              spotState: {
                balances: data.spotState?.balances ?? [],
                evmEscrows: data.spotState?.evmEscrows ?? [],
              },
              spotBalances: data.spotState?.balances ?? [],
              clearinghouseState: data.clearinghouseState,
              leadingVaults: data.leadingVaults,
              openOrders: data.openOrders,
              twapStates: data.twapStates,
              perpsPositions: data.clearinghouseState?.assetPositions ?? [],
            },
          };
        });
      })
      .then((result) => {
        if (cancelled) {
          result.unsubscribe();
        } else {
          sub = result;
        }
      });

    return () => {
      cancelled = true;
      sub?.unsubscribe();
    };
  }, [ethereumAddress, setHyperliquidUserData]);

  return useMemo(() => {
    return {
      hyperliquidUserData:
        hyperliquidUserData[ethereumAddress?.toLowerCase() ?? ''],
    };
  }, [ethereumAddress, hyperliquidUserData]);
}
