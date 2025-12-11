import {
  HyperCoreDatefeed,
  HyperCoreDatefeedConfig,
} from '@/components/TradingView/datafeed/HyperCoreDatefeed';
import {} from '@/components/TradingView/datafeed/SpotDatefeed';
import { isEqual } from 'lodash-es';
import { memo, useEffect, useState } from 'react';
import { useSpotMetaData } from '../TradingPage/store/spot';
import BaseTVChart from './TVChart/BaseTVChart';
import { useTradingViewChartContext } from './TVChart/context';
import { useActiveWallet } from '@/context/wallet';
import { useMonitoringPositionAndOpenOrders } from './hooks/monitoringPositionAndOpenOrders';

const HyperCoreTVChart = ({
  universeName,
  szDecimals,
}: {
  universeName?: string;
  szDecimals?: number;
}) => {
  const { wallet } = useActiveWallet();
  const { selectedPoolData, spotMetaData } = useSpotMetaData();
  const [settingsResolved, setSettingsResolved] = useState(false);
  const { setSettings, settingsRef, setDatafeed, datafeed } =
    useTradingViewChartContext();
  const [datafeedConfig, setDatafeedConfig] =
    useState<HyperCoreDatefeedConfig | null>(null);

  useEffect(() => {
    if (!universeName || szDecimals === undefined) {
      return;
    }

    const config: HyperCoreDatefeedConfig = {
      tokenMint: selectedPoolData?.address ?? '',
      walletAddress: wallet?.ethereumAddress ?? '',
      chain: spotMetaData?.chain ?? 'hypercore',
      symbol: spotMetaData?.symbol ?? '',
      exchange: spotMetaData?.isUserSelected
        ? (selectedPoolData?.dex ?? 'Hyperliquid')
        : 'Hyperliquid',
      universeName: universeName,
      sizeDecimals: szDecimals,
      type: 'spot',
    };
    setDatafeedConfig((prev) => {
      if (isEqual(prev, config)) {
        return prev;
      }
      return config;
    });
  }, [
    selectedPoolData?.dex,
    spotMetaData?.isUserSelected,
    spotMetaData?.symbol,
    universeName,
    szDecimals,
    spotMetaData,
    selectedPoolData,
    wallet?.solanaAddress,
    wallet?.ethereumAddress,
  ]);

  useEffect(() => {
    if (datafeedConfig && settingsRef.current) {
      const datafeed = new HyperCoreDatefeed(
        datafeedConfig,
        settingsRef.current,
      );
      if (!universeName) {
        return;
      }
      datafeed.resolveSymbol(universeName, (res) => {
        if (
          !res.has_seconds &&
          settingsRef.current?.hlDefaultInterval.includes('S')
        ) {
          setSettings({ hlDefaultInterval: '5' });
          settingsRef.current.hlDefaultInterval = '5';
        }
        setSettingsResolved(true);
      });
      setDatafeed(datafeed);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [setDatafeed, settingsRef, datafeedConfig, universeName]);
  useMonitoringPositionAndOpenOrders(false);

  return (
    <BaseTVChart datafeed={datafeed} settingsResolved={settingsResolved} />
  );
};

export default memo(HyperCoreTVChart);
