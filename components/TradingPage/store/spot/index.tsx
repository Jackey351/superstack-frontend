import { fetchTokenMetadata, PoolData, TokenMetadata } from '@/api/spotDetail';
import { useParsePerpsId } from '@/app/perps/hooks/useParsePerpsId';
import { useOpenOnMarketsPage } from '@/hooks/use-open-on-trading-page';
import { getDisplaySymbolAndName } from '@/lib/utils';
import { useQuery } from '@tanstack/react-query';
import { isEqual } from 'lodash-es';
import { usePathname } from 'next/navigation';
import {
  createContext,
  Dispatch,
  SetStateAction,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';

export const SpotContext = createContext<{
  spotMetaData: TokenMetadata | undefined;
  selectedPoolData: PoolData | undefined;
  updatePriceUSD: Dispatch<SetStateAction<number | null>>;
  isSpotPage?: boolean;
  tokenId: string;
}>({
  spotMetaData: undefined,
  updatePriceUSD: () => {},
  selectedPoolData: undefined,
  isSpotPage: false,
  tokenId: '',
});

export const SpotProvider = ({ children }: { children: React.ReactNode }) => {
  const { tokenId: id } = useParsePerpsId();

  const pathname = usePathname();
  const { isLastVisitedMarketHypercore } = useOpenOnMarketsPage();

  const isSpotPage =
    [
      '/spot/',
      '/hypercore/',
      '/hyperevm/',
      !!process.env.NEXT_PUBLIC_SPECIFIC_TOKEN_SYMBOL &&
        `/${process.env.NEXT_PUBLIC_SPECIFIC_TOKEN_SYMBOL}`,
    ]
      .filter(Boolean)
      .some((p) => pathname.includes(p as string)) ||
    isLastVisitedMarketHypercore;
  const [priceUsd, setPriceUsd] = useState<number | null>(null);
  const [spotMetaData, setSpotMetaData] = useState<TokenMetadata | undefined>(
    undefined,
  );

  const selectedPoolData = useMemo(
    () => ({
      ...(spotMetaData?.pools[spotMetaData.currentPoolIndex] as PoolData),
      ...(priceUsd && { priceUsd }),
    }),
    [spotMetaData, priceUsd],
  );

  const { data: spotMetaDataRes } = useQuery({
    queryKey: [
      'token-metadata',
      {
        tokenMint: decodeURIComponent(id),
        chain:
          pathname.includes('/hypercore/') || isLastVisitedMarketHypercore
            ? 'hypercore'
            : pathname.includes('/hyperevm/')
              ? 'hyperevm'
              : 'solana',
        pair_name:
          pathname.includes('/hypercore/') || isLastVisitedMarketHypercore
            ? id
            : undefined,
      },
    ],
    queryFn: ({ queryKey: [, params] }) => {
      return fetchTokenMetadata(params);
    },
    enabled: Boolean(!!id && isSpotPage),
  });

  useEffect(() => {
    setSpotMetaData((prev) => {
      if (!spotMetaDataRes) return prev;
      let name = spotMetaDataRes?.name ?? '';
      const chain = spotMetaDataRes?.chain ?? '';
      let symbol = spotMetaDataRes?.symbol ?? '';
      if (chain === 'hypercore') {
        [symbol, name] = getDisplaySymbolAndName(symbol, name ?? '');
      }
      const newData = {
        ...spotMetaDataRes,
        symbol,
        name,
      };
      if (isEqual(prev, newData)) return prev;
      return newData;
    });
  }, [spotMetaDataRes]);

  return (
    <SpotContext.Provider
      value={{
        tokenId: id,
        spotMetaData,
        selectedPoolData,
        updatePriceUSD: setPriceUsd,
        isSpotPage,
      }}
    >
      {children}
    </SpotContext.Provider>
  );
};

export const useSpotMetaData = () => {
  const { spotMetaData, selectedPoolData, updatePriceUSD, tokenId } =
    useContext(SpotContext);
  return { spotMetaData, selectedPoolData, updatePriceUSD, tokenId };
};

export const useIsSpotPage = () => {
  const { isSpotPage } = useContext(SpotContext);
  return isSpotPage;
};
