'use client';

import SpotChart from './components/Chart/spot';
import SpotTokenInfo from './components/TokenInfo/spot';
// import SpotChangesInfo from './components/ChangesInfo/SpotChangesInfo';
import BottomTab from '../BottomTab';
import SpotDetails from './components/DetailsInfo/SpotDetails';
import TradePanel from './components/TradePanel';
import { TradingPageTab, useTradingPageContext } from './context';
import { SpotProvider } from './store/spot';
// import PositionInfo from './components/TradePanel/components/PositionInfo';
import { useIsMobile } from '@/hooks/use-mobile';
import { usePathname } from 'next/navigation';
// import { SpotTableProvider } from '../TradingTables/context/SpotTradingTablesContext';
// import SpotTradingTables from '../TradingTables/SpotTradingTables';
import { TradingViewChartProvider } from '../TradingView/TVChart/context';
import { SpotDataViewContainer } from './components/DataViewContainer/SpotDataViewContainer';
import SpotOrderBook from './components/OrderBook/SpotOrderBook';
import TradingPageContainer from './Container';
import {
  PerpsTradingTablesSource,
  TradingTablesTabs,
} from '../TradingTables/context/types';
import { atom, useAtom, useAtomValue } from 'jotai';
import { spotUniverseByPairNameAtom } from '@/context/hyperliquid/useWebDataCtxs';
import { useParsePerpsId } from '@/app/perps/hooks/useParsePerpsId';
import { useOpenOnMarketsPage } from '@/hooks/use-open-on-trading-page';
import { PerpsTableProvider } from '../TradingTables/context/PerpsTradingTablesContext';
import PerpsTradingTables from '../TradingTables/PerpsTradingTables';
import { useActiveWallet } from '@/context/wallet';

const spotTableTabAtom = atom<TradingTablesTabs>(TradingTablesTabs.Balance);

const SpotTradingPageInner = () => {
  const { tokenId: pairName } = useParsePerpsId();
  // const pathname = usePathname();
  const { isLastVisitedMarketHypercore } = useOpenOnMarketsPage();

  // const isTradingPage =
  //   [
  //     '/spot/',
  //     '/hypercore/',
  //     '/hyperevm/',
  //     !!process.env.NEXT_PUBLIC_SPECIFIC_TOKEN_SYMBOL &&
  //       `/${process.env.NEXT_PUBLIC_SPECIFIC_TOKEN_SYMBOL}`,
  //   ]
  //     .filter(Boolean)
  //     .some((p) => pathname.includes(p as string)) ||
  //   isLastVisitedMarketHypercore;

  const isHyperCore =
    usePathname().includes('hypercore') || isLastVisitedMarketHypercore;

  const { tab, setTab } = useTradingPageContext();
  const isMobile = useIsMobile();
  const [activeTableTab, setActiveTableTab] = useAtom(spotTableTabAtom);
  const spotUniverse = useAtomValue(spotUniverseByPairNameAtom);
  const universe = spotUniverse?.[pairName];
  const szDecimals = universe?.pair0.szDecimals;

  // const table = (
  //   <SpotTableProvider
  //     isHyperCore={isHyperCore}
  //     activeTab={activeTableTab}
  //     setActiveTab={setActiveTableTab}
  //   >
  //     <SpotTradingTables
  //       className={tab !== TradingPageTab.TABLE && isMobile ? 'hidden' : ''}
  //       isHyperCore={isHyperCore}
  //       isTradingPage={isTradingPage}
  //     />
  //   </SpotTableProvider>
  // );

  const { wallet } = useActiveWallet();
  const table = (
    <PerpsTableProvider
      source={PerpsTradingTablesSource.SpotTradingPage}
      activeTab={activeTableTab}
      setActiveTab={setActiveTableTab}
      walletAddress={wallet?.ethereumAddress}
    >
      <PerpsTradingTables
        className={tab !== TradingPageTab.TABLE && isMobile ? 'hidden' : ''}
      />
    </PerpsTableProvider>
  );

  const chart = (
    <TradingViewChartProvider>
      <SpotChart
        universeName={universe?.name}
        isHyperCore={isHyperCore}
        szDecimals={szDecimals}
      />
    </TradingViewChartProvider>
  );
  return (
    <TradingPageContainer
      useLongShort={false}
      mobileTabBar={
        <BottomTab
          tabs={
            [
              TradingPageTab.CHART,
              TradingPageTab.INFO,
              isHyperCore ? TradingPageTab.ORDER_BOOK : null,
              TradingPageTab.TABLE,
            ].filter(Boolean) as TradingPageTab[]
          }
          activeTab={tab}
          onChange={(tab) => setTab(tab as TradingPageTab)}
        />
      }
      mobileChart={chart}
      mobileOrderBook={isHyperCore ? <SpotOrderBook /> : null}
      mobileStatistics={null}
      mobileTokenCard={<SpotTokenInfo />}
      mobileInfo={
        <>
          {/* <SpotChangesInfo /> */}
          {/* {isWalletConnected && <PositionInfo />} */}
          <SpotDetails />
        </>
      }
      mobileTrade={<TradePanel />}
      table={table}
      mainContent={
        <>
          <SpotTokenInfo />
          {chart}
        </>
      }
      dataViewer={isHyperCore ? <SpotDataViewContainer /> : null}
      rightContent={
        <>
          <TradePanel />
          {/* <SpotChangesInfo /> */}
          <SpotDetails />
        </>
      }
    />
  );
};

const SpotTradingPage = () => {
  return (
    <SpotProvider>
      <SpotTradingPageInner />
    </SpotProvider>
  );
};

export default SpotTradingPage;
