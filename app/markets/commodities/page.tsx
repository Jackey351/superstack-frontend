export const dynamic = 'force-dynamic';

import { Metadata } from 'next';
import CommoditiesPage from './index';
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
  title: 'SUPERSTACK | Commodities',
  openGraph: {
    ...rootMetadata.openGraph,
    title: 'SUPERSTACK | Commodities',
  },
  twitter: {
    ...rootMetadata.twitter,
    title: 'SUPERSTACK | Commodities',
  },
};

const defaultCommoditiesColumnStates = {
  lastPrice: true,
  volumeTimeframe: true,
  funding8h: true,
  openInterest: true,
  oiCoverage: true,
  majoritySide: true,
  liquidity: true,
  marketCap: true,
};

const defaultCommoditiesSpotColumnStates = {
  lastPrice: true,
  volume: true,
  marketCap: true,
  liquidity: true,
  buys: true,
  sells: true,
  txns: true,
  makers: true,
};

const getInitialCommoditiesData = async () => {
  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 2000);

    if (!CURRENT_ORIGIN_URL || !process.env.NEXT_PUBLIC_API_BASE_URL) {
      return undefined;
    }

    const result = await fetch(
      `${process.env.NEXT_PUBLIC_API_BASE_URL}/api/perps?timeframe=24h&category=commodities`,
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

    const transformedData = transformPerpData(data);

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

const getInitialCommoditiesSpotData = async () => {
  try {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 2000);

    if (!CURRENT_ORIGIN_URL || !process.env.NEXT_PUBLIC_API_BASE_URL) {
      return undefined;
    }

    const result = await fetch(
      `${process.env.NEXT_PUBLIC_API_BASE_URL}/api/markets/tokens?time=24h&limit=300&chain=hypercore&category=commodities`,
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

export default async function CommoditiesPageWrapper() {
  const [
    initialCommoditiesData,
    initialCommoditiesColumnStates,
    initialCommoditiesSpotData,
    initialCommoditiesSpotColumnStates,
  ] = await Promise.all([
    getInitialCommoditiesData(),
    getServerCookie('commodities-table-columns').catch(() => null),
    getInitialCommoditiesSpotData(),
    getServerCookie('commodities-spot-table-columns').catch(() => null),
  ]);

  const commoditiesColumnStates = {
    ...defaultCommoditiesColumnStates,
    ...(initialCommoditiesColumnStates || {}),
  };

  const commoditiesSpotColumnStates = {
    ...defaultCommoditiesSpotColumnStates,
    ...(initialCommoditiesSpotColumnStates || {}),
  };

  return (
    <CommoditiesPage
      initialData={initialCommoditiesData}
      initialColumnStates={commoditiesColumnStates}
      initialSpotData={initialCommoditiesSpotData}
      initialSpotColumnStates={commoditiesSpotColumnStates}
    />
  );
}
