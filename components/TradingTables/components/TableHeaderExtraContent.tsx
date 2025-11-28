import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import PauseIcon from '@/public/pause.svg';
import { useCallback, useContext } from 'react';
import { PerpsTradingTablesContext } from '../context/PerpsTradingTablesContext';
import {
  ActiveTwapType,
  PerpsTradingTablesSource,
  TradingTablesTabs,
} from '../context/types';
import TradeFilter from './TradeFilter';
import { ViewAll } from './ViewAll';
import { useTranslations } from 'next-intl';
import { SpotTradingTablesContext } from '../context/SpotTradingTablesContext';
import { usePathname } from 'next/navigation';
import { useIsSpotPage } from '@/components/TradingPage/store/spot';

const TableHeaderExtraContent = ({
  data,
  onViewAllChange,
  onExport,
  context,
}: {
  data: unknown[];
  onViewAllChange: (open: boolean) => void;
  onExport: () => void;
  context: typeof PerpsTradingTablesContext | typeof SpotTradingTablesContext;
}) => {
  const pathname = usePathname();
  const isPerps = pathname.includes('/perps/');
  const isHyperCore = pathname.includes('/hypercore/');
  const t = useTranslations();
  const { activeTab, isPaused, activeTwapType, setActiveTwapType, source } =
    useContext(context);

  const isSpotPage = useIsSpotPage();

  const handleCloseAllPositions = () => {
    if (activeTab === TradingTablesTabs.Positions) {
      window.dispatchEvent(new CustomEvent('close-all-perps-positions'));
    } else {
      window.dispatchEvent(new CustomEvent('sell-all-spot-positions'));
    }
  };

  const handleCancelAllOrders = useCallback(() => {
    if (isSpotPage) {
      window.dispatchEvent(new CustomEvent('cancel-all-spot-orders'));
    } else {
      window.dispatchEvent(new CustomEvent('cancel-all-perps-orders'));
    }
  }, [isSpotPage]);

  return (
    <div className="flex items-center gap-2">
      {(() => {
        switch (activeTab) {
          case TradingTablesTabs.Trades: {
            return (
              <>
                {isPaused && (
                  <div
                    className={`text-brand-yellow mr-3 ml-auto flex items-center gap-1 transition-opacity duration-200`}
                  >
                    <PauseIcon className="size-4" />
                    <span className="text-sm whitespace-nowrap">
                      {t('Paused')}
                    </span>
                  </div>
                )}
                <TradeFilter
                  showTypeFilter={false}
                  showTraderAddressFilter={!isPerps && !isHyperCore}
                  showMakerAddressFilter={isPerps || isHyperCore}
                  showTakerAddressFilter={isPerps || isHyperCore}
                />
              </>
            );
          }
          case TradingTablesTabs.Holders: {
            return (
              <>
                <TradeFilter
                  showTypeFilter={false}
                  showUSDAmountFilter={!isPerps}
                  showNotionalFilter={isPerps}
                  showEntryPriceFilter={isPerps}
                  showMakerAddressFilter={false}
                  showTakerAddressFilter={false}
                  showTraderAddressFilter={true}
                />
                {data && data.length > 0 ? (
                  <ViewAll
                    onViewAllChange={onViewAllChange}
                    // onExport={onExport}
                  />
                ) : null}
              </>
            );
          }
          case TradingTablesTabs.TopTraders: {
            return (
              <>
                <TradeFilter
                  showTypeFilter={false}
                  showUSDAmountFilter={!isPerps}
                  showNotionalFilter={isPerps}
                  showEntryPriceFilter={isPerps}
                  showMakerAddressFilter={false}
                  showTakerAddressFilter={false}
                  showTraderAddressFilter={true}
                />
                {data && data.length > 0 ? (
                  <ViewAll
                    onViewAllChange={onViewAllChange}
                    // onExport={onExport}
                  />
                ) : null}
              </>
            );
          }
          case TradingTablesTabs.Positions:
          case TradingTablesTabs.Balance: {
            return source !== PerpsTradingTablesSource.VaultDetail ? (
              <>
                <Button
                  variant="destructive"
                  className="block h-auto rounded-md px-1.5 py-0.5 text-xs sm:hidden"
                  onClick={handleCloseAllPositions}
                >
                  {activeTab === TradingTablesTabs.Positions
                    ? t('Close All')
                    : t('Sell All')}
                </Button>
              </>
            ) : null;
          }
          case TradingTablesTabs.OpenOrders: {
            return source !== PerpsTradingTablesSource.VaultDetail ? (
              <>
                <Button
                  variant="destructive"
                  className="block h-auto rounded-md px-1.5 py-0.5 text-xs sm:hidden"
                  onClick={handleCancelAllOrders}
                >
                  {t('Cancel All')}
                </Button>
              </>
            ) : null;
          }
          case TradingTablesTabs.OrderHistory:
          case TradingTablesTabs.TradeHistory:
          case TradingTablesTabs.FundingHistory: {
            return data && data.length > 0 ? (
              <ViewAll onViewAllChange={onViewAllChange} onExport={onExport} />
            ) : null;
          }
          case TradingTablesTabs.TWAP:
            {
              return (
                <>
                  <Button
                    variant={
                      activeTwapType === ActiveTwapType.Active
                        ? 'secondary'
                        : 'ghost'
                    }
                    className={cn(
                      'h-6 rounded-md px-2 py-0 text-xs',
                      activeTwapType !== ActiveTwapType.Active &&
                        'text-slate-500',
                    )}
                    onClick={() => setActiveTwapType(ActiveTwapType.Active)}
                  >
                    {t('Active')}
                  </Button>
                  <Button
                    variant={
                      activeTwapType === ActiveTwapType.History
                        ? 'secondary'
                        : 'ghost'
                    }
                    className={cn(
                      'h-6 rounded-md px-2 py-0 text-xs',
                      activeTwapType !== ActiveTwapType.History &&
                        'text-slate-500',
                    )}
                    onClick={() => setActiveTwapType(ActiveTwapType.History)}
                  >
                    {t('History')}
                  </Button>
                  <Button
                    variant={
                      activeTwapType === ActiveTwapType.FillHistory
                        ? 'secondary'
                        : 'ghost'
                    }
                    className={cn(
                      'h-6 rounded-md px-2 py-0 text-xs',
                      activeTwapType !== ActiveTwapType.FillHistory &&
                        'text-slate-500',
                    )}
                    onClick={() =>
                      setActiveTwapType(ActiveTwapType.FillHistory)
                    }
                  >
                    {t('Fill History')}
                  </Button>
                </>
              );
            }
            return null;
          default:
            return null;
        }
      })()}
    </div>
  );
};

export default TableHeaderExtraContent;
