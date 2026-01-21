import { hyperliquidService } from '@/services/hyperliquid';
import { useEffect, useMemo, useRef } from 'react';
import { useActiveWallet } from '@/context/wallet';
import { useHyperliquidUserData } from '@/hooks/use-hyperliquid-user-data';

export function useCheckDexAbstractionEnabled() {
  const isUpdatingDexAbstractionRef = useRef(false);
  const { wallet } = useActiveWallet();
  const { hyperliquidUserData } = useHyperliquidUserData(
    wallet?.ethereumAddress,
  );
  const hasBalance = useMemo(() => {
    return (
      Number(hyperliquidUserData?.clearinghouseState.withdrawable ?? 0) > 0
    );
  }, [hyperliquidUserData]);

  useEffect(() => {
    if (
      isUpdatingDexAbstractionRef.current ||
      !wallet?.ethereumAddress ||
      !hasBalance ||
      hyperliquidUserData?.userState.dexAbstractionEnabled
    ) {
      return;
    }
    isUpdatingDexAbstractionRef.current = true;
    hyperliquidService.orders
      ?.userDexAbstraction(
        {
          user: wallet?.ethereumAddress as `0x${string}`,
          enabled: true,
        },
        {
          mainAddressForSigner: wallet?.ethereumMainAddress ?? '',
          isUnifiedMode: wallet?.isMainUnifiedMode ?? false,
        },
      )
      .finally(() => {
        isUpdatingDexAbstractionRef.current = false;
      });
  }, [
    hasBalance,
    hyperliquidUserData?.userState.dexAbstractionEnabled,
    wallet?.ethereumAddress,
    wallet?.ethereumMainAddress,
    wallet?.isMainUnifiedMode,
  ]);
}
