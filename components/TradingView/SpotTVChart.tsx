import {
  SpotDatefeed,
  SpotDatefeedConfig,
} from '@/components/TradingView/datafeed/SpotDatefeed';
import { memo, useEffect } from 'react';
import { useActiveWallet } from '@/context/wallet';
import BaseTVChart from './TVChart/BaseTVChart';
import { useTradingViewChartContext } from './TVChart/context';
import { useSpotMetaData } from '@/components/TradingPage/store/spot';

const SpotTVChart = () => {
  const { settingsRef, setDatafeed, datafeed } = useTradingViewChartContext();
  const { wallet } = useActiveWallet();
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
        tokenMint: spotMetaData.tokenMint,
        walletAddress: wallet?.ethereumAddress ?? '',
        name: spotMetaData.name,
        symbol: spotMetaData.symbol,
        chain: spotMetaData.chain,
        currentPoolAddress: selectedPoolData.address,
        poolName: spotMetaData.isUserSelected
          ? selectedPoolData.dex
          : 'Superstack',
        sizeDecimals: spotMetaData.decimals,
        type: 'spot',
      };
      const datafeed = new SpotDatefeed(newData, settingsRef.current);
      setDatafeed(datafeed);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    selectedPoolData?.address,
    setDatafeed,
    settingsRef,
    spotMetaData?.tokenMint,
    wallet?.ethereumAddress,
    wallet?.solanaAddress,
  ]);

  return <BaseTVChart datafeed={datafeed} />;
};

export default memo(SpotTVChart);
