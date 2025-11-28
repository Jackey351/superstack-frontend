import {
  EntityId,
  IChartingLibraryWidget,
  ILineDataSourceApi,
} from '@/public/charting_library/charting_library';
import { useCallback, useEffect, useRef } from 'react';
import { useSpotMetaData } from '@/components/TradingPage/store/spot';
import { useActiveWallet } from '@/context/wallet';
import { useQuery } from '@tanstack/react-query';
import { fetchTradeAverageLine } from '@/api/spotDetail';
import { SpotDatefeed } from '@/components/TradingView/datafeed/SpotDatefeed';
import { ITradingViewChartSettings } from '../TVChart/types';

export function useTVAverageLines(
  widget: IChartingLibraryWidget | null,
  settings: ITradingViewChartSettings,
) {
  const { spotMetaData, selectedPoolData } = useSpotMetaData();
  const { wallet } = useActiveWallet();
  const { data: averageLines, refetch: refetchAverageLines } = useQuery({
    queryKey: [
      'average-lines',
      {
        wallet_address: wallet?.solanaAddress ?? '',
        token_mint: spotMetaData?.tokenMint ?? '',
        pool_address: selectedPoolData?.address ?? '',
        chain: spotMetaData?.chain ?? 'solana',
      },
    ],
    queryFn: ({ queryKey: [, params] }) => {
      return fetchTradeAverageLine(params);
    },
    enabled:
      !!wallet?.solanaAddress &&
      !!spotMetaData?.tokenMint &&
      !!selectedPoolData?.address &&
      !!spotMetaData?.chain,
  });
  const averageBuyLineIdRef = useRef<EntityId | null>(null);
  const averageSellLineIdRef = useRef<EntityId | null>(null);

  const makeAverageLine = useCallback(
    (type: 'averageBuy' | 'averageSell', value: number) => {
      let shape: ILineDataSourceApi | null | undefined = null;
      try {
        shape =
          type === 'averageBuy'
            ? averageBuyLineIdRef.current &&
              widget?.chart().getShapeById(averageBuyLineIdRef.current)
            : averageSellLineIdRef.current &&
              widget?.chart().getShapeById(averageSellLineIdRef.current);
      } catch {}

      if (shape) {
        const points = shape.getPoints();
        const priceOrMarketCap = points?.[0]?.price;
        if (value !== priceOrMarketCap) {
          shape.setPoints([
            {
              price: value,
              time: Date.now() / 1000 - 500,
            },
          ]);
        }
      } else {
        try {
          widget
            ?.activeChart()
            .createShape(
              {
                price: value,
                time: Date.now() / 1000 - 500,
              },
              {
                disableSave: true,
                shape: 'horizontal_line',
                lock: true,
                disableSelection: true,
                zOrder: 'top',
                overrides: {
                  linecolor: type === 'averageBuy' ? '#689D49' : '#BF5E40',
                  linewidth: 2,
                  linestyle: 3,
                  text:
                    type === 'averageBuy'
                      ? `Average Buy ${settings.type === 'mcap' ? 'Mcap' : 'Price'}`
                      : `Average Sell ${settings.type === 'mcap' ? 'Mcap' : 'Price'}`,
                  showLabel: true,
                  horzLabelsAlign: 'right',
                  textcolor: type === 'averageBuy' ? '#689D49' : '#BF5E40',
                  vertLabelsAlign: 'bottom',
                },
              },
            )
            .then((id) => {
              if (type === 'averageBuy') {
                averageBuyLineIdRef.current = id;
              } else {
                averageSellLineIdRef.current = id;
              }
            });
        } catch {}
      }
    },
    [settings.type, widget],
  );

  useEffect(() => {
    if (averageLines?.trend_lines) {
      let buyPrice = averageLines.trend_lines.average_buy_price;
      let sellPrice = averageLines.trend_lines.average_sell_price;
      if (settings.type === 'mcap') {
        if (settings.currency === 'sol') {
          buyPrice = averageLines.trend_lines.market_cap_sol;
          sellPrice = averageLines.trend_lines.market_cap_sol;
        } else {
          buyPrice = averageLines.trend_lines.market_cap_usd;
          sellPrice = averageLines.trend_lines.market_cap_usd;
        }
      } else {
        if (settings.currency === 'sol') {
          buyPrice =
            averageLines.trend_lines.average_buy_price_sol *
            SpotDatefeed.priceMultiplier;
          sellPrice =
            averageLines.trend_lines.average_sell_price_sol *
            SpotDatefeed.priceMultiplier;
        } else {
          buyPrice =
            averageLines.trend_lines.average_buy_price *
            SpotDatefeed.priceMultiplier;
          sellPrice =
            averageLines.trend_lines.average_sell_price *
            SpotDatefeed.priceMultiplier;
        }
      }
      makeAverageLine('averageBuy', buyPrice);
      makeAverageLine('averageSell', sellPrice);
    }
  }, [averageLines?.trend_lines, makeAverageLine, settings, widget]);
  useEffect(() => {
    const listener = () => {
      setTimeout(() => {
        refetchAverageLines();
      }, 1000);
    };
    window.addEventListener('trade-success', listener);
    return () => {
      window.removeEventListener('trade-success', listener);
    };
  }, [refetchAverageLines]);
}
