import { useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { WatchListType } from '@/api/watchList';
import { useWatchlist } from '@/hooks/use-watchlist';
import { SpotData, SpotTimeframe } from '@/api/markets';
import { defaultValues } from '@/components/CustomFilters/formSchema';
import {
  SpotTableData,
  useSpotTableData,
} from '@/app/markets/crypto/hooks/useSpotTableData';
import {
  PerpsTableDataWithExtra,
  usePerpsTableData,
} from '@/app/perps/hooks/usePerpsTableData';
import { PerpsTimeframe } from '@/api/perps';

export interface WatchingTokenItem {
  id: string;
  symbol: string;
  displaySymbol?: string;
  maxLeverage: number;
  imageUrl: string;
  watchId: string;
  watchType: WatchListType;
  priceUsd: number;
  priceChangePercentage?: number;
  detail?: SpotTableData | PerpsTableDataWithExtra;
  chain: string;
  onClick: () => void;
}

const useWatchingSpotData = ({
  enabled = true,
}: { enabled?: boolean } = {}) => {
  const { spotData } = useSpotTableData(
    'hypercore',
    {
      filterCustom: defaultValues,
      filterPeriod: SpotTimeframe.H24,
    },
    {
      offset: 0,
      enabled: Boolean(enabled),
    },
  );

  return useMemo(() => {
    return spotData?.reduce(
      (acc, token) => {
        acc[`token-${token.chain}-${token.tokenMint}`] = token;
        return acc;
      },
      {} as Record<string, SpotData>,
    );
  }, [spotData]);
};

const useWatchingPerpsData = ({
  enabled = true,
}: { enabled?: boolean } = {}) => {
  const { perpsData } = usePerpsTableData({
    enabled,
    timeframe: PerpsTimeframe.H24,
    filterPerps: defaultValues.perps,
    asset: undefined,
  });

  return useMemo(() => {
    return perpsData?.reduce(
      (acc, token) => {
        acc[`perps-${token.perpId}`] = token;
        return acc;
      },
      {} as Record<string, PerpsTableDataWithExtra>,
    );
  }, [perpsData]);
};

export function useDataSource({ enabled = true }: { enabled?: boolean } = {}) {
  const [watchingTokens, setWatchingTokens] = useState<WatchingTokenItem[]>([]);
  const { tokenWatchlist, perpsWatchlist } = useWatchlist();
  const router = useRouter();

  const spotDataMap = useWatchingSpotData({ enabled });
  const perpsDataMap = useWatchingPerpsData({ enabled });
  useEffect(() => {
    const watchingTokens: WatchingTokenItem[] = [];
    for (const token of tokenWatchlist) {
      const id = `token-${token.chain}-${token.address}`;
      watchingTokens.push({
        id,
        symbol: token.symbol,
        imageUrl: token.image_url,
        watchId: token.address,
        watchType: {
          solana: WatchListType.SolanaToken,
          hypercore: WatchListType.HypercoreToken,
          hyperevm: WatchListType.HyperevmToken,
        }[token.chain] as WatchListType,
        maxLeverage: 0,
        priceUsd: spotDataMap?.[id]?.priceUsd || token.price,
        priceChangePercentage:
          (spotDataMap?.[id]?.priceChange24h || token.price_change_24h) * 100,
        chain: token.chain,
        detail: spotDataMap?.[id],
        onClick: () => {
          switch (token.chain) {
            case 'solana': {
              router.push(`/spot/${token.address}`);
              break;
            }
            case 'hypercore': {
              router.push(`/hypercore/${token.pair_name}`);
              break;
            }
            case 'hyperevm': {
              router.push(`/hyperevm/${token.address}`);
              break;
            }
          }
        },
      });
    }
    for (const token of perpsWatchlist) {
      const id = `perps-${token.coin}`;
      const perpsData = perpsDataMap?.[id] || undefined;
      const tokenName = perpsData?.perpId || token.coin;

      watchingTokens.push({
        id,
        symbol: tokenName,
        displaySymbol: perpsData?.displaySymbol,
        imageUrl: '',
        watchId: tokenName,
        watchType: WatchListType.HyperliquidPerps,
        maxLeverage: perpsData?.maxLeverage,
        priceUsd: Number(perpsData?.midPx),
        priceChangePercentage: perpsData?.change24h
          ? perpsData.change24h * 100
          : undefined,
        chain: 'hyperliquid-perps',
        detail: perpsData,
        onClick: () => {
          router.push(`/perps/${tokenName}`);
        },
      });
    }
    setWatchingTokens(watchingTokens);
  }, [perpsDataMap, perpsWatchlist, router, spotDataMap, tokenWatchlist]);

  return {
    watchingTokens,
  };
}
