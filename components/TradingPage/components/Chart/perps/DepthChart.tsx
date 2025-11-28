import { fetchOrderbookData } from '@/api/perps';
import { useParsePerpsId } from '@/app/perps/hooks/useParsePerpsId';
import { createDepthWebSocket } from '@/lib/websocket/subscribes';
import {
  useLighter,
  useLighterTokenDetailBySymbol,
  useLighterWebsocket,
} from '@/services/lighter';
import { useQuery } from '@tanstack/react-query';
import { useTranslations } from 'next-intl';
import { useSearchParams } from 'next/navigation';
import { useEffect, useMemo, useState } from 'react';
import BaseDepthChart from '../BaseDepthChart';

const useHyperliquidDepthData = (tokenId: string, enabled: boolean) => {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [result, setResult] = useState<any>();

  const { data: books } = useQuery({
    queryKey: ['perps-orderbook', tokenId],
    queryFn: () => fetchOrderbookData(tokenId),
    enabled: !!tokenId && enabled,
    staleTime: 1000 * 60 * 5,
    refetchInterval: 1000 * 60 * 6,
    refetchOnWindowFocus: false,
  });

  useEffect(() => {
    if (!tokenId) return;
    const subscription = createDepthWebSocket({
      assetId: tokenId,
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
    }).subscribe((message: any) => {
      setResult(message.message);
    });

    return () => {
      subscription.unsubscribe();
    };
  }, [tokenId]);

  const { bids, asks } = useMemo(() => {
    const bids: Array<{ price: number; size: number }> = [];
    const asks: Array<{ price: number; size: number }> = [];

    if (books?.bids) {
      const allBids = [...(result?.bids ?? []), ...books.bids];
      let cumulativeSize = 0;

      for (let i = 0; i < allBids.length; i++) {
        const bid = allBids[i];
        const isFromBooks = i >= (result?.bids?.length ?? 0);
        if (
          isFromBooks &&
          result &&
          Number(bid.px) >= Number(result.price_range[0])
        ) {
          continue;
        }

        cumulativeSize += Number(bid.sz) * Number(bid.px);
        bids.unshift({
          price: Number(bid.px),
          size: cumulativeSize,
        });
      }
    }

    // Process asks
    if (books?.asks) {
      const allAsks = [...(result?.asks ?? []), ...books.asks];
      let cumulativeSize = 0;

      for (let i = 0; i < allAsks.length; i++) {
        const ask = allAsks[i];
        const isFromBooks = i >= (result?.asks?.length ?? 0);
        if (
          isFromBooks &&
          result &&
          Number(ask.px) <= Number(result.price_range[1])
        ) {
          continue;
        }

        cumulativeSize += Number(ask.sz) * Number(ask.px);
        asks.push({
          price: Number(ask.px),
          size: cumulativeSize,
        });
      }
    }

    return { bids, asks };
  }, [books?.bids, books?.asks, result]);

  return { bids, asks };
};

const useLighterDepthData = (tokenId: string, enabled: boolean) => {
  const lighterWs = useLighterWebsocket((state) => state.ws);
  const lighterTokenDetail = useLighterTokenDetailBySymbol(tokenId);

  useEffect(() => {
    if (lighterWs && lighterTokenDetail && enabled) {
      useLighterWebsocket
        .getState()
        .actions.subscribeMarket?.(lighterTokenDetail.market_id);
    }
    return () => {
      useLighterWebsocket.getState().actions.unsubscribeMarket?.();
    };
  }, [enabled, lighterWs, lighterTokenDetail]);

  const orderBook = useLighter((state) => state.orderBook);

  const { bids, asks } = useMemo(() => {
    const bids: Array<{ price: number; size: number; amount: number }> = [];
    const asks: Array<{ price: number; size: number; amount: number }> = [];
    // Process bids - sort from high to low, then accumulate
    if (orderBook?.bids) {
      const sortedBids = [...orderBook.bids].sort(
        (a, b) => Number(b.price) - Number(a.price),
      );
      let cumulativeSize = 0;
      let amount = 0;

      for (const bid of sortedBids) {
        cumulativeSize += Number(bid.size) * Number(bid.price);
        amount += Number(bid.size);
        bids.unshift({
          price: Number(bid.price),
          size: cumulativeSize,
          amount,
        });
      }
    }

    // Process asks - sort from low to high, then accumulate
    if (orderBook?.asks) {
      const sortedAsks = [...orderBook.asks].sort(
        (a, b) => Number(a.price) - Number(b.price),
      );
      let cumulativeSize = 0;
      let amount = 0;

      for (const ask of sortedAsks) {
        cumulativeSize += Number(ask.size) * Number(ask.price);
        amount += Number(ask.size);
        asks.push({
          price: Number(ask.price),
          size: cumulativeSize,
          amount,
        });
      }
    }

    return { bids, asks };
  }, [orderBook?.bids, orderBook?.asks]);

  return { bids, asks };
};

const PerpsDepthChart = () => {
  const searchParams = useSearchParams();
  const provider = searchParams.get('provider');
  const { tokenId } = useParsePerpsId();
  const t = useTranslations();

  const { bids: hyperliquidBids, asks: hyperliquidAsks } =
    useHyperliquidDepthData(tokenId, provider !== 'lighter');
  const { bids: lighterBids, asks: lighterAsks } = useLighterDepthData(
    tokenId,
    provider === 'lighter',
  );

  const bids = provider === 'lighter' ? lighterBids : hyperliquidBids;
  const asks = provider === 'lighter' ? lighterAsks : hyperliquidAsks;

  return (
    <BaseDepthChart
      bids={bids}
      asks={asks}
      tooltipXLabel={t('Price')}
      tooltipYLabel={t('Size')}
      tooltipXUnit="$"
      tooltipYUnit="$"
    />
  );
};

export default PerpsDepthChart;
