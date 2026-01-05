import { PerpsDatefeed } from '@/components/TradingView/datafeed/PerpsDatafeed';
import { useEffect, useMemo } from 'react';
import { useSelectedMarket } from '@/components/TradingPage/store/perps/useSelectedMarket';
import { useHyperliquidMarketData } from '@/hooks/use-hyperliquid-market-data';
import BaseTVChart from './TVChart/BaseTVChart';
import { useTradingViewChartContext } from './TVChart/context';
import { useMonitoringPositionAndOpenOrders } from './hooks/monitoringPositionAndOpenOrders';
import { useParsePerpsId } from '@/app/perps/hooks/useParsePerpsId';
import { useActiveWallet } from '@/context/wallet';

const PerpsTVChart = () => {
  const { wallet } = useActiveWallet();
  const { tokenId } = useParsePerpsId();
  const { selectedMarket } = useSelectedMarket();
  const { perpsMarketData } = useHyperliquidMarketData();
  const { setDatafeed, datafeed } = useTradingViewChartContext();
  const sizeDecimals = useMemo(() => {
    const perps = perpsMarketData.find(
      (i) => i.name === decodeURIComponent(tokenId),
    );
    return perps?.szDecimals ?? 6;
  }, [tokenId, perpsMarketData]);

  useEffect(() => {
    const perpsDatafeed = new PerpsDatefeed({
      walletAddress: wallet?.ethereumAddress ?? '',
      address: decodeURIComponent(tokenId),
      symbol: decodeURIComponent(tokenId),
      displaySymbol: tokenId.includes(':') ? tokenId.split(':')[1] : tokenId,
      marketName: selectedMarket,
      sizeDecimals,
      type: 'perp',
      chain: 'hypercore',
    });
    setDatafeed(perpsDatafeed);
  }, [
    tokenId,
    selectedMarket,
    sizeDecimals,
    setDatafeed,
    wallet?.ethereumAddress,
  ]);
  useMonitoringPositionAndOpenOrders(true);

  return <BaseTVChart datafeed={datafeed} />;
};

export default PerpsTVChart;
