import { isValidNumber } from '@/lib/isValidNumber';
import BigNumber from 'bignumber.js';
import { useCallback } from 'react';
import { useFormat } from './useFormat';
import { useSearchParams } from 'next/navigation';
import { UseTradeTPSLCalculatorParams } from '.';

export function useGetTPSLValues(config: UseTradeTPSLCalculatorParams) {
  const searchParams = useSearchParams();
  const isDryRun = !!searchParams.get('dryRun');
  const isDev = process.env.NODE_ENV === 'development';
  const { formatTPValues, formatSLValues } = useFormat(config);
  const { tpslConfig, form } = config;

  const getTPValuesByTakeProfitTriggerPriceInUSD = useCallback(
    (params: { takeProfitTriggerPriceInUSD: string }) => {
      const takeProfitTriggerPriceInUSD = new BigNumber(
        params.takeProfitTriggerPriceInUSD,
      );
      const defaultValues = {
        tpsl: {
          tp: {
            triggerPriceInUSD: '',
            priceInUSD: form.getValues('tpsl.tp.priceInUSD'),
            gainInUSD: '',
            gainInPercentage: '',
            valueType: form.getValues('tpsl.tp.valueType'),
          },
          sl: form.getValues('tpsl.sl'),
        },
      };
      if (!isValidNumber(tpslConfig.entryPriceInUSD)) {
        return defaultValues;
      }
      const entryPriceInUSD = BigNumber(tpslConfig.entryPriceInUSD ?? 0);
      if (entryPriceInUSD.lte(0)) {
        return defaultValues;
      }
      // Calculate price change percentage
      const priceChangePercent = BigNumber(
        Math.max(
          tpslConfig.isLongOrder
            ? takeProfitTriggerPriceInUSD.minus(entryPriceInUSD).toNumber()
            : entryPriceInUSD.minus(takeProfitTriggerPriceInUSD).toNumber(),
          0,
        ),
      ).dividedBy(entryPriceInUSD);

      // Calculate actual margin profit amount
      // payAmountInUSD is the total position size, actual margin = payAmountInUSD / leverage
      const actualMarginInUSD = BigNumber(
        tpslConfig.payAmountInUSD ?? 0,
      ).dividedBy(tpslConfig.leverage);

      // Calculate leveraged profit percentage
      const leveragedGainPercent = priceChangePercent.times(
        tpslConfig.leverage,
      );
      const gainPriceInUSD = leveragedGainPercent.times(actualMarginInUSD);

      // Calculate margin profit percentage (considering leverage)
      const gainPricePercent = leveragedGainPercent.times(100);
      if (!gainPricePercent.isFinite()) {
        return defaultValues;
      }
      const values = formatTPValues({
        takeProfitTriggerPriceInUSD,
        takeProfitPriceInUSD: new BigNumber(
          form.getValues('tpsl.tp.priceInUSD'),
        ),
        gainPriceInUSD: BigNumber(gainPriceInUSD),
        gainPricePercent,
      });

      const tp = {
        triggerPriceInUSD: values.takeProfitTriggerPriceInUSD,
        priceInUSD: values.takeProfitPriceInUSD,
        gainInUSD: values.gainPriceInUSD,
        gainInPercentage: values.gainPricePercent,
        valueType: form.getValues('tpsl.tp.valueType'),
      };
      if (isDev || isDryRun) {
        console.group();
        console.log('%cTP VALUES', 'color: yellow;background-color: blue;');
        console.table(tp);
        console.log('%cCONFIG', 'color: yellow;background-color: blue;');
        console.table(tpslConfig);
        console.log('%cPARAMS', 'color: yellow;background-color: blue;');
        console.table(params);
        console.log('%cPRICES', 'color: yellow;background-color: blue;');
        console.groupEnd();
      }
      return {
        tpsl: {
          tp,
          sl: form.getValues('tpsl.sl'),
        },
      };
    },
    [form, formatTPValues, isDev, isDryRun, tpslConfig],
  );
  const getSLValuesByStopLossTriggerPriceInUSD = useCallback(
    (params: { stopLossTriggerPriceInUSD: string }) => {
      const stopLossTriggerPriceInUSD = new BigNumber(
        params.stopLossTriggerPriceInUSD,
      );
      const defaultValues = {
        tpsl: {
          tp: form.getValues('tpsl.tp'),
          sl: {
            triggerPriceInUSD: '',
            priceInUSD: form.getValues('tpsl.sl.priceInUSD'),
            lossInUSD: '',
            lossInPercentage: '',
            valueType: form.getValues('tpsl.sl.valueType'),
          },
        },
      };
      if (!isValidNumber(tpslConfig.entryPriceInUSD)) {
        return defaultValues;
      }
      const entryPriceInUSD = BigNumber(tpslConfig.entryPriceInUSD ?? 0);
      if (entryPriceInUSD.lte(0)) {
        return defaultValues;
      }
      // Calculate price change percentage
      const priceChangePercent = BigNumber(
        Math.max(
          tpslConfig.isLongOrder
            ? entryPriceInUSD.minus(stopLossTriggerPriceInUSD).toNumber()
            : stopLossTriggerPriceInUSD.minus(entryPriceInUSD).toNumber(),
          0,
        ),
      ).dividedBy(entryPriceInUSD);

      // Calculate actual margin loss amount
      // payAmountInUSD is the total position size, actual margin = payAmountInUSD / leverage
      const actualMarginInUSD = BigNumber(
        tpslConfig.payAmountInUSD ?? 0,
      ).dividedBy(tpslConfig.leverage);

      // Calculate leveraged loss percentage
      const leveragedLossPercent = priceChangePercent.times(
        tpslConfig.leverage,
      );
      const diffPriceInUSD = leveragedLossPercent.times(actualMarginInUSD);

      // Calculate margin loss percentage (considering leverage)
      const lossPricePercent = leveragedLossPercent.times(100);
      if (!lossPricePercent.isFinite()) {
        return defaultValues;
      }
      const values = formatSLValues({
        stopLossTriggerPriceInUSD,
        stopLossPriceInUSD: new BigNumber(form.getValues('tpsl.sl.priceInUSD')),
        lossPriceInUSD: diffPriceInUSD,
        lossPricePercent,
      });

      const sl = {
        triggerPriceInUSD: values.stopLossTriggerPriceInUSD,
        priceInUSD: values.stopLossPriceInUSD,
        lossInUSD: values.lossPriceInUSD,
        lossInPercentage: values.lossPricePercent,
        valueType: form.getValues('tpsl.sl.valueType'),
      };

      if (isDev || isDryRun) {
        console.group();
        console.log('%cSL VALUES', 'color: yellow;background-color: blue;');
        console.table(sl);
        console.log('%cCONFIG', 'color: yellow;background-color: blue;');
        console.table(tpslConfig);
        console.log('%cPARAMS', 'color: yellow;background-color: blue;');
        console.table(params);
        console.log('%cPRICES', 'color: yellow;background-color: blue;');
        console.groupEnd();
      }
      return {
        tpsl: {
          tp: form.getValues('tpsl.tp'),
          sl,
        },
      };
    },
    [form, formatSLValues, isDev, isDryRun, tpslConfig],
  );

  return {
    getTPValuesByTakeProfitTriggerPriceInUSD,
    getSLValuesByStopLossTriggerPriceInUSD,
  };
}
