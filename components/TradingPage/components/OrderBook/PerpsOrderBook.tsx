import { useParsePerpsId } from '@/app/perps/hooks/useParsePerpsId';
import { createOrderbookWebSocket } from '@/lib/websocket/subscribes';
import { L2BookParameters, L2BookWsEvent } from '@nktkas/hyperliquid';
import { useAtomValue } from 'jotai';
import { atomWithStorage } from 'jotai/utils';
import { useContext, useEffect, useMemo, useState } from 'react';
import { PerpsContext } from '../../store/perps';
import Container from './components/Container';

export const priceTypeAtom = atomWithStorage<'native' | 'usd'>(
  'orderbook-price-type',
  'native',
  undefined,
  {
    getOnInit: true,
  },
);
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

const PerpsOrderBook = ({ hidden }: { hidden?: boolean }) => {
  const { tokenId } = useParsePerpsId();
  const { universe } = useContext(PerpsContext);
  const aggDecimals = useAtomValue(aggDecimalsAtom);
  const [books, setBooks] = useState<{
    bids: L2BookWsEvent['levels'][number];
    asks: L2BookWsEvent['levels'][number];
    wholeSize: [number, number];
  }>({
    bids: [],
    asks: [],
    wholeSize: [0, 0],
  });
  const szDecimals = useMemo(() => {
    return universe?.szDecimals ?? undefined;
  }, [universe]);

  const currentAgg = useMemo(() => {
    return aggDecimals[tokenId] || { nSigFigs: null, mantissa: 1 };
  }, [tokenId, aggDecimals]);

  useEffect(() => {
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
  }, [tokenId, currentAgg, setBooks]);

  // useEffect(() => {
  //   let cancelled = false;

  //   if (!currentAgg) return;

  //   const options: EventL2BookParameters = { coin: id };
  //   if (currentAgg?.nSigFigs !== undefined) {
  //     options.nSigFigs = currentAgg?.nSigFigs;
  //   }
  //   if (currentAgg?.mantissa !== undefined && currentAgg?.mantissa !== 1) {
  //     options.mantissa = currentAgg?.mantissa;
  //   }

  //   let sub: Subscription | null = null;

  //   hyperliquidService
  //     .subscribeToL2Book(options, (orderBook) => {
  //       setBooks({
  //         bids: orderBook.levels[0],
  //         asks: orderBook.levels[1],
  //       });
  //     })
  //     .then((_sub) => {
  //       if (cancelled) {
  //         _sub.unsubscribe();
  //       } else {
  //         sub = _sub;
  //       }
  //     });

  //   return () => {
  //     cancelled = true;
  //     sub?.unsubscribe();
  //   };
  // }, [id, currentAgg, setBooks]);

  return (
    <Container
      hidden={hidden}
      currentAgg={currentAgg}
      szDecimals={szDecimals}
      asks={books.asks}
      bids={books.bids}
      wholeSize={books.wholeSize}
      symbol={tokenId}
      displayName={universe?.displaySymbol}
      id={tokenId}
    />
  );
};

export default PerpsOrderBook;
