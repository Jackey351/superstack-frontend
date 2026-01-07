'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useCWI } from '@/hooks/use-cwi';

export default function RootPage() {
  const router = useRouter();
  const { isResetOpenOnMarketsPage } = useCWI();

  useEffect(() => {
    if (isResetOpenOnMarketsPage) return;

    const openOnMarketsPage = localStorage.getItem('openOnMarketsPage');
    const shouldOpenMarketsPage =
      openOnMarketsPage && JSON.parse(openOnMarketsPage);

    if (shouldOpenMarketsPage) {
      router.replace('/markets');
      setTimeout(() => {
        router.replace('/markets');
      }, 1000);
    } else {
      const lastVisitedMarket = localStorage.getItem('lastVisitedMarket');
      if (lastVisitedMarket) {
        router.replace(lastVisitedMarket);
      } else {
        router.replace('/perps/BTC');
      }
      setTimeout(() => {
        if (lastVisitedMarket) {
          router.replace(lastVisitedMarket);
        } else {
          router.replace('/perps/BTC');
        }
      }, 1000);
    }
  }, [router, isResetOpenOnMarketsPage]);

  return null;
}
