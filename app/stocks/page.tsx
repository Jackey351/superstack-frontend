export const dynamic = 'force-dynamic';

import { Metadata } from 'next';
import StocksPage from './index';
import { CURRENT_ORIGIN_URL } from '@/constants';
import {
  transformPerpData,
  type PerpDetail,
  type RawPerpsResponse,
} from '@/api/perps';
import { getServerCookie } from '@/lib/serverCookies';
import { metadata as rootMetadata } from '../layout';

export const metadata: Metadata = {
  ...rootMetadata,
  title: 'SUPERSTACK | Stocks',
  openGraph: {
    ...rootMetadata.openGraph,
    title: 'SUPERSTACK | Stocks',
  },
  twitter: {
    ...rootMetadata.twitter,
    title: 'SUPERSTACK | Stocks',
  },
};

export const defaultStocksColumnStates = {
  lastPrice: true,
  volumeTimeframe: true,
  funding8h: true,
  openInterest: true,
  oiCoverage: true,
  majoritySide: true,
  liquidity: true,
  marketCap: true,
};

export const getInitialStocksData = async () => {
  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 2000);

    if (!CURRENT_ORIGIN_URL || !process.env.NEXT_PUBLIC_API_BASE_URL) {
      return undefined;
    }

    const result = await fetch(
      `${process.env.NEXT_PUBLIC_API_BASE_URL}/api/perps?timeframe=24h`,
      {
        headers: {
          Accept: 'application/json',
          Origin: CURRENT_ORIGIN_URL,
          Referer: CURRENT_ORIGIN_URL,
          'Sec-Fetch-Site': 'same-site',
          'Sec-Fetch-Mode': 'cors',
          'Sec-Fetch-Dest': 'empty',
        },
        method: 'GET',
        mode: 'cors',
        credentials: 'omit',
        signal: controller.signal,
        next: {
          revalidate: 60 * 5,
        },
      },
    );

    clearTimeout(timeoutId);

    if (!result.ok) {
      throw new Error(`HTTP error! status: ${result.status}`);
    }

    const data = (await result.json()) as RawPerpsResponse;

    // Filter for only xyz: tokens and convert to Record
    const stocksPerps = data.perps.filter((perp) =>
      perp.info.perp_id.startsWith('xyz:'),
    );

    const transformedData = transformPerpData({
      ...data,
      perps: stocksPerps,
    });

    return transformedData.perps.reduce(
      (acc, perp) => {
        acc[perp.info.perp_id] = perp;
        return acc;
      },
      {} as Record<string, PerpDetail>,
    );
  } catch (error) {
    if (error instanceof Error && error.name === 'AbortError') {
      console.error('Request timeout');
    } else {
      console.error('API request failed:', error);
    }
    return undefined;
  }
};

export default async function StocksPageWrapper() {
  const [initialStocksData, initialStocksColumnStates] = await Promise.all([
    getInitialStocksData(),
    getServerCookie('stocks-table-columns').catch(() => null),
  ]);

  const stocksColumnStates = {
    ...defaultStocksColumnStates,
    ...(initialStocksColumnStates || {}),
  };

  return (
    <StocksPage
      initialData={initialStocksData}
      initialColumnStates={stocksColumnStates}
    />
  );
}
