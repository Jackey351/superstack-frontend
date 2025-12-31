import { portfolioTabAtom } from '@/app/portfolio/components/PortfolioPage';
import { cn } from '@/lib/utils';
import { useActiveWallet } from '@/context/wallet';
import { useAtomValue } from 'jotai';
import { useTranslations } from 'next-intl';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { FC, useCallback, useMemo, useState } from 'react';
import { useIsMobile } from '@/hooks/use-mobile';
import { useTrackerContext } from '@/context/tracker';
import { ChevronDown } from 'lucide-react';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import { useCWI } from '@/hooks/use-cwi';
import { useOpenOnMarketsPage } from '@/hooks/use-open-on-trading-page';

interface NavItem {
  name: string;
  href?: string;
  query?: Record<string, string>;
  highlightWhenExactMatch?: boolean;
  visible: boolean;
  onClick?: () => void;
  authRequired: boolean;
  external?: boolean;
  badge?: string;
}

const Nav: FC<{
  onLinkClick?: () => void;
  className?: string;
}> = ({ onLinkClick, className }) => {
  const pathname = usePathname();
  const { isOpenOnMarketsPage, lastVisitedMarket } = useOpenOnMarketsPage();
  const { wallet, connect } = useActiveWallet();
  const t = useTranslations();
  const [dropdownNavOpen, setDropdownNavOpen] = useState(false);
  const { setTrackerOpen } = useTrackerContext();
  const isMobile = useIsMobile();
  const { isResetOpenOnMarketsPage, setIsResetOpenOnMarketsPage } = useCWI();
  const portfolioTab = useAtomValue(portfolioTabAtom);
  const linkClassName =
    'text-left text-slate-500 transition-colors duration-200 hover:text-slate-50 cursor-pointer';

  const navItems = useMemo<NavItem[]>(() => {
    return [
      {
        name: t('Crypto'),
        href: '/',
        visible: !wallet || !wallet?.isHyperliquidVaultEthereumAddress,
        authRequired: false,
        highlightWhenExactMatch: true,
      },
      {
        name: t('Stocks'),
        href: '/stocks',
        visible: !wallet || !wallet?.isHyperliquidVaultEthereumAddress,
        authRequired: false,
        highlightWhenExactMatch: true,
      },
      {
        name: t('Commodities'),
        href: '/commodities',
        visible: !wallet || !wallet?.isHyperliquidVaultEthereumAddress,
        authRequired: false,
        highlightWhenExactMatch: true,
      },
      {
        name: t('Forex'),
        href: '/forex',
        visible: !wallet || !wallet?.isHyperliquidVaultEthereumAddress,
        authRequired: false,
        highlightWhenExactMatch: true,
      },
      {
        name: t('balance_page_title'),
        href: `/portfolio`,
        query: {
          tab: portfolioTab,
        },
        visible: true,
        authRequired: true,
      },
      {
        name: t('Margin'),
        href: '/margin',
        visible: !wallet || !!wallet?.isHyperliquidMainEthereumAddress,
        authRequired: false,
        badge: 'New',
      },
      {
        name: t('Vaults'),
        href: '/vaults',
        visible: !wallet || !!wallet?.isHyperliquidMainEthereumAddress,
        authRequired: false,
      },
      {
        name: t('Tracker'),
        visible: isMobile,
        authRequired: true,
        onClick: () => {
          setTrackerOpen(true);
        },
      },
      {
        name: t('Referral'),
        href: '/rewards',
        visible: !wallet || !!wallet?.isHyperliquidMainEthereumAddress,
        authRequired: true,
      },
      // {
      //   name: t('Points'),
      //   href: '/points',
      //   visible: !wallet || !!wallet?.isHyperliquidMainEthereumAddress,
      //   authRequired: true,
      // },
    ];
  }, [isMobile, portfolioTab, setTrackerOpen, t, wallet]);
  const dropdownNavItems = useMemo<NavItem[]>(() => {
    return [
      {
        name: t('Sub Accounts'),
        href: '/subaccounts',
        visible: !wallet || !!wallet?.isHyperliquidMainEthereumAddress,
        authRequired: true,
      },
      // {
      //   name: t('API'),
      //   href: '/api',
      //   visible: !wallet || !!wallet?.isHyperliquidMainEthereumAddress,
      //   authRequired: false,
      // },
      {
        name: t('Docs'),
        href: 'https://docs.superstack.xyz/',
        visible: true,
        authRequired: false,
        external: true,
      },
      {
        name: t('Announcements'),
        href: '/announcements',
        visible: true,
        authRequired: false,
      },
    ];
  }, [t, wallet]);

  const handleLinkClick = useCallback(
    (authRequired: boolean, onClick?: () => void, href?: string) =>
      (e: React.MouseEvent) => {
        if (authRequired && !wallet?.solanaAddress) {
          e.preventDefault();
          connect();
          return;
        }
        onLinkClick?.();
        onClick?.();
        setDropdownNavOpen(false);
        if (href === '/') {
          setIsResetOpenOnMarketsPage(true);
        }
      },
    [onLinkClick, connect, wallet?.solanaAddress, setIsResetOpenOnMarketsPage],
  );
  const renderNavItem = useCallback(
    (item: NavItem, className?: string) => {
      if (item.href) {
        if (item.external) {
          return (
            <a
              key={item.name}
              href={item.href}
              target="_blank"
              rel="noopener noreferrer"
              className={cn(linkClassName, className)}
              onClick={handleLinkClick(item.authRequired, item.onClick)}
            >
              {item.name}
            </a>
          );
        }

        return (
          <Link
            key={item.name}
            href={
              item.href +
              (item.query
                ? `?${new URLSearchParams(item.query).toString()}`
                : '')
            }
            className={cn(
              linkClassName,
              (pathname === '/' && !isOpenOnMarketsPage
                ? lastVisitedMarket?.includes(item.href)
                : pathname.includes(item.href)) &&
                (item.highlightWhenExactMatch
                  ? (pathname === '/' &&
                    !isOpenOnMarketsPage &&
                    !isResetOpenOnMarketsPage
                      ? lastVisitedMarket
                      : pathname) === item.href
                  : true) &&
                'text-slate-50',
              className,
            )}
            prefetch
            onClick={handleLinkClick(
              item.authRequired,
              item.onClick,
              item.href,
            )}
          >
            {item.name}
            {item.badge && (
              <span className="relative ml-1.5 inline-block -translate-y-0.25 rounded border border-[#35F7FE]/2 bg-[#35F7FE]/12 px-1.5 py-0 text-xs text-[#35F7FE]/90">
                {item.badge}
              </span>
            )}
          </Link>
        );
      }
      return (
        <button
          key={item.name}
          className={cn(linkClassName, className)}
          onClick={handleLinkClick(item.authRequired, item.onClick)}
        >
          {item.name}
        </button>
      );
    },
    [
      handleLinkClick,
      isOpenOnMarketsPage,
      isResetOpenOnMarketsPage,
      lastVisitedMarket,
      pathname,
    ],
  );

  return (
    <nav
      className={cn(
        'flex flex-col gap-6 text-lg',
        className,
        !isMobile && 'flex-row text-base',
      )}
    >
      {[...navItems, ...(isMobile ? dropdownNavItems : [])]
        .filter((item) => item.visible)
        .map((item) => renderNavItem(item))}
      {!isMobile && (
        <Popover open={dropdownNavOpen} onOpenChange={setDropdownNavOpen}>
          <PopoverTrigger asChild>
            <button className={cn(linkClassName, 'flex items-center gap-1')}>
              {t('More')}
              <ChevronDown
                className={cn(
                  'size-4 transition-transform duration-200',
                  dropdownNavOpen && 'rotate-180',
                )}
              />
            </button>
          </PopoverTrigger>
          <PopoverContent className="border-white-200 w-35 p-0">
            <div className="flex flex-col gap-0">
              {dropdownNavItems
                .filter((item) => item.visible)
                .map((item) =>
                  renderNavItem(
                    item,
                    'px-3 py-2.5 hover:bg-white/4 text-base font-normal w-35',
                  ),
                )}
            </div>
          </PopoverContent>
        </Popover>
      )}
    </nav>
  );
};

export default Nav;
