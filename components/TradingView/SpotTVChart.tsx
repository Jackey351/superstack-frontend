import {
  SpotDatefeed,
  SpotDatefeedConfig,
} from '@/components/TradingView/datafeed/SpotDatefeed';
import { memo, useEffect } from 'react';
import BaseTVChart from './TVChart/BaseTVChart';
import { useTradingViewChartContext } from './TVChart/context';
import { useSpotMetaData } from '@/components/TradingPage/store/spot';

const SpotTVChart = () => {
  const { settingsRef, setDatafeed, datafeed } = useTradingViewChartContext();
  const { spotMetaData, selectedPoolData } = useSpotMetaData();

  useEffect(() => {
    // if (settingsRef.current) {
    //   const datafeed = new SpotDatefeed(
    //     {
    //       // tokenMint: spotMetaData.tokenMint,
    //       // walletAddress:
    //       //   spotMetaData.chain === 'solana'
    //       //     ? (wallet?.solanaAddress ?? '')
    //       //     : (wallet?.ethereumAddress ?? ''),
    //       // name: spotMetaData.name,
    //       symbol: 'test',
    //       chain: 'solana',
    //       currentPoolAddress: '71HuFmuYAFEFUna2x2R4HJjrFNQHGuagW3gUMFToL9tk',
    //       // poolName: spotMetaData.isUserSelected
    //       //   ? selectedPoolData.dex
    //       //   : 'Superstack',
    //       // sizeDecimals: spotMetaData.decimals,
    //     },
    //     settingsRef.current,
    //   );
    //   setDatafeed(datafeed);
    // }

    if (
      spotMetaData &&
      selectedPoolData &&
      settingsRef.current &&
      ['solana', 'hyperevm'].includes(spotMetaData.chain)
    ) {
      const newData: SpotDatefeedConfig = {
        tokenId: spotMetaData.tokenMint,
        name: spotMetaData.name,
        symbol: spotMetaData.symbol,
        currentPoolAddress: selectedPoolData.address,
        poolName: spotMetaData.isUserSelected
          ? selectedPoolData.dex
          : 'Superstack',
        type: 'spot',
        chain: spotMetaData.chain,
        sizeDecimals: spotMetaData.decimals,
      };
      const datafeed = new SpotDatefeed(newData, settingsRef.current);
      setDatafeed(datafeed);
    }
  }, [selectedPoolData, setDatafeed, settingsRef, spotMetaData]);

  return <BaseTVChart datafeed={datafeed} />;
};

export default memo(SpotTVChart);
