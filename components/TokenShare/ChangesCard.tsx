import React, { FC } from 'react';
import ChangesInfo from '@/components/TradingPage/components/ChangesInfo/components/ChangesCard';
import { useSpotMetaData } from '../TradingPage/store/spot';
import { useQuery } from '@tanstack/react-query';
import { fetchTokenPrice as fetchSpotTokenPrice } from '@/api/spotDetail';
import { fetchTokenPrice as fetchPerpsTokenPrice } from '@/api/perps';
import { TradeType } from '../TradingPage/store/tradeType';
import { useParsePerpsId } from '@/app/perps/hooks/useParsePerpsId';

const ChangesCard: FC<{
  tradeType: TradeType;
}> = ({ tradeType }) => {
  const { spotMetaData } = useSpotMetaData();
  // const { perpsChangesInfo } = useContext(PerpsContext);
  const { tokenId } = useParsePerpsId();

  const { data: spotTokenPrice } = useQuery({
    queryKey: [
      'spot-token-price',
      {
        tokenMint: spotMetaData?.tokenMint ?? '',
        chain: tradeType === TradeType.HYPERCORE ? 'hypercore' : 'solana',
        pair_name: tradeType === TradeType.HYPERCORE ? tokenId : undefined,
      },
    ],
    queryFn: ({ queryKey: [, params] }) => fetchSpotTokenPrice(params),
    enabled: !!(
      (tradeType === TradeType.HYPERCORE || tradeType === TradeType.SPOT) &&
      spotMetaData?.tokenMint
    ),
  });

  const { data: perpsTokenPrice } = useQuery({
    queryKey: ['perps-token-price', tokenId],
    queryFn: ({ queryKey: [, params] }) => fetchPerpsTokenPrice(params),
    enabled: !!(tradeType === TradeType.PERPS && tokenId),
  });

  return (
    <ChangesInfo
      m15={
        // type === 'coin'
        //   ? (spotMetaData?.currentPoolStatistic.data5m.priceChange ?? 0)
        //   : (perpsChangesInfo.changesM5 ?? 0)
        tradeType === TradeType.PERPS
          ? perpsTokenPrice?.price_15m.delta
          : spotTokenPrice?.price_15m.delta
      }
      m30={
        // type === 'coin'
        //   ? (spotMetaData?.currentPoolStatistic.data1h.priceChange ?? 0)
        //   : (perpsChangesInfo.changesH1 ?? 0)
        tradeType === TradeType.PERPS
          ? perpsTokenPrice?.price_30m.delta
          : spotTokenPrice?.price_30m.delta
      }
      h4={
        // type === 'coin'
        //   ? (spotMetaData?.currentPoolStatistic.data6h.priceChange ?? 0)
        //   : (perpsChangesInfo.changesH6 ?? 0)
        tradeType === TradeType.PERPS
          ? perpsTokenPrice?.price_4h.delta
          : spotTokenPrice?.price_4h.delta
      }
      h24={
        // type === 'coin'
        //   ? (spotMetaData?.currentPoolStatistic.data24h.priceChange ?? 0)
        //   : (perpsChangesInfo.changesH24 ?? 0)
        tradeType === TradeType.PERPS
          ? perpsTokenPrice?.price_24h.delta
          : spotTokenPrice?.price_24h.delta
      }
      containerClassName="bg-white-300 rounded-lg border border-white-100 font-inter"
      itemClassName="border-none hover:bg-white-300 hover:rounded-lg select-none text-sm gap-0.5! cursor-default"
    />
  );
};

export default ChangesCard;
