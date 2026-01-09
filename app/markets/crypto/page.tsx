export const dynamic = 'force-dynamic';

import { Metadata } from 'next';
import MarketsPage from './index';
import { CURRENT_ORIGIN_URL } from '@/constants';
import { SpotData } from '@/api/markets';
import {
  transformPerpData,
  type PerpDetail,
  type RawPerpsResponse,
} from '@/api/perps';
import { getServerCookie } from '@/lib/serverCookies';
import { metadata as rootMetadata } from '../../layout';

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

export const defaultSpotColumnStates = {
  lastPrice: true,
  volume: true,
  marketCap: true,
  liquidity: true,
  buys: true,
  sells: true,
  txns: true,
  makers: true,
};

export const defaultPerpsColumnStates = {
  lastPrice: true,
  volumeTimeframe: true,
  funding8h: true,
  openInterest: true,
  oiCoverage: true,
  majoritySide: true,
  liquidity: true,
  marketCap: true,
};

export const getInitialSpotData = async () => {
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

export const getInitialPerpsData = async () => {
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

    return transformPerpData(data).perps.reduce(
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

export default async function MarketTable() {
  const [
    initialSpotData,
    initialSpotColumnStates,
    initialPerpsData,
    initialPerpsColumnStates,
  ] = await Promise.all([
    getInitialSpotData(),
    getServerCookie('spot-table-columns').catch(() => null),
    getInitialPerpsData(),
    getServerCookie('perps-table-columns').catch(() => null),
  ]);

  const spotColumnStates = {
    ...defaultSpotColumnStates,
    ...(initialSpotColumnStates || {}),
  };

  const perpsColumnStates = {
    ...defaultPerpsColumnStates,
    ...(initialPerpsColumnStates || {}),
  };

  return (
    <MarketsPage
      initialData={initialSpotData}
      initialColumnStates={spotColumnStates}
      initialPerpsData={initialPerpsData}
      initialPerpsColumnStates={perpsColumnStates}
    />
  );
}
