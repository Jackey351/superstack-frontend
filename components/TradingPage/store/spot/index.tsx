import {
  fetchMemeTokenScanInfo,
  fetchTokenMetadata,
  MemeTokenScanInfo,
  PoolData,
  TokenMetadata,
} from '@/api/spotDetail';
import { useOpenOnMarketsPage } from '@/hooks/use-open-on-trading-page';
import { useTokenMint } from '@/hooks/use-token-mint';
import { useQuery } from '@tanstack/react-query';
import { isEqual } from 'lodash-es';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import {
  createContext,
  Dispatch,
  SetStateAction,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';

export const SpotContext = createContext<{
  spotMetaData: TokenMetadata | undefined;
  spotMemeTokenScanInfo: MemeTokenScanInfo | undefined;
  selectedPool: string | null;
  selectedPoolData: PoolData | undefined;
  updatePriceUSD: Dispatch<SetStateAction<number | null>>;
  handleSelectPool: (pool: string) => void;
  isSpotPage?: boolean;
}>({
  spotMetaData: undefined,
  spotMemeTokenScanInfo: undefined,
  selectedPool: null,
  updatePriceUSD: () => {},
  selectedPoolData: undefined,
  handleSelectPool: () => {},
  isSpotPage: false,
});

export const SpotProvider = ({ children }: { children: React.ReactNode }) => {
  // const { id } = useParams<{ id: string }>();
  const { tokenMint: id } = useTokenMint();
  const router = useRouter();
  const pathname = usePathname();
  const { isLastVisitedMarketHypercore } = useOpenOnMarketsPage();
  // const isSpotPage = ['/spot/', '/hypercore/', '/hyperevm/'].some((p) =>
  //   pathname.includes(p),
  // );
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
  const searchParams = useSearchParams();
  const pool = searchParams.get('pool');
  const [selectedPool, setSelectedPool] = useState<string | null>(pool || null);
  const [priceUsd, setPriceUsd] = useState<number | null>(null);
  const [spotMetaData, setSpotMetaData] = useState<TokenMetadata | undefined>(
    undefined,
  );
  const [spotMemeTokenScanInfo, setSpotMemeTokenScanInfo] = useState<
    MemeTokenScanInfo | undefined
  >(undefined);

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
        pool_address: selectedPool ?? undefined,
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
  const { data: spotMemeTokenScanInfoRes } = useQuery({
    queryKey: ['meme-token-scan-info', decodeURIComponent(id)],
    queryFn: ({ queryKey: [, params] }) => fetchMemeTokenScanInfo(params),
    enabled: Boolean(!!id && isSpotPage && !!spotMetaData?.isTrenchToken),
    refetchInterval: 5000,
  });
  // useWebsocket(
  //   {},
  //   {
  //     TokenUpdate: {
  //       listener: (data) => {
  //         console.log('data: ', data);
  //         setSpotMetaData((prev) => {
  //           if (isEqual(prev, data)) return prev;
  //           console.log(data);
  //           return deepMerge(prev, data);
  //         });
  //       },
  //       filter: (message) => {
  //         return (
  //           message.type === 'token_update' && message.params.tokenMint === decodeURIComponent(id)
  //         );
  //       },
  //     },
  //   },
  // );

  const handleSelectPool = useCallback(
    (poolAddress: string) => {
      setSelectedPool(poolAddress);
      const currentSearchParams = new URLSearchParams(
        Array.from(searchParams.entries()),
      );
      if (!poolAddress) {
        currentSearchParams.delete('pool');
      } else {
        currentSearchParams.set('pool', poolAddress);
      }
      const search = currentSearchParams.toString();
      const query = search ? `?${search}` : '';
      router.push(`${pathname}${query}`);
    },
    [pathname, router, searchParams],
  );

  // Need backend to support it
  // useEffect(() => {
  //   subscriptionRef.current.add(
  //     createSpotMetaDataWebsocket({
  //       poolAddress: selectedPool ?? '',
  //       tokenMint: decodeURIComponent(id),
  //     }).subscribe((event) => {
  //       setSpotMetaData((prev) => {
  //         let name = event?.data?.name ?? '';
  //         const chain = event?.data?.chain ?? '';
  //         let symbol = event?.data?.symbol;
  //         if (
  //           chain === 'hypercore' &&
  //           name.startsWith('Unit ') &&
  //           symbol.startsWith('U')
  //         ) {
  //           symbol = symbol.slice(1);
  //           name = name.slice(4);
  //         }
  //         const newData = {
  //           ...event.data,
  //           symbol,
  //           name,
  //         };
  //         if (isEqual(prev, newData)) return prev;
  //         return deepMerge(prev, newData);
  //       });
  //     }),
  //   );
  // }, [id, selectedPool]);

  useEffect(() => {
    setSpotMetaData((prev) => {
      if (!spotMetaDataRes) return prev;
      let name = spotMetaDataRes?.name ?? '';
      const chain = spotMetaDataRes?.chain ?? '';
      let symbol = spotMetaDataRes?.symbol ?? '';
      if (
        chain === 'hypercore' &&
        name.startsWith('Unit ') &&
        symbol.startsWith('U')
      ) {
        symbol = symbol.slice(1);
        name = name.slice(4);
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
  useEffect(() => {
    setSpotMemeTokenScanInfo((prev) => {
      if (isEqual(prev, spotMemeTokenScanInfoRes)) return prev;
      return spotMemeTokenScanInfoRes;
    });
  }, [spotMemeTokenScanInfoRes]);

  return (
    <SpotContext.Provider
      value={{
        spotMetaData,
        spotMemeTokenScanInfo,
        selectedPool,
        selectedPoolData,
        updatePriceUSD: setPriceUsd,
        handleSelectPool,
        isSpotPage,
      }}
    >
      {children}
    </SpotContext.Provider>
  );
};

export const useSpotMetaData = () => {
  const { spotMetaData, selectedPoolData, updatePriceUSD } =
    useContext(SpotContext);
  return { spotMetaData, selectedPoolData, updatePriceUSD };
};

export const useSpotMemeTokenScanInfo = () => {
  const { spotMemeTokenScanInfo } = useContext(SpotContext);

  return { spotMemeTokenScanInfo };
};

export const useSelectedPool = () => {
  const { selectedPool, handleSelectPool } = useContext(SpotContext);

  return { selectedPool, handleSelectPool };
};

export const useIsSpotPage = () => {
  const { isSpotPage } = useContext(SpotContext);
  return isSpotPage;
};
