export const dynamic = 'force-dynamic';

import { Metadata } from 'next';
import MarketsPage from './markets';
import { CURRENT_ORIGIN_URL } from '@/constants';
import { SpotData } from '@/api/markets';
import { getServerCookie } from '@/lib/serverCookies';
import { metadata as rootMetadata } from './layout';

export const metadata: Metadata = {
  ...rootMetadata,
  title: 'SUPERSTACK | Crypto',
  openGraph: {
    ...rootMetadata.openGraph,
    title: 'SUPERSTACK | Crypto',
  },
  twitter: {
    ...rootMetadata.twitter,
    title: 'SUPERSTACK | Crypto',
  },
};

export const defaultColumnStates = {
  lastPrice: true,
  volume: true,
  marketCap: true,
  liquidity: true,
  buys: true,
  sells: true,
  txns: true,
  makers: true,
};

export const getInitialData = async () => {
  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 2000);

    if (!CURRENT_ORIGIN_URL || !process.env.NEXT_PUBLIC_API_BASE_URL) {
      return undefined;
    }

    const result = await fetch(
      `${process.env.NEXT_PUBLIC_API_BASE_URL}/api/markets/tokens?time=24h&limit=300&chain=hypercore`,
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

    const data = (await result.json()) as SpotData[];

    return data;
  } catch (error) {
    if (error instanceof Error && error.name === 'AbortError') {
      console.error('Request timeout');
    } else {
      console.error('API request failed:', error);
    }
    return undefined;
  }
};

export default async function MarketTable() {
  const initialData = await getInitialData();

  const initialColumnStates = await getServerCookie('spot-table-columns');

  const columnStates = {
    ...defaultColumnStates,
    ...(initialColumnStates || {}),
  };

  return (
    <MarketsPage initialData={initialData} initialColumnStates={columnStates} />
  );
}
