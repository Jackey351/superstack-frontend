import { useActiveWallet } from '@/context/wallet';
import { usePrevious } from 'react-use';
import { useEffect, useRef } from 'react';
import { recordActivity } from '@/api/activity';
import { isEqual } from 'lodash-es';
import { WebData2Response } from '@nktkas/hyperliquid';
import { HyperliquidSpotBalance } from '@/services/hyperliquid';

export function useMonitorPositionsAndOpenOrders({
  perpsPositionsData,
  hypercorePositionsData,
}: {
  perpsPositionsData: WebData2Response['clearinghouseState']['assetPositions'];
  hypercorePositionsData: HyperliquidSpotBalance[];
}) {
  const { wallet } = useActiveWallet();
  const prevPerpsPositionsData = usePrevious(perpsPositionsData);
  const prevHypercorePositionsData = usePrevious(hypercorePositionsData);
  const perpsLastUpdateTime = useRef(0);
  const hypercoreLastUpdateTime = useRef(0);

  useEffect(() => {
    const prevPerpsPosition = prevPerpsPositionsData?.map((position) => ({
      coin: position.position.coin,
      leverage: {
        type: position.position.leverage.type,
        value: position.position.leverage.value,
      },
      size: position.position.szi,
    }));
    const perpsPosition = perpsPositionsData.map((position) => ({
      coin: position.position.coin,
      leverage: {
        type: position.position.leverage.type,
        value: position.position.leverage.value,
      },
      size: position.position.szi,
    }));
    if (
      wallet?.ethereumAddress &&
      prevPerpsPositionsData &&
      !isEqual(prevPerpsPosition, perpsPosition)
    ) {
      if (Date.now() - perpsLastUpdateTime.current > 20000) {
        perpsLastUpdateTime.current = Date.now();
        recordActivity({
          wallet_address: wallet.ethereumAddress,
          activities: {
            perpsPosition: perpsPositionsData,
          },
        });
      }
    }
  }, [prevPerpsPositionsData, perpsPositionsData, wallet?.ethereumAddress]);
  useEffect(() => {
    const prevHypercorePositions = prevHypercorePositionsData?.filter(
      (i) => i.coin !== 'USDC',
    );
    const hypercorePositions = hypercorePositionsData.filter(
      (i) => i.coin !== 'USDC',
    );
    if (
      wallet?.ethereumAddress &&
      prevHypercorePositions &&
      !isEqual(prevHypercorePositions, hypercorePositions)
    ) {
      if (Date.now() - hypercoreLastUpdateTime.current > 20000) {
        hypercoreLastUpdateTime.current = Date.now();
        recordActivity({
          wallet_address: wallet.ethereumAddress,
          activities: {
            hypercorePosition: hypercorePositions,
          },
        });
      }
    }
  }, [
    hypercorePositionsData,
    prevHypercorePositionsData,
    wallet?.ethereumAddress,
  ]);
}
