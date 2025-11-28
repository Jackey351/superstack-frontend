import React from 'react';
import ChangesInfo from './components/ChangesInfo';
import { useSpotMetaData } from '../../store/spot';

const SpotChangesInfo = () => {
  const { spotMetaData } = useSpotMetaData();

  return (
    <ChangesInfo
      m15={spotMetaData?.currentPoolStatistic.data5m.priceChange}
      m30={spotMetaData?.currentPoolStatistic.data1h.priceChange}
      h4={spotMetaData?.currentPoolStatistic.data1h.priceChange}
      h24={spotMetaData?.currentPoolStatistic.data24h.priceChange}
      m15Detail={spotMetaData?.currentPoolStatistic.data5m}
      m30Detail={spotMetaData?.currentPoolStatistic.data1h}
      h4Detail={spotMetaData?.currentPoolStatistic.data1h}
      h24Detail={spotMetaData?.currentPoolStatistic.data24h}
      showDetail
    />
  );
};

export default SpotChangesInfo;
