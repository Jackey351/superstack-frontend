import { useCallback } from 'react';
import { USD_DECIMALS } from '@/constants';
import BigNumber from 'bignumber.js';
import { UseTradeTPSLCalculatorParams } from '.';

export function useFormat({ customFormatter }: UseTradeTPSLCalculatorParams) {
  const formatTPValues = useCallback(
    (values: {
      takeProfitTriggerPriceInUSD: BigNumber;
      takeProfitPriceInUSD: BigNumber;
      gainPriceInUSD: BigNumber;
      gainPricePercent: BigNumber;
    }) => {
      const {
        takeProfitTriggerPriceInUSD,
        takeProfitPriceInUSD,
        gainPriceInUSD,
        gainPricePercent,
      } = values;
      return {
        takeProfitTriggerPriceInUSD: customFormatter[
          'tpsl.tp.triggerPriceInUSD'
        ]
          ? customFormatter['tpsl.tp.triggerPriceInUSD'](
              takeProfitTriggerPriceInUSD,
            )
          : takeProfitTriggerPriceInUSD
              .decimalPlaces(USD_DECIMALS, BigNumber.ROUND_DOWN)
              .toString(),
        takeProfitPriceInUSD: customFormatter['tpsl.tp.priceInUSD']
          ? customFormatter['tpsl.tp.priceInUSD'](takeProfitPriceInUSD)
          : takeProfitPriceInUSD
              .decimalPlaces(USD_DECIMALS, BigNumber.ROUND_DOWN)
              .toString(),
        gainPriceInUSD: customFormatter['tpsl.tp.gainInUSD']
          ? customFormatter['tpsl.tp.gainInUSD'](gainPriceInUSD)
          : gainPriceInUSD
              .decimalPlaces(USD_DECIMALS, BigNumber.ROUND_DOWN)
              .toString(),
        gainPricePercent: customFormatter['tpsl.tp.gainInPercentage']
          ? customFormatter['tpsl.tp.gainInPercentage'](gainPricePercent)
          : gainPricePercent.decimalPlaces(2, BigNumber.ROUND_DOWN).toString(),
      };
    },
    [customFormatter],
  );
  const formatSLValues = useCallback(
    (values: {
      stopLossTriggerPriceInUSD: BigNumber;
      stopLossPriceInUSD: BigNumber;
      lossPriceInUSD: BigNumber;
      lossPricePercent: BigNumber;
    }) => {
      const {
        stopLossTriggerPriceInUSD,
        stopLossPriceInUSD,
        lossPriceInUSD,
        lossPricePercent,
      } = values;
      return {
        stopLossTriggerPriceInUSD: customFormatter['tpsl.sl.triggerPriceInUSD']
          ? customFormatter['tpsl.sl.triggerPriceInUSD'](
              stopLossTriggerPriceInUSD,
            )
          : stopLossTriggerPriceInUSD
              .decimalPlaces(USD_DECIMALS, BigNumber.ROUND_DOWN)
              .toString(),
        stopLossPriceInUSD: customFormatter['tpsl.sl.priceInUSD']
          ? customFormatter['tpsl.sl.priceInUSD'](stopLossPriceInUSD)
          : stopLossPriceInUSD
              .decimalPlaces(USD_DECIMALS, BigNumber.ROUND_DOWN)
              .toString(),
        lossPriceInUSD: customFormatter['tpsl.sl.lossInUSD']
          ? customFormatter['tpsl.sl.lossInUSD'](lossPriceInUSD)
          : lossPriceInUSD
              .decimalPlaces(USD_DECIMALS, BigNumber.ROUND_DOWN)
              .toString(),
        lossPricePercent: customFormatter['tpsl.sl.lossInPercentage']
          ? customFormatter['tpsl.sl.lossInPercentage'](lossPricePercent)
          : lossPricePercent.decimalPlaces(2, BigNumber.ROUND_DOWN).toString(),
      };
    },
    [customFormatter],
  );

  return { formatTPValues, formatSLValues };
}
