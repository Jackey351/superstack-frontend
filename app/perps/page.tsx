export const dynamic = 'force-dynamic';

import {
  transformPerpData,
  type PerpDetail,
  type RawPerpsResponse,
} from '@/api/perps';
import { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import PerpsPage from './index';
import { getServerCookie } from '@/lib/serverCookies';
import { CURRENT_ORIGIN_URL } from '@/constants';
import { metadata as rootMetadata } from '../layout';

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations();

  return {
    ...rootMetadata,
    title: `SUPERSTACK | ${t('Perps')}`,
    openGraph: {
      ...rootMetadata.openGraph,
      title: `SUPERSTACK | ${t('Perps')}`,
    },
    twitter: {
      ...rootMetadata.twitter,
      title: `SUPERSTACK | ${t('Perps')}`,
    },
  };
}

const getInitialData = async () => {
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

const defaultColumnStates = {
  lastPrice: true,
  volumeTimeframe: true,
  funding8h: true,
  openInterest: true,
  oiCoverage: true,
  majoritySide: true,
  liquidity: true,
  marketCap: true,
};

export default async function Perps() {
  const [initialData, initialColumnStates] = await Promise.all([
    getInitialData(),
    getServerCookie('perps-table-columns').catch(() => null),
  ]);
  const columnStates = {
    ...defaultColumnStates,
    ...(initialColumnStates || {}),
  };

  return (
    <PerpsPage
      initialData={initialData as unknown as Record<string, PerpDetail>}
      initialColumnStates={columnStates}
    />
  );
}
