'use client';

import React, { useEffect } from 'react';
import Superstack from '@/public/superstack.svg';
import ActiveWallet from '../ActiveWallet';
import SearchModal from '../Search';
import MobileDrawer from './MobileDrawer';
import Nav from './Nav';
import Link from 'next/link';
import WalletConnect from '../WalletConnect';
import { useActiveWallet } from '@/context/wallet';
import DepositButton from '../ActiveWallet/components/DepositButton';
import WatchlistModal from '../WatchList/WatchlistModal';
import ArrowUpDown from '@/public/ArrowUpDown.svg';
import { useIsMobile } from '@/hooks/use-mobile';
import SwapModal from '../SwapModal';
import { Button } from '../ui/button';
import { useIsExported } from '@/context/exported';
import { useSearchParams } from 'next/navigation';
import LanguageMenu from '../LanguageMenu';
// import { useGeoBlocking } from '@/context/geoblocking';
// import { GeoBlockedDialog } from '../GeoBlockedDialog';
import { useWalletConnectContext } from '../WalletConnect/context';
import { useCWI } from '@/hooks/use-cwi';
import { KEYBOARD_SHORTCUTS, matchesShortcut } from '@/lib/keyboard-shortcuts';
import { useTrackerContext } from '@/context/tracker';
import { useAtomValue } from 'jotai';
import { marketsPathAtom } from '@/app/markets/crypto';
import { UNIFIED_BANNER_HEIGHT } from '@/components/UnifiedModeBanner';
import { useCrossMargin } from '@/context/crossMargin';
import { AccountMode } from 'superstack-wallet-sdk';

const HeaderContainer = () => {
  const query = useSearchParams();
  const { trackerOpen, setTrackerOpen } = useTrackerContext();
  const marketsPath = useAtomValue(marketsPathAtom);
  const { accountMode } = useCrossMargin();

  // ⌘E to toggle tracker/watchlist
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (matchesShortcut(event, KEYBOARD_SHORTCUTS.TRACKER)) {
        event.preventDefault();
        setTrackerOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [setTrackerOpen]);
  const { wallet } = useActiveWallet();
  const { isOpen } = useWalletConnectContext();
  const isWalletConnected = !!wallet?.solanaAddress && !isOpen;
  const isMobile = useIsMobile();
  const [isExported] = useIsExported();
  // const { geoBlocked } = useGeoBlocking();
  const { setIsResetOpenOnMarketsPage } = useCWI();

  if (query.get('hideHeader') === 'true') {
    return null;
  }

  const headerTopOffset =
    accountMode === AccountMode.Unified ? UNIFIED_BANNER_HEIGHT : 0;

  return (
    <>
      <div className="h-16 w-screen" />
      <header
        className="fixed right-0 left-0 z-1 flex h-16 w-screen items-center justify-between px-4"
        style={{ top: headerTopOffset }}
      >
        <div className="xs:gap-4 flex items-center gap-2 md:gap-7 md:pl-1">
          {isMobile && <MobileDrawer />}
          <Link
            href={
              wallet?.isHyperliquidVaultEthereumAddress ? '/perps' : marketsPath
            }
            className="hidden sm:block"
            onClick={() => {
              setIsResetOpenOnMarketsPage(true);
            }}
          >
            <Superstack className="h-[13px] w-auto lg:ml-1" />
          </Link>
          {!isMobile && <Nav className="hidden md:flex" />}
        </div>

        <div className="absolute right-2 flex items-center space-x-3 md:right-4">
          <SearchModal />

          {isWalletConnected && wallet?.isHyperliquidMainEthereumAddress && (
            <DepositButton />
          )}
          {!isExported &&
            isWalletConnected &&
            !wallet?.isHyperliquidVaultEthereumAddress && (
              <SwapModal
                trigger={
                  <Button
                    variant="secondary"
                    className="flex size-9 flex-1 flex-col items-center justify-center rounded-lg px-0 py-0 md:size-8"
                    asChild
                  >
                    <div className="flex size-7 items-center justify-center p-0">
                      <ArrowUpDown className="size-5 text-slate-50" />
                    </div>
                  </Button>
                }
              />
            )}

          {!isWalletConnected && <WalletConnect />}
          {/* <GeoBlockedDialog open={geoBlocked} /> */}
          <LanguageMenu />
          {isWalletConnected && <ActiveWallet className="" />}
        </div>
      </header>
      <WatchlistModal open={trackerOpen} onOpenChange={setTrackerOpen} />
    </>
  );
};

export default HeaderContainer;
