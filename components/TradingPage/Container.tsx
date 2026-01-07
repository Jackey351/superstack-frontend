import {
  ResizableHandle,
  ResizablePanel,
  ResizablePanelGroup,
} from '@/components/ui/resizable';
import { useIsMobile } from '@/hooks/use-mobile';
import { useTranslations } from 'next-intl';
import { FC, ReactNode, useEffect, useState } from 'react';
import { useTradingPageContext } from './context';
import { Button } from '../ui/button';
import { TradingPageTab } from './context';
import { TradeSide, TradeIntent } from '@/services/OrderService/types';
import { cn } from '@/lib/utils';

const RIGHT_PANEL_ID = 'perps-trading-page-resizable-right-panel';
const LEFT_PANEL_ID = 'perps-trading-page-resizable-left-panel';
const STORAGE_KEY = 'perps-right-panel-width-px';

const TradingPageContainer: FC<{
  useLongShort: boolean;
  mobileTabBar: ReactNode;
  mobileChart: ReactNode;
  mobileOrderBook: ReactNode;
  mobileStatistics: ReactNode;
  mobileInfo: ReactNode;
  mobileTrade: ReactNode;
  mobileTokenCard: ReactNode;
  table: ReactNode;
  mainContent: ReactNode;
  dataViewer: ReactNode;
  rightContent: ReactNode;
}> = ({
  useLongShort,
  mobileTabBar,
  mobileChart,
  mobileOrderBook,
  mobileStatistics,
  mobileInfo,
  mobileTrade,
  mobileTokenCard,
  table,
  mainContent,
  dataViewer,
  rightContent,
}) => {
  const isMobile = useIsMobile();
  const { tab, setTab, setDefaultTradeSide, setTradeAction } =
    useTradingPageContext();
  const t = useTranslations();
  const [isSmallScreen, setIsSmallScreen] = useState(
    typeof window !== 'undefined' && window.innerWidth < 1024,
  );

  const [fixedPx, setFixedPx] = useState<number | null>(() => {
    return typeof window !== 'undefined'
      ? Number(localStorage.getItem(STORAGE_KEY))
      : 300;
  });
  const [screenWidth, setScreenWidth] = useState<number>(window.innerWidth);

  useEffect(() => {
    function onResize() {
      if (window.innerWidth < 1024) {
        setIsSmallScreen(true);
        return;
      }
      setScreenWidth(window.innerWidth);
      if (!fixedPx) return;
      const rightEl = document.getElementById(RIGHT_PANEL_ID);
      const leftEl = document.getElementById(LEFT_PANEL_ID);
      const rightProportion = Number(
        ((fixedPx / window.innerWidth) * 100).toFixed(3),
      );
      if (rightEl) {
        // el.style.width = `${fixedPx}px`;
        rightEl.style.flex = `${rightProportion} 1 0px`;
      }
      if (leftEl) {
        // el.style.width = `${fixedPx}px`;
        leftEl.style.flex = `${100 - rightProportion} 1 0px`;
      }
    }
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, [fixedPx]);

  const handleResizeEnd = () => {
    if (isSmallScreen) {
      setIsSmallScreen(false);
      return;
    }
    setTimeout(() => {
      const el = document.getElementById(RIGHT_PANEL_ID);
      if (el) {
        const px = el.getBoundingClientRect().width;
        localStorage.setItem(STORAGE_KEY, String(px));
        setFixedPx(px);
      }
    }, 0);
  };

  if (isMobile) {
    const content = (
      <div className="flex h-full w-full max-w-screen flex-1 flex-col overflow-hidden">
        <div className="flex w-full flex-1 flex-col overflow-hidden">
          <div
            className={cn(
              'flex w-full flex-col overflow-y-auto px-3 pb-2 sm:pb-0 md:px-0',
              tab !== TradingPageTab.CHART && 'flex-1',
            )}
          >
            {tab === TradingPageTab.INFO && mobileInfo}
            {tab === TradingPageTab.CHART && (
              <>
                {mobileTokenCard}
                <div className="min-h-[600px] pt-2">{mobileChart}</div>
              </>
            )}
            {tab === TradingPageTab.ORDER_BOOK && mobileOrderBook}
            {tab === TradingPageTab.STATISTICS && mobileStatistics}
            {table}
            {tab === TradingPageTab.BUY && mobileTrade}
          </div>
        </div>
        {tab === TradingPageTab.CHART && (
          <div className="mt-auto flex shrink-0 items-center">
            <Button
              variant="buy"
              className="h-12 flex-1 rounded-none text-base"
              onClick={() => {
                setDefaultTradeSide('buy');
                setTradeAction({
                  side: TradeSide.Long,
                  intent: TradeIntent.Open,
                });
                setTab(TradingPageTab.BUY);
              }}
            >
              {useLongShort ? t('Long') : t('Buy')}
            </Button>
            <Button
              variant="sell"
              className="h-12 flex-1 rounded-none text-base"
              onClick={() => {
                setDefaultTradeSide('sell');
                if (useLongShort) {
                  setTradeAction({
                    side: TradeSide.Short,
                    intent: TradeIntent.Open,
                  });
                } else {
                  setTradeAction({
                    side: TradeSide.Long,
                    intent: TradeIntent.Close,
                  });
                }

                setTab(TradingPageTab.BUY);
              }}
            >
              {useLongShort ? t('Short') : t('Sell')}
            </Button>
          </div>
        )}
        {mobileTabBar}
      </div>
    );

    return content;
  }

  const leftContent = (
    <ResizablePanelGroup
      direction="vertical"
      id="perps-trading-page-resizable-left-group"
      autoSaveId="perps-trading-page-resizable"
      className="gap-2"
    >
      <ResizablePanel
        className="flex pl-2"
        minSize={3}
        defaultSize={80}
        id="perps-trading-page-resizable-left-top-panel"
      >
        <div className="mr-2 flex flex-[1] flex-col gap-1.5 overflow-hidden">
          {mainContent}
        </div>
        {dataViewer}
      </ResizablePanel>
      <ResizableHandle withHandle />
      <ResizablePanel
        minSize={3}
        defaultSize={20}
        id="perps-trading-page-resizable-left-bottom-panel"
        className="px-2"
      >
        {table}
      </ResizablePanel>
    </ResizablePanelGroup>
  );
  const content = (
    <ResizablePanelGroup
      direction="horizontal"
      id="perps-trading-page-resizable-group"
      autoSaveId="perps-trading-page-resizable"
      className="gap-20"
    >
      <div className="flex h-full w-full max-w-screen flex-1 overflow-x-hidden">
        <ResizablePanel className="flex" id={LEFT_PANEL_ID}>
          <div className="flex h-auto w-auto flex-[1] flex-col overflow-hidden">
            {leftContent}
          </div>
        </ResizablePanel>
        <ResizableHandle withHandle onResizeEnd={handleResizeEnd} />
        <ResizablePanel
          maxSize={Number(((600 / screenWidth) * 100).toFixed())}
          defaultSize={10}
          id={RIGHT_PANEL_ID}
          className="w-[320px] min-w-[300px] pl-2"
        >
          <div className="border-white-200 bg-card-gradient mr-2 flex h-full flex-[0_0_333px] flex-col overflow-x-hidden overflow-y-auto rounded-xl border">
            {rightContent}
          </div>
        </ResizablePanel>
      </div>
    </ResizablePanelGroup>
  );

  return content;
};

export default TradingPageContainer;
