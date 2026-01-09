import { PerpsDatefeed } from '@/components/TradingView/datafeed/PerpsDatafeed';
import { useEffect, useMemo } from 'react';
import { useSelectedMarket } from '@/components/TradingPage/store/perps/useSelectedMarket';
import BaseTVChart from './TVChart/BaseTVChart';
import { useTradingViewChartContext } from './TVChart/context';
import { useMonitoringPositionAndOpenOrders } from './hooks/monitoringPositionAndOpenOrders';
import { useParsePerpsId } from '@/app/perps/hooks/useParsePerpsId';
import { useHyperliquidMarketData } from '@/hooks/use-hyperliquid-market-data';

const PerpsTVChart = () => {
  const { tokenId } = useParsePerpsId();
  const { selectedMarket } = useSelectedMarket();
  const { setDatafeed, datafeed } = useTradingViewChartContext();
  const { perpsMarketData } = useHyperliquidMarketData();
  const sizeDecimals = useMemo(() => {
    const perps = perpsMarketData.find(
      (i) => i.name === decodeURIComponent(tokenId),
    );
    return perps?.szDecimals;
  }, [tokenId, perpsMarketData]);

  useEffect(() => {
    if (typeof sizeDecimals !== 'number') {
      return;
    }
    const perpsDatafeed = new PerpsDatefeed({
      tokenId: decodeURIComponent(tokenId),
      displaySymbol: tokenId.includes(':') ? tokenId.split(':')[1] : tokenId,
      marketName: selectedMarket,
      type: 'perp',
      sizeDecimals,
    });
    setDatafeed(perpsDatafeed);
  }, [selectedMarket, setDatafeed, tokenId, sizeDecimals]);

  useMonitoringPositionAndOpenOrders(true);

  return <BaseTVChart datafeed={datafeed} />;
};

export default PerpsTVChart;
