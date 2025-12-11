import { useParsePerpsId } from '@/app/perps/hooks/useParsePerpsId';
import { useSearchParams } from 'next/navigation';
import { PerpData } from '@/context/hyperliquid/useQueryPerpsData';
import { useHyperliquidMarketData } from '@/hooks/use-hyperliquid-market-data';
import { useSubscribeActiveAssetCtx } from '@/hooks/use-subscribe-active-asset-ctx';
import { hyperliquidService } from '@/services/hyperliquid';
import {
  FundingHistoryResponse,
  ActiveAssetCtxWsEvent,
} from '@nktkas/hyperliquid';
import { useQuery } from '@tanstack/react-query';
import { isEqual } from 'lodash-es';
import { createContext, useEffect, useMemo, useState } from 'react';

export const PerpsContext = createContext<{
  universe: PerpData | null;
  assetCtxs: ActiveAssetCtxWsEvent['ctx'] | null;
  fundingHistory: FundingHistoryResponse;
  selectedMarket: string;
  handleSelectMarket: (market: string) => void;
}>({
  universe: null,
  assetCtxs: null,
  fundingHistory: [],
  selectedMarket: 'Superstack',
  handleSelectMarket: () => {},
});

export const PerpsProvider = ({ children }: { children: React.ReactNode }) => {
  const { tokenId } = useParsePerpsId();
  const { perpsMarketData } = useHyperliquidMarketData();
  const { data: fundingHistoryRes } = useQuery({
    queryKey: ['perps-funding-rates', tokenId, undefined],
    queryFn: ({ queryKey: [, id] }) =>
      hyperliquidService.getFundingRates(id, Date.now() - 1000 * 60 * 60),
    enabled: !!tokenId,
    refetchInterval: 60 * 1000,
  });
  const [universe, setUniverse] = useState<PerpData | null>(null);
  const [assetCtxs, setAssetCtxs] = useState<
    ActiveAssetCtxWsEvent['ctx'] | null
  >(null);
  const [fundingHistory, setFundingHistory] = useState<FundingHistoryResponse>(
    [],
  );
  const [selectedMarket, setSelectedMarket] = useState('Hyperliquid');
  const searchParams = useSearchParams();

  useEffect(() => {
    const provider = searchParams.get('provider');
    if (provider) {
      const formattedProvider =
        provider.charAt(0).toUpperCase() + provider.slice(1);
      setSelectedMarket((prev) => {
        if (prev === formattedProvider) return prev;
        return formattedProvider;
      });
    }
  }, [searchParams, selectedMarket]);

  useSubscribeActiveAssetCtx(tokenId, (data) => {
    setAssetCtxs(data.ctx);
  });
  useEffect(() => {
    const index = perpsMarketData.findIndex((u) => u.name === tokenId);
    if (index > -1) {
      setUniverse(perpsMarketData[index]);
    }
  }, [perpsMarketData, tokenId]);
  useEffect(() => {
    setFundingHistory((prev) => {
      if (isEqual(prev, fundingHistoryRes ?? [])) return prev;
      return fundingHistoryRes ?? [];
    });
  }, [fundingHistoryRes]);

  const contextValue = useMemo(
    () => ({
      universe,
      assetCtxs,
      fundingHistory,
      selectedMarket,
      handleSelectMarket: setSelectedMarket,
    }),
    [universe, assetCtxs, fundingHistory, selectedMarket],
  );

  return (
    <PerpsContext.Provider value={contextValue}>
      {children}
    </PerpsContext.Provider>
  );
};
