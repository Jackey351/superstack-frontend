import { useHyperliquidAccountInfo } from '@/hooks/use-hyperliquid-account-info';
import { useHyperliquidMarketData } from '@/hooks/use-hyperliquid-market-data';
import { hyperliquidService } from '@/services/hyperliquid';
import { TokenChain } from '@/services/OrderService/types';
import { getHyperliquidCoinInfo } from '@/services/OrderService/utils/getHyperliquidCoinInfo';
import {
  L2BookParameters,
  WebSocketSubscription,
  L2BookWsEvent,
} from '@nktkas/hyperliquid';
import { useAtomValue } from 'jotai';
import { atomWithStorage } from 'jotai/utils';
import { useContext, useEffect, useMemo, useState } from 'react';
import { SpotContext } from '../../store/spot';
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
  const { selectedPoolData, spotMetaData } = useContext(SpotContext);
  const { hyperCoreMarketData } = useHyperliquidMarketData();
  const { hyperliquidUserData } = useHyperliquidAccountInfo();
  const id = selectedPoolData?.address ?? '';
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
    const token = getHyperliquidCoinInfo({
      hyperCoreMarketData,
      spotBalances: hyperliquidUserData?.spotBalances ?? [],
      pairName,
      chain: TokenChain.HyperCore,
    });
    return token?.sizeDecimals;
  }, [hyperCoreMarketData, hyperliquidUserData?.spotBalances, pairName]);

  const currentAgg = useMemo(() => {
    if (!id) return { nSigFigs: null, mantissa: 1 } as AggConfig;
    return aggDecimals[id] || { nSigFigs: null, mantissa: 1 };
  }, [id, aggDecimals]);

  useEffect(() => {
    let cancelled = false;

    if (!currentAgg || !id) return;

    const options: L2BookParameters = { coin: id };
    if (currentAgg?.nSigFigs !== undefined) {
      options.nSigFigs = currentAgg?.nSigFigs;
    }
    if (currentAgg?.mantissa !== undefined && currentAgg?.mantissa !== 1) {
      options.mantissa = currentAgg?.mantissa as 2 | 5 | null;
    }

    let sub: WebSocketSubscription | null = null;
    hyperliquidService
      .subscribeToL2Book(options, (orderBook) => {
        setBooks({
          bids: orderBook.levels[0],
          asks: orderBook.levels[1],
          wholeSize: [
            orderBook.levels[0].reduce(
              (acc: number, curr) => acc + Number(curr.sz),
              0,
            ),
            orderBook.levels[1].reduce(
              (acc: number, curr) => acc + Number(curr.sz),
              0,
            ),
          ],
        });
      })
      .then((_sub) => {
        if (cancelled) {
          _sub.unsubscribe();
        } else {
          sub = _sub;
        }
      });

    return () => {
      cancelled = true;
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
      symbol={spotMetaData?.symbol ?? ''}
      id={id}
    />
  );
};

export default SpotOrderBook;
