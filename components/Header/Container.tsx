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
import { useGeoBlocking } from '@/context/geoblocking';
import { GeoBlockedDialog } from '../GeoBlockedDialog';
import { useActiveWallet as useCliqueWalletActiveWallet } from 'superstack-wallet-sdk';
import { useWalletConnectContext } from '../WalletConnect/context';
import { useCWI } from '@/hooks/use-cwi';
import { KEYBOARD_SHORTCUTS, matchesShortcut } from '@/lib/keyboard-shortcuts';
import { useHeaderContext } from './context';

const HeaderContainer = () => {
  const query = useSearchParams();
  const { watchlistOpen, setWatchlistOpen } = useHeaderContext();

  // ⌘E to toggle tracker/watchlist
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (matchesShortcut(event, KEYBOARD_SHORTCUTS.TRACKER)) {
        event.preventDefault();
        setWatchlistOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [setWatchlistOpen]);
  const { wallet } = useActiveWallet();
  const { wallet: cliqueWallet } = useCliqueWalletActiveWallet();
  const { isOpen } = useWalletConnectContext();
  const isWalletConnected = !!cliqueWallet?.address && !isOpen;
  const isMobile = useIsMobile();
  const [isExported] = useIsExported();
  const { geoBlocked } = useGeoBlocking();
  const { setIsResetOpenOnTradingPage } = useCWI();

  if (query.get('hideHeader') === 'true') {
    return null;
  }

  return (
    <>
      <div className="h-16 w-screen" />
      <header className="border-dark-900 fixed top-0 right-0 left-0 z-1 flex h-16 w-screen items-center justify-between px-4">
        <div className="xs:gap-4 flex items-center gap-2 md:gap-7 md:pl-1">
          {isMobile && <MobileDrawer />}
          <Link
            href={wallet?.isHyperliquidVaultEthereumAddress ? '/perps' : '/'}
            className="hidden sm:block"
            onClick={() => {
              setIsResetOpenOnTradingPage(true);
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
                    className="flex size-9 flex-1 flex-col items-center justify-center rounded-md px-0 py-0 md:size-8"
                    asChild
                  >
                    <div className="flex size-7 items-center justify-center p-0">
                      <ArrowUpDown className="size-5 text-slate-50" />
                    </div>
                  </Button>
                }
              />
            )}

          {!geoBlocked && !isWalletConnected && <WalletConnect />}
          <GeoBlockedDialog open={geoBlocked} />
          <LanguageMenu />
          {isWalletConnected && <ActiveWallet className="" />}
        </div>
      </header>
      <WatchlistModal open={watchlistOpen} onOpenChange={setWatchlistOpen} />
    </>
  );
};

export default HeaderContainer;
