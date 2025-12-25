import { hyperliquidService } from '@/services/hyperliquid';
import { useActiveWallet } from '@/context/wallet';
import { useEffect, useRef } from 'react';
import { Address } from 'viem';
import { useEventCallback } from './use-event-callback';

type Listener = () => void;

export function useSubscribeUserData(_callback: Listener, deps?: unknown[]) {
  const { wallet } = useActiveWallet();
  const unsubscribeToUserFills = useRef<() => void>(null);
  const unsubscribeToUserNonFundingLedgerUpdates = useRef<() => void>(null);

  const address =
    // '0xf22df182c3dab139338fff80e8f03cc6f2a3c06f' ??
    (wallet?.ethereumAddress ?? '') as Address;

  const unmountedRef = useRef(false);

  const callback = useEventCallback(() => {
    if (typeof _callback === 'function') {
      _callback();
    }
  });

  useEffect(() => {
    unmountedRef.current = false;

    if (!address) {
      unsubscribeToUserFills.current?.();
      unsubscribeToUserNonFundingLedgerUpdates.current?.();
      return;
    }

    hyperliquidService
      .subscribeToUserFills(address, async () => {
        if (!unmountedRef.current) {
          callback();
        }
      })
      .then((sub) => {
        unsubscribeToUserFills.current = sub.unsubscribe;
      })
      .catch((error) => {
        console.error(error);
      });

    hyperliquidService
      .subscribeToUserNonFundingLedgerUpdates(address, async () => {
        if (!unmountedRef.current) {
          callback();
        }
      })
      .then((sub) => {
        unsubscribeToUserNonFundingLedgerUpdates.current = sub.unsubscribe;
      })
      .catch((error) => {
        console.error(error);
      });

    // test callback
    // const timeoutId = setInterval(() => {
    //   if (!unmountedRef.current) {
    //     callback();
    //   }
    // }, 5000);

    return () => {
      unmountedRef.current = true;
      unsubscribeToUserFills.current?.();
      unsubscribeToUserNonFundingLedgerUpdates.current?.();
      // clearTimeout(timeoutId);
    };
  }, [address, callback, ...(deps ?? []), ...Object.values(deps ?? {})]); // eslint-disable-line react-hooks/exhaustive-deps

  return null;
}
