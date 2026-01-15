import { hyperliquidService } from '@/services/hyperliquid';
import {
  AllDexsClearinghouseStateWsEvent,
  OpenOrdersWsEvent,
  WebSocketSubscription,
  WebData3WsEvent,
  WebData2WsEvent,
  SpotStateWsEvent,
} from '@nktkas/hyperliquid';
import { atom, useAtom } from 'jotai';
import { useEffect, useMemo, useRef } from 'react';
import { Hex } from 'viem';

export interface HyperliquidUserData {
  userState: WebData3WsEvent['userState'];
  webdata2: {
    clearinghouseState: {
      assetPositions: WebData2WsEvent['clearinghouseState']['assetPositions'];
    };
    openOrders: WebData2WsEvent['openOrders'];
  };
  spotState: {
    balances: NonNullable<SpotStateWsEvent['spotState']>['balances'];
    evmEscrows: NonNullable<
      NonNullable<SpotStateWsEvent['spotState']>['evmEscrows']
    >;
  };
  clearinghouseState: AllDexsClearinghouseStateWsEvent['clearinghouseStates'][number][1];
  leadingVaults: NonNullable<
    WebData3WsEvent['perpDexStates'][number]['leadingVaults']
  >;
  openOrders: OpenOrdersWsEvent['orders'];
  twapStates: NonNullable<WebData2WsEvent['twapStates']>;
  spotBalances: NonNullable<SpotStateWsEvent['spotState']>['balances'];
  perpsPositions: AllDexsClearinghouseStateWsEvent['clearinghouseStates'][number][1]['assetPositions'];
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
  webdata2: {
    clearinghouseState: {
      assetPositions: [],
    },
    openOrders: [],
  },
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
    let sub: WebSocketSubscription | null = null;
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
        if (
          data.userState.user.toLowerCase() !==
          (ethereumAddress as Hex).toLowerCase()
        )
          return;
        setHyperliquidUserData((prev) => {
          const [mainPerpDexState] = data.perpDexStates;
          return {
            ...prev,
            [ethereumAddress.toLowerCase()]: {
              ...prev[ethereumAddress.toLowerCase()],
              userState: data.userState,
              leadingVaults: mainPerpDexState.leadingVaults ?? [],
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
    let sub: WebSocketSubscription | null = null;
    let cancelled = false;

    if (!hyperliquidUserDataRef.current[ethereumAddress]) {
      setHyperliquidUserData((prev) => {
        return {
          ...prev,
          [ethereumAddress.toLowerCase()]: defaultHyperliquidUserData,
        };
      });
    }

    hyperliquidService.subscriptionClient
      .allDexsClearinghouseState({ user: ethereumAddress as Hex }, (data) => {
        if (data.user.toLowerCase() !== (ethereumAddress as Hex).toLowerCase())
          return;
        setHyperliquidUserData((prev) => {
          const assetPositions: AllDexsClearinghouseStateWsEvent['clearinghouseStates'][number][1]['assetPositions'] =
            [];
          for (const [_, dexClearinghouseStates] of data.clearinghouseStates) {
            assetPositions.push(
              ...(dexClearinghouseStates?.assetPositions ?? []),
            );
          }
          return {
            ...prev,
            [ethereumAddress.toLowerCase()]: {
              ...prev[ethereumAddress.toLowerCase()],
              clearinghouseState: {
                ...(data?.clearinghouseStates?.[0]?.[1] ??
                  defaultHyperliquidUserData.clearinghouseState),
                assetPositions,
              },
              perpsPositions: assetPositions,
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
    let sub: WebSocketSubscription | null = null;
    let cancelled = false;

    if (!hyperliquidUserDataRef.current[ethereumAddress]) {
      setHyperliquidUserData((prev) => {
        return {
          ...prev,
          [ethereumAddress.toLowerCase()]: defaultHyperliquidUserData,
        };
      });
    }

    hyperliquidService.subscriptionClient
      .openOrders({ user: ethereumAddress as Hex, dex: 'ALL_DEXS' }, (data) => {
        if (data.user.toLowerCase() !== (ethereumAddress as Hex).toLowerCase())
          return;
        setHyperliquidUserData((prev) => {
          return {
            ...prev,
            [ethereumAddress.toLowerCase()]: {
              ...prev[ethereumAddress.toLowerCase()],
              openOrders: data.orders,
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
    let sub: WebSocketSubscription | null = null;
    let cancelled = false;

    if (!hyperliquidUserDataRef.current[ethereumAddress]) {
      setHyperliquidUserData((prev) => {
        return {
          ...prev,
          [ethereumAddress.toLowerCase()]: defaultHyperliquidUserData,
        };
      });
    }

    hyperliquidService.subscriptionClient
      .spotState(
        { user: ethereumAddress as Hex, ignorePortfolioMargin: false },
        (data) => {
          if (
            data.user.toLowerCase() !== (ethereumAddress as Hex).toLowerCase()
          )
            return;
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
              },
            };
          });
        },
      )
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
    let sub: WebSocketSubscription | null = null;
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
        if (data.user.toLowerCase() !== (ethereumAddress as Hex).toLowerCase())
          return;
        setHyperliquidUserData((prev) => {
          return {
            ...prev,
            [ethereumAddress.toLowerCase()]: {
              ...prev[ethereumAddress.toLowerCase()],
              twapStates: data.twapStates ?? [],

              // The Hyperliquidity Provider (HLP) vault currently requires the use of webdata2 data.
              webdata2: {
                clearinghouseState: {
                  assetPositions: data.clearinghouseState?.assetPositions ?? [],
                },
                openOrders: data.openOrders ?? [],
              },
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
