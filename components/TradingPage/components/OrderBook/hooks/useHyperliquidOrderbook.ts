import { createOrderbookWebSocket } from '@/lib/websocket/subscribes';
import { L2BookParameters } from '@nktkas/hyperliquid';
import { useAtomValue, useSetAtom } from 'jotai';
import { atomWithStorage } from 'jotai/utils';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { getAggregatedSizeOptions } from '../utils/getAggregatedSizeOptions';

export type AggConfig = {
  nSigFigs: 2 | 3 | 4 | 5 | null;
  mantissa: 1 | 2 | 5;
};

export const aggDecimalsAtom = atomWithStorage<Record<string, AggConfig>>(
  'orderbook-agg-decimals',
  {},
  undefined,
  {
    getOnInit: true,
  },
);

export const useHyperliquidOrderbook = (
  tokenId: string,
  enabled: boolean = true,
) => {
  const aggDecimals = useAtomValue(aggDecimalsAtom);
  const [books, setBooks] = useState<{
    bids: {
      px: string;
      sz: string;
    }[];
    asks: {
      px: string;
      sz: string;
    }[];
    wholeSize: [number, number];
  }>({
    bids: [],
    asks: [],
    wholeSize: [0, 0],
  });

  const currentAgg = useMemo(() => {
    if (!tokenId) return { nSigFigs: null, mantissa: 1 } as AggConfig;
    return aggDecimals[tokenId] || { nSigFigs: null, mantissa: 1 };
  }, [tokenId, aggDecimals]);

  useEffect(() => {
    if (!enabled) return;
    if (!currentAgg) return;

    const options: L2BookParameters = { coin: tokenId };
    if (currentAgg?.nSigFigs !== undefined) {
      options.nSigFigs = currentAgg?.nSigFigs;
    }
    if (currentAgg?.mantissa !== undefined && currentAgg?.mantissa !== 1) {
      options.mantissa = currentAgg?.mantissa;
    }

    const sub = createOrderbookWebSocket({
      assetId: tokenId,
      nSigFigs: options?.nSigFigs ?? null,
      mantissa: options?.mantissa ?? null,
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
    }).subscribe((message: any) => {
      setBooks({
        bids: message.message.levels[0],
        asks: message.message.levels[1],
        wholeSize: message.message.total_sz,
      });
    });

    return () => {
      // cancelled = true;
      sub?.unsubscribe();
    };
  }, [tokenId, currentAgg, setBooks, enabled]);

  const setAggDecimals = useSetAtom(aggDecimalsAtom);

  const currentPrice = useMemo(() => {
    if (!books.asks.length || !books.bids.length) return null;
    const bestAsk = parseFloat(books.asks[0].px);
    const bestBid = parseFloat(books.bids[0].px);
    return ((bestAsk + bestBid) / 2).toString();
  }, [books.asks, books.bids]);

  const options = useMemo(() => {
    if (!currentPrice) return null;
    return getAggregatedSizeOptions(currentPrice)?.map((item) => ({
      ...item,
      text: item.size,
    }));
  }, [currentPrice]);

  const optionValue = useMemo(() => {
    if (currentAgg) {
      if (!options) {
        return `${currentAgg.nSigFigs}-${currentAgg.mantissa}`;
      }
      const matchedOption = options.find(
        (option) =>
          option.value.nSigFigs === currentAgg.nSigFigs &&
          option.value.mantissa === currentAgg.mantissa,
      );
      if (matchedOption) {
        return matchedOption.key;
      } else {
        if (currentAgg.nSigFigs !== null) {
          setAggDecimals((prev) => ({
            ...prev,
            [tokenId]: {
              nSigFigs: options[0].value.nSigFigs,
              mantissa: options[0].value.mantissa,
            },
          }));
        }

        return options[0].key;
      }
    }

    return 'null-1';
  }, [currentAgg, options, setAggDecimals, tokenId]);

  const handleOptionChange = useCallback(
    (value: string) => {
      const selectedOption = options?.find((option) => option.key === value);
      if (selectedOption) {
        setAggDecimals((prev) => ({
          ...prev,
          [tokenId]: {
            nSigFigs: selectedOption.value.nSigFigs,
            mantissa: selectedOption.value.mantissa || 1,
          },
        }));
      }
    },
    [options, setAggDecimals, tokenId],
  );

  return useMemo(() => {
    if (!enabled) {
      return {
        books: { bids: [], asks: [], wholeSize: [0, 0] as [number, number] },
        options: null,
        symbol: tokenId,
        optionValue: 'null-1',
        handleOptionChange: () => undefined,
      };
    }
    return {
      books,
      options,
      symbol: tokenId,
      optionValue,
      handleOptionChange,
    };
  }, [books, options, tokenId, optionValue, handleOptionChange, enabled]);
};
