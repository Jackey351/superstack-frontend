'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';

export default function MarketsPage() {
  const router = useRouter();

  useEffect(() => {
    const lastVisited = localStorage.getItem('lastVisitedMarket');
    if (lastVisited && lastVisited.startsWith('/markets/')) {
      router.replace(lastVisited);
    } else {
      router.replace('/markets/crypto');
    }
  }, [router]);

  return null;
}
