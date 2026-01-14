import DisplayNumber from '@/components/DisplayNumber';
import PerpsTokenCard from '@/components/PerpsTokenCard';
import { isSearchOpenAtom } from '@/components/Search';
import { DefaultSkeleton } from '@/components/Skeleton/DefaultSkeleton';
import { MarketSkeleton } from '@/components/Skeleton/MarketSkeleton';
import TokenShare from '@/components/TokenShare';
import { PerpsContext } from '@/components/TradingPage/store/perps';
import { Button } from '@/components/ui/button';
import { formatPerpsPriceFixed } from '@/lib/perpsPriceFormatter';
import Share2Icon from '@/public/share2.svg';
import { useSetAtom } from 'jotai';
import { useTranslations } from 'next-intl';
import numeral from 'numeral';
import { useContext, useEffect } from 'react';
import Countdown from 'react-countdown';
import { toast } from 'sonner';
import { usePerpsTokenInfo } from '@/components/TradingPage/store/perps/usePerpsTokenInfo';
import MarketSelect from './MarketSelect';
import { cn } from '@/lib/utils';

const PerpsTokenInfo = () => {
  const t = useTranslations();
  const { assetCtxs, universe } = usePerpsTokenInfo();
  const { fundingHistory } = useContext(PerpsContext);
  const setIsSearchOpen = useSetAtom(isSearchOpenAtom);

  useEffect(() => {
    if (universe && assetCtxs) {
      const title = `${universe?.displaySymbol} $${formatPerpsPriceFixed(
        assetCtxs.midPx ?? assetCtxs.markPx ?? assetCtxs.oraclePx,
        universe?.szDecimals,
      )} | SUPERSTACK`;
      document.title = title;
      document
        .querySelector('meta[name="og:title"]')
        ?.setAttribute('content', title);
      document
        .querySelector('meta[name="twitter:title"]')
        ?.setAttribute('content', title);
    }
  }, [universe, assetCtxs]);

  return (
    <div className="border-white-200 bg-card-gradient flex shrink-0 flex-col items-start justify-start overflow-hidden rounded-xl border px-3 md:h-14 md:flex-[0_0_56px] md:flex-row md:items-center md:justify-between md:gap-7">
      <div className="flex w-full items-center justify-between gap-2 py-3 md:w-auto md:border-b md:border-none md:py-0">
        {universe?.name && universe.maxLeverage !== undefined ? (
          <div>
            <PerpsTokenCard
              showDropdownIcon={true}
              name={universe.name}
              displaySymbol={universe.displaySymbol}
              maxLeverage={universe.maxLeverage}
              onClick={() => {
                setIsSearchOpen(true);
              }}
            />
          </div>
        ) : (
          <div className="flex items-center gap-3">
            <div className="animate-shimmer aspect-square size-3 flex-shrink-0 rounded-full bg-gradient-to-r from-[#5E5E5E] via-[#C4C4C4] to-[#5E5E5E] bg-[length:200%_100%] opacity-15" />
            <MarketSkeleton
              className="h-8 w-30 gap-3.5"
              avatarClassName="size-8"
              isSecondRowHidden={true}
              rightContainerClassName="h-5"
              firstRowClassName="h-5"
            />
          </div>
        )}
        <div className="flex flex-row items-center gap-2">
          <MarketSelect className="inline-flex md:hidden" />
          <Button
            onClick={() => {
              navigator.clipboard.writeText(window.location.href);
              toast.success(t('Link copied successfully'));
            }}
            variant="blue"
            size="icon"
            className="h-8 w-8 md:hidden"
          >
            <Share2Icon className="size-4" />
          </Button>
        </div>
      </div>

      <div className="mb-2 flex w-full items-center justify-start overflow-hidden md:mb-0 md:justify-end md:gap-7">
        <div
          className="hide-scrollbar flex max-w-full flex-1 items-center justify-start gap-7 overflow-x-auto"
          onWheel={(e) => {
            if (e.deltaY !== 0) {
              e.stopPropagation();
              e.currentTarget.scrollLeft += e.deltaY;
              e.preventDefault();
            }
          }}
        >
          <div
            className={cn('flex flex-col items-start', !assetCtxs && 'gap-1')}
          >
            <span className="text-xs whitespace-nowrap text-slate-400">
              {t('Mark')}
            </span>
            {assetCtxs ? (
              <span className="font-mono text-sm">
                ${formatPerpsPriceFixed(assetCtxs.markPx, universe?.szDecimals)}
              </span>
            ) : (
              <DefaultSkeleton />
            )}
          </div>
          <div
            className={cn('flex flex-col items-start', !assetCtxs && 'gap-1')}
          >
            <span className="text-xs whitespace-nowrap text-slate-400">
              {t('orcale_price_abbr')}
            </span>
            {assetCtxs ? (
              <span className="font-mono text-sm">
                $
                {formatPerpsPriceFixed(
                  assetCtxs.oraclePx,
                  universe?.szDecimals,
                )}
              </span>
            ) : (
              <DefaultSkeleton />
            )}
          </div>
          <div
            className={cn('flex flex-col items-start', !assetCtxs && 'gap-1')}
          >
            <span className="text-xs whitespace-nowrap text-slate-400">
              {t('24h Volume')}
            </span>
            {assetCtxs ? (
              <DisplayNumber
                customFormat="0,0.00"
                prefix="$"
                amount={assetCtxs.dayNtlVlm}
                className="font-mono text-sm"
              />
            ) : (
              <DefaultSkeleton />
            )}
          </div>
          <div
            className={cn('flex flex-col items-start', !assetCtxs && 'gap-1')}
          >
            <span className="text-xs whitespace-nowrap text-slate-400">
              {t('Open Interest')}
            </span>
            {assetCtxs ? (
              <DisplayNumber
                customFormat="$0,0.00"
                amount={
                  Number(assetCtxs.openInterest) * Number(assetCtxs.oraclePx)
                }
                className="font-mono text-sm"
              />
            ) : (
              <DefaultSkeleton />
            )}
          </div>
          <div
            className={cn('flex flex-col items-start', !assetCtxs && 'gap-1')}
          >
            <span className="text-xs whitespace-nowrap text-slate-400">
              {t('Funding/Countdown')}
            </span>
            <div className="flex items-center gap-2">
              {assetCtxs && fundingHistory.length > 0 ? (
                <span className="font-mono text-sm whitespace-nowrap text-green-500">
                  {numeral(assetCtxs.funding ?? 0).format('0.00000%')}{' '}
                  {fundingHistory.length > 0 && (
                    <Countdown
                      date={
                        fundingHistory[fundingHistory.length - 1].time +
                        1000 * 60 * 60
                      }
                      renderer={({
                        formatted: { hours, minutes, seconds },
                      }) => {
                        return (
                          <span className="text-sm text-slate-400">
                            {hours}:{minutes}:{seconds}
                          </span>
                        );
                      }}
                    />
                  )}
                </span>
              ) : (
                <DefaultSkeleton />
              )}
            </div>
          </div>
        </div>
        <div className="flex flex-row items-center gap-2">
          <MarketSelect className="hidden md:inline-flex" />
          <TokenShare
            type="perp"
            trigger={
              <Button
                variant="blue"
                size="icon"
                className="hidden h-8 w-8 md:inline-flex"
              >
                <Share2Icon className="size-4" />
              </Button>
            }
          />
        </div>
      </div>
    </div>
  );
};

export default PerpsTokenInfo;
