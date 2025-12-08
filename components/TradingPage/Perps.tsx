import PerpsTokenInfo from './components/TokenInfo/perps';
// import PerpsChangesInfo from './components/ChangesInfo/PerpsChangesInfo';

import { TradingPageTab } from './context';
import BottomTab from '../BottomTab';
import PerpsTradingTables from '../TradingTables/PerpsTradingTables';
import { PerpsTableProvider } from '../TradingTables/context/PerpsTradingTablesContext';
import { PerpsDataViewContainer } from './components/DataViewContainer/PerpsDataViewContainer';
import PerpsDetails from './components/DetailsInfo/PerpsDetails';
import PerpsOrderBook from './components/OrderBook/PerpsOrderBook';
import TradePanel from './components/TradePanel';
import PerpsChart from './components/Chart/perps';
import { PerpsProvider } from './store/perps';
import { Statistics } from './components/Statistics';
import { TradingViewChartProvider } from '../TradingView/TVChart/context';
import TradingPageContainer from './Container';
import { useTradingPageContext } from './context';
import { useIsMobile } from '@/hooks/use-mobile';
import { atom, useAtom } from 'jotai';
import {
  PerpsTradingTablesSource,
  TradingTablesTabs,
} from '../TradingTables/context/types';
import { useActiveWallet } from '@/context/wallet';

export const tradingPerpsTableTabAtom = atom<TradingTablesTabs>(
  TradingTablesTabs.Positions,
);

const PerpsTradingPage = () => {
  const { wallet } = useActiveWallet();
  const isMobile = useIsMobile();
  const { tab, setTab } = useTradingPageContext();
  const [activeTableTab, setActiveTableTab] = useAtom(tradingPerpsTableTabAtom);

  const chart = (
    <TradingViewChartProvider>
      <PerpsChart />
    </TradingViewChartProvider>
  );

  const table = (
    <PerpsTableProvider
      source={PerpsTradingTablesSource.TradingPage}
      activeTab={activeTableTab}
      setActiveTab={setActiveTableTab}
      walletAddress={wallet?.ethereumAddress}
    >
      <PerpsTradingTables
        className={tab !== TradingPageTab.TABLE && isMobile ? 'hidden' : ''}
      />
    </PerpsTableProvider>
  );

  return (
    <PerpsProvider>
      <TradingPageContainer
        useLongShort
        mobileTabBar={
          <BottomTab
            tabs={[
              TradingPageTab.CHART,
              TradingPageTab.INFO,
              TradingPageTab.ORDER_BOOK,
              TradingPageTab.STATISTICS,
              TradingPageTab.TABLE,
            ]}
            activeTab={tab}
            onChange={(tab) => setTab(tab as TradingPageTab)}
          />
        }
        mobileChart={chart}
        mobileOrderBook={<PerpsOrderBook />}
        mobileStatistics={<Statistics />}
        mobileTokenCard={<PerpsTokenInfo />}
        mobileInfo={
          <>
            {/* <PerpsChangesInfo /> */}
            <PerpsDetails />
          </>
        }
        mobileTrade={<TradePanel />}
        table={table}
        mainContent={
          <>
            <PerpsTokenInfo />
            {chart}
          </>
        }
        dataViewer={<PerpsDataViewContainer />}
        rightContent={
          <>
            <TradePanel />
            {/* <PerpsChangesInfo /> */}
            <PerpsDetails />
          </>
        }
      />
    </PerpsProvider>
  );
};

export default PerpsTradingPage;
