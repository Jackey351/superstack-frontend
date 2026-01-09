'use client';

import { useEffect, useRef } from 'react';
import { usePathname, useSearchParams, useRouter } from 'next/navigation';
import { useAtom, useSetAtom } from 'jotai';
import { reflinkCodeAtom } from '@/context/referral';
import { marketsPathAtom } from '@/app/markets/crypto';

export default function RouteQueryInjector() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const router = useRouter();
  const handlingRef = useRef(false);
  const [reflinkCode, setReflinkCode] = useAtom(reflinkCodeAtom);
  const setMarketsPath = useSetAtom(marketsPathAtom);
  // const [, setIsNoRendering] = useAtom(isNoRenderingAtom);

  const isInitialMount = useRef(true);
  // const { isSettingOpenOnMarketsPage } = useCWI();

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const params = new URLSearchParams(window.location.search);
    const refFromUrl = params.get('ref');
    if (refFromUrl) {
      if (!reflinkCode || reflinkCode !== refFromUrl) {
        setReflinkCode(refFromUrl);
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // useEffect(() => {
  //   if (pathname === '/' && !isSettingOpenOnMarketsPage) {
  //     const openOnMarketsPage = localStorage.getItem('openOnMarketsPage');
  //     if (openOnMarketsPage && JSON.parse(openOnMarketsPage)) {
  //       const lastVisitedMarket = localStorage.getItem('lastVisitedMarket');
  //       if (lastVisitedMarket) {
  //         router.prefetch(lastVisitedMarket);
  //         router.push(lastVisitedMarket);
  //       } else {
  //         router.prefetch('/perps/BTC');
  //         router.push('/perps/BTC');
  //       }
  //     } else {
  //       setIsNoRendering(false);
  //     }
  //   } else {
  //     setIsNoRendering(false);
  //   }
  //   // eslint-disable-next-line react-hooks/exhaustive-deps
  // }, [router, isSettingOpenOnMarketsPage, setIsNoRendering]);

  // useEffect(() => {
  //   const lastVisitedMarket = localStorage.getItem('lastVisitedMarket');
  //   if (pathname === lastVisitedMarket || pathname === '/perps/BTC') {
  //     setIsNoRendering(false);
  //   }
  // }, [pathname, setIsNoRendering]);

  useEffect(() => {
    if (
      pathname.startsWith('/hypercore/') ||
      pathname.startsWith('/spot/') ||
      pathname.startsWith('/perps/')
    ) {
      localStorage.setItem('lastVisitedMarket', pathname);
    }
    if (pathname.startsWith('/markets/')) {
      localStorage.setItem('lastVisitedMarketsTable', pathname);
      setMarketsPath(pathname);
    }
  }, [pathname, setMarketsPath]);

  useEffect(() => {
    if (!reflinkCode) {
      if (isInitialMount.current) isInitialMount.current = false;
      return;
    }
    if (!pathname || !pathname.startsWith('/') || pathname.includes('.')) {
      if (isInitialMount.current) isInitialMount.current = false;
      return;
    }
    if (isInitialMount.current) {
      isInitialMount.current = false;
      return;
    }
    if (pathname === '/ref' || pathname.startsWith('/ref/')) return;
    if (searchParams?.has('ref')) return;
    if (handlingRef.current) {
      handlingRef.current = false;
      return;
    }
    try {
      const params = new URLSearchParams(
        Array.from(searchParams?.entries() ?? []),
      );
      params.set('ref', reflinkCode);
      const qs = params.toString();
      const hash =
        typeof window !== 'undefined' ? window.location.hash || '' : '';
      const newUrl = qs ? `${pathname}?${qs}${hash}` : `${pathname}${hash}`;
      handlingRef.current = true;
      router.replace(newUrl);
      setTimeout(() => {
        handlingRef.current = false;
      }, 150);
    } catch (_err) {
      handlingRef.current = false;
    }
  }, [pathname, searchParams, router, reflinkCode, setReflinkCode]);

  return null;
}
