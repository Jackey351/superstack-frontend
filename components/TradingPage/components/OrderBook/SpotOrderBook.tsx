import { spotUniverseByPairNameAtom } from '@/context/hyperliquid/useWebDataCtxs';
import { createOrderbookWebSocket } from '@/lib/websocket/subscribes';
import { L2BookParameters, L2BookWsEvent } from '@nktkas/hyperliquid';
import { useAtomValue } from 'jotai';
import { atomWithStorage } from 'jotai/utils';
import { useEffect, useMemo, useState } from 'react';
import Container from './components/Container';
import { AggConfig, aggDecimalsAtom } from './PerpsOrderBook';
import { useParsePerpsId } from '@/app/perps/hooks/useParsePerpsId';

export const priceTypeAtom = atomWithStorage<'native' | 'usd'>(
  'spot-orderbook-price-type',
  'native',
  undefined,
  {
    getOnInit: true,
  },
);

const SpotOrderBook = ({ hidden }: { hidden?: boolean }) => {
  const { tokenId: pairName } = useParsePerpsId();
  const spotUniverse = useAtomValue(spotUniverseByPairNameAtom);

  const [id, displaySymbol, szDecimals] = useMemo(() => {
    const universe = spotUniverse?.[pairName];
    return [
      universe?.name,
      universe?.pair0DisplaySymbol,
      universe?.pair0.szDecimals,
    ];
  }, [pairName, spotUniverse]);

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

  const currentAgg = useMemo(() => {
    if (!id) return { nSigFigs: null, mantissa: 1 } as AggConfig;
    return aggDecimals[id] || { nSigFigs: null, mantissa: 1 };
  }, [id, aggDecimals]);

  useEffect(() => {
    if (!currentAgg || !id) return;

    const options: L2BookParameters = { coin: id };
    if (currentAgg?.nSigFigs !== undefined) {
      options.nSigFigs = currentAgg?.nSigFigs;
    }
    if (currentAgg?.mantissa !== undefined && currentAgg?.mantissa !== 1) {
      options.mantissa = currentAgg?.mantissa;
    }

    const sub = createOrderbookWebSocket({
      assetId: id,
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
      sub?.unsubscribe();
    };
  }, [id, currentAgg, setBooks]);

  return (
    <Container
      hidden={hidden}
      currentAgg={currentAgg}
      szDecimals={szDecimals}
      asks={books.asks}
      bids={books.bids}
      wholeSize={books.wholeSize}
      symbol={displaySymbol ?? ''}
      id={id}
    />
  );
};

export default SpotOrderBook;
