import { createDepthWebSocket } from '@/lib/websocket/subscribes';
import { useTranslations } from 'next-intl';
import { useEffect, useMemo, useState } from 'react';
import BaseDepthChart from './BaseDepthChart';

export const DepthChartWithSubscribe = ({
  id,
  books,
}: {
  id?: string;
  books?: {
    asks: {
      n: number;
      px: number;
      sz: number;
    }[];
    bids: {
      n: number;
      px: number;
      sz: number;
    }[];
  };
}) => {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [result, setResult] = useState<any>();

  useEffect(() => {
    if (!id) return;
    const subscription = createDepthWebSocket({
      assetId: id,
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
    }).subscribe((message: any) => {
      setResult(message.message);
    });

    return () => {
      subscription.unsubscribe();
    };
  }, [id]);

  const t = useTranslations();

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

export default DepthChartWithSubscribe;
