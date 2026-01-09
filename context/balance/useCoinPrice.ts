import { useEffect, useState } from 'react';
import { WebSocketSubscription } from '@nktkas/hyperliquid';
import { getHyperliquidCoinInfo } from '@/services/OrderService/utils/getHyperliquidCoinInfo';
import { TokenChain } from '@/services/OrderService/types';
import { hyperliquidService } from '@/services/hyperliquid';
import { HyperliquidUserData } from '@/hooks/use-hyperliquid-user-data';
import { HyperCoreMarketData } from '../hyperliquid/useHyperliquidSpotData';

export function useCoinPrice(
  hyperliquidUserData: HyperliquidUserData | null,
  hyperCoreMarketData: HyperCoreMarketData,
) {
  const [solToUsdc, setSolToUsdc] = useState('1');
  const [hypeToUsdc, setHypeToUsdc] = useState('1');
  const [hypeWeiDecimals, sethypeWeiDecimals] = useState(8);

  useEffect(() => {
    let cancelled = false;
    let _sub: WebSocketSubscription | null = null;
    hyperliquidService
      .subscribeToActiveAssetCtx('SOL', (data) => {
        setSolToUsdc(String(data.ctx.markPx));
      })
      .then((sub) => {
        if (cancelled) {
          _sub?.unsubscribe();
        } else {
          _sub = sub;
        }
      });
    return () => {
      cancelled = true;
      _sub?.unsubscribe();
    };
  }, []);
  useEffect(() => {
    const hype = getHyperliquidCoinInfo({
      chain: TokenChain.HyperCore,
      hyperCoreMarketData,
      spotBalances: hyperliquidUserData?.spotBalances ?? [],
      pairName: 'HYPE_USDC',
    });
    if (hype) {
      setHypeToUsdc(String(hype.currentPriceInUSD));
      sethypeWeiDecimals(hype.hyperliquidWeiDecimals);
    }
  }, [hyperliquidUserData, hyperCoreMarketData]);

  return {
    solToUsdc,
    hypeToUsdc,
    hypeWeiDecimals,
  };
}
