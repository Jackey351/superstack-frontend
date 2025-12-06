import { hyperliquidService } from '@/services/hyperliquid';
import { useState, useEffect, useCallback } from 'react';
import { WebSocketSubscription, ActiveAssetDataWsEvent } from '@nktkas/hyperliquid';
import { useActiveWallet } from '@/context/wallet';
import { usePathname } from 'next/navigation';
import { useParsePerpsId } from '@/app/perps/hooks/useParsePerpsId';

export function useActiveAssetDataMap() {
  const { wallet } = useActiveWallet();
  const pathname = usePathname();
  const { tokenId } = useParsePerpsId();
  const [activeAssetDataMap, setActiveAssetDataMap] = useState<
    Record<string, ActiveAssetDataWsEvent>
  >({});

  const subscribeToActiveAssetData = useCallback(
    (tokenId: string | undefined | null) => {
      if (!wallet?.ethereumAddress || !tokenId) {
        return;
      }
      let cancelled = false;
      let unsub: WebSocketSubscription | null = null;
      
      hyperliquidService
        .getInfoClient()
        .activeAssetData({
          coin: tokenId,
          user: wallet.ethereumAddress as `0x${string}`,
        })
        .then((initialData) => {
          if (!cancelled) {
            setActiveAssetDataMap((prev) => ({
              ...prev,
              [tokenId]: initialData,
            }));
          }
        })
        .catch((err) => {
          console.error('Failed to fetch initial activeAssetData:', err);
        });

      hyperliquidService
        .getSubscriptionClient()
        .activeAssetData(
          {
            coin: tokenId,
            user: wallet.ethereumAddress as `0x${string}`,
          },
          (data) => {
            setActiveAssetDataMap((prev) => ({
              ...prev,
              [tokenId]: data,
            }));
          },
        )
        .then((sub) => {
          if (cancelled) {
            sub.unsubscribe();
          } else {
            unsub = sub;
          }
        })
        .catch((err) => {
          console.error(err);
        });

      return () => {
        cancelled = true;
        unsub?.unsubscribe();
      };
    },
    [wallet?.ethereumAddress],
  );

  useEffect(() => {
    if (tokenId && pathname.includes('/perps/')) {
      const unsub = subscribeToActiveAssetData(tokenId);
      return () => {
        unsub?.();
      };
    }
  }, [tokenId, pathname, subscribeToActiveAssetData]);

  return { activeAssetDataMap, subscribeToActiveAssetData };
}
