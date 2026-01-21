import { isValidNumber } from '@/lib/isValidNumber';
import BigNumber from 'bignumber.js';
import { useCallback, useEffect, useRef, useState } from 'react';
import { TradeTPSLCalculatorFormFieldValues } from './schema';
import { useGetTPSLValues } from './useGetTPSLValues';
import { UseTradeTPSLCalculatorParams } from '.';
import { Paths } from 'type-fest';

export function useTPSLValuesChangeCallback(
  params: UseTradeTPSLCalculatorParams,
) {
  const [lastEnteredTPField, setLastEnteredTPField] =
    useState<Paths<TradeTPSLCalculatorFormFieldValues>>();
  const [lastEnteredSLField, setLastEnteredSLField] =
    useState<Paths<TradeTPSLCalculatorFormFieldValues>>();

  const {
    getTPValuesByTakeProfitTriggerPriceInUSD,
    getSLValuesByStopLossTriggerPriceInUSD,
  } = useGetTPSLValues(params);
  const { form, tpslConfig } = params;

  const setValues = useCallback(
    (
      values: TradeTPSLCalculatorFormFieldValues,
      omitKey: Paths<TradeTPSLCalculatorFormFieldValues> | undefined,
    ) => {
      Object.entries(values.tpsl.tp).forEach(([key, value]) => {
        const keyToSet =
          `tpsl.tp.${key}` as Paths<TradeTPSLCalculatorFormFieldValues>;
        if (keyToSet === omitKey) {
          return;
        }
        form.setValue(keyToSet, value);
      });
      Object.entries(values.tpsl.sl).forEach(([key, value]) => {
        const keyToSet =
          `tpsl.sl.${key}` as Paths<TradeTPSLCalculatorFormFieldValues>;
        if (keyToSet === omitKey) {
          return;
        }
        form.setValue(keyToSet, value);
      });
    },
    [form],
  );

  const handleTakeProfitTriggerPriceChange = useCallback(
    (value: string) => {
      setLastEnteredTPField('tpsl.tp.triggerPriceInUSD');
      form.setValue('tpsl.tp.triggerPriceInUSD', value);
      const values = getTPValuesByTakeProfitTriggerPriceInUSD({
        takeProfitTriggerPriceInUSD: value,
      });
      setValues(values, 'tpsl.tp.triggerPriceInUSD');
    },
    [form, getTPValuesByTakeProfitTriggerPriceInUSD, setValues],
  );
  const handleGainPriceChange = useCallback(
    (value: string) => {
      setLastEnteredTPField('tpsl.tp.gainInUSD');
      form.setValue('tpsl.tp.gainInUSD', value);
      if (!isValidNumber(tpslConfig?.entryPriceInUSD)) {
        return;
      }
      const currentPayAmountInUSD = BigNumber(tpslConfig?.payAmountInUSD ?? 0);
      if (currentPayAmountInUSD.isZero()) {
        form.setValue('tpsl.tp.gainInUSD', '');
      }
      // Calculate profit ratio relative to actual margin
      const actualMarginInUSD = currentPayAmountInUSD.dividedBy(
        tpslConfig.leverage,
      );
      const gainRatio = BigNumber(value).div(actualMarginInUSD).abs();
      // Convert margin profit ratio to price change ratio
      const priceChangeRatio = gainRatio.div(tpslConfig.leverage);
      const values = getTPValuesByTakeProfitTriggerPriceInUSD({
        takeProfitTriggerPriceInUSD: tpslConfig.isLongOrder
          ? BigNumber(tpslConfig?.entryPriceInUSD ?? 0)
              .times(priceChangeRatio.plus(1))
              .toString()
          : BigNumber(tpslConfig?.entryPriceInUSD ?? 0)
              .times(BigNumber(1).minus(priceChangeRatio))
              .toString(),
      });
      setValues(values, 'tpsl.tp.gainInUSD');
    },
    [
      form,
      getTPValuesByTakeProfitTriggerPriceInUSD,
      setValues,
      tpslConfig?.entryPriceInUSD,
      tpslConfig.isLongOrder,
      tpslConfig?.payAmountInUSD,
      tpslConfig.leverage,
    ],
  );
  const handleGainPricePercentChange = useCallback(
    (value: string) => {
      setLastEnteredTPField('tpsl.tp.gainInPercentage');
      form.setValue('tpsl.tp.gainInPercentage', value);
      if (!isValidNumber(tpslConfig?.entryPriceInUSD)) {
        return;
      }
      // User input is margin P&L percentage, divide by leverage to get price change percentage
      const priceChangePercent = BigNumber(value)
        .div(100)
        .div(tpslConfig.leverage);
      const values = getTPValuesByTakeProfitTriggerPriceInUSD({
        takeProfitTriggerPriceInUSD: priceChangePercent
          .plus(tpslConfig.isLongOrder ? 1 : -1)
          .abs()
          .times(tpslConfig?.entryPriceInUSD ?? 0)
          .toString(),
      });
      setValues(values, 'tpsl.tp.gainInPercentage');
    },
    [
      form,
      getTPValuesByTakeProfitTriggerPriceInUSD,
      setValues,
      tpslConfig?.entryPriceInUSD,
      tpslConfig.isLongOrder,
      tpslConfig.leverage,
    ],
  );
  const handleStopLossTriggerPriceChange = useCallback(
    (value: string) => {
      setLastEnteredSLField('tpsl.sl.triggerPriceInUSD');
      form.setValue('tpsl.sl.triggerPriceInUSD', value);
      if (!isValidNumber(value)) {
        return;
      }
      const values = getSLValuesByStopLossTriggerPriceInUSD({
        stopLossTriggerPriceInUSD: value,
      });
      setValues(values, 'tpsl.sl.triggerPriceInUSD');
    },
    [form, getSLValuesByStopLossTriggerPriceInUSD, setValues],
  );
  const handleLossPriceChange = useCallback(
    (value: string) => {
      setLastEnteredSLField('tpsl.sl.lossInUSD');
      form.setValue('tpsl.sl.lossInUSD', value);
      if (!isValidNumber(tpslConfig?.entryPriceInUSD)) {
        return;
      }
      const currentPayAmountInUSD = BigNumber(tpslConfig?.payAmountInUSD ?? 0);
      if (currentPayAmountInUSD.isZero()) {
        form.setValue('tpsl.sl.lossInUSD', '');
      }
      // Calculate loss ratio relative to actual margin
      const actualMarginInUSD = currentPayAmountInUSD.dividedBy(
        tpslConfig.leverage,
      );
      const lossRatio = BigNumber(value).div(actualMarginInUSD).abs();
      // Convert margin loss ratio to price change ratio
      const priceChangeRatio = lossRatio.div(tpslConfig.leverage);
      const values = getSLValuesByStopLossTriggerPriceInUSD({
        stopLossTriggerPriceInUSD: tpslConfig.isLongOrder
          ? BigNumber(tpslConfig?.entryPriceInUSD ?? 0)
              .times(BigNumber(1).minus(priceChangeRatio))
              .toString()
          : BigNumber(tpslConfig?.entryPriceInUSD ?? 0)
              .times(priceChangeRatio.plus(1))
              .toString(),
      });
      setValues(values, 'tpsl.sl.lossInUSD');
    },
    [
      form,
      getSLValuesByStopLossTriggerPriceInUSD,
      setValues,
      tpslConfig?.entryPriceInUSD,
      tpslConfig.isLongOrder,
      tpslConfig?.payAmountInUSD,
      tpslConfig.leverage,
    ],
  );
  const handleLossPricePercentChange = useCallback(
    (value: string) => {
      setLastEnteredSLField('tpsl.sl.lossInPercentage');
      form.setValue('tpsl.sl.lossInPercentage', value);
      if (!isValidNumber(tpslConfig?.entryPriceInUSD)) {
        return;
      }
      // User input is margin P&L percentage, divide by leverage to get price change percentage
      const priceChangePercent = BigNumber(value)
        .div(100)
        .div(tpslConfig.leverage);
      const values = getSLValuesByStopLossTriggerPriceInUSD({
        stopLossTriggerPriceInUSD: priceChangePercent
          .plus(tpslConfig.isLongOrder ? -1 : 1)
          .abs()
          .times(tpslConfig?.entryPriceInUSD ?? 0)
          .toString(),
      });
      setValues(values, 'tpsl.sl.lossInPercentage');
    },
    [
      form,
      getSLValuesByStopLossTriggerPriceInUSD,
      setValues,
      tpslConfig?.entryPriceInUSD,
      tpslConfig.isLongOrder,
      tpslConfig.leverage,
    ],
  );
  const handleTakeProfitPriceChange = useCallback(
    (value: string) => {
      form.setValue('tpsl.tp.priceInUSD', value);
    },
    [form],
  );
  const handleStopLossPriceChange = useCallback(
    (value: string) => {
      form.setValue('tpsl.sl.priceInUSD', value);
    },
    [form],
  );

  const handleGainPriceChangeRef = useRef(handleGainPriceChange);
  const handleGainPricePercentChangeRef = useRef(handleGainPricePercentChange);
  const handleLossPriceChangeRef = useRef(handleLossPriceChange);
  const handleLossPricePercentChangeRef = useRef(handleLossPricePercentChange);
  const handleTakeProfitTriggerPriceChangeRef = useRef(
    handleTakeProfitTriggerPriceChange,
  );
  const handleStopLossTriggerPriceChangeRef = useRef(
    handleStopLossTriggerPriceChange,
  );

  useEffect(() => {
    handleGainPriceChangeRef.current = handleGainPriceChange;
    handleGainPricePercentChangeRef.current = handleGainPricePercentChange;
    handleLossPriceChangeRef.current = handleLossPriceChange;
    handleLossPricePercentChangeRef.current = handleLossPricePercentChange;
    handleTakeProfitTriggerPriceChangeRef.current =
      handleTakeProfitTriggerPriceChange;
    handleStopLossTriggerPriceChangeRef.current =
      handleStopLossTriggerPriceChange;
  }, [
    handleGainPriceChange,
    handleGainPricePercentChange,
    handleLossPriceChange,
    handleLossPricePercentChange,
    handleTakeProfitTriggerPriceChange,
    handleStopLossTriggerPriceChange,
  ]);
  useEffect(() => {
    if (lastEnteredTPField === 'tpsl.tp.gainInUSD') {
      handleGainPriceChangeRef.current(
        form.getValues('tpsl.tp.gainInUSD') ?? '',
      );
    }
    if (lastEnteredTPField === 'tpsl.tp.gainInPercentage') {
      handleGainPricePercentChangeRef.current(
        form.getValues('tpsl.tp.gainInPercentage') ?? '',
      );
    }
    if (lastEnteredSLField === 'tpsl.sl.lossInUSD') {
      handleLossPriceChangeRef.current(
        form.getValues('tpsl.sl.lossInUSD') ?? '',
      );
    }
    if (lastEnteredSLField === 'tpsl.sl.lossInPercentage') {
      handleLossPricePercentChangeRef.current(
        form.getValues('tpsl.sl.lossInPercentage') ?? '',
      );
    }
  }, [form, lastEnteredSLField, lastEnteredTPField, tpslConfig]);
  useEffect(() => {
    const triggerPriceInUSD = form.getValues('tpsl.tp.triggerPriceInUSD');
    if (
      lastEnteredTPField === 'tpsl.tp.triggerPriceInUSD' &&
      isValidNumber(triggerPriceInUSD)
    ) {
      handleTakeProfitTriggerPriceChangeRef.current(triggerPriceInUSD);
    }
    const stopLossTriggerPriceInUSD = form.getValues(
      'tpsl.sl.triggerPriceInUSD',
    );
    if (
      lastEnteredSLField === 'tpsl.sl.triggerPriceInUSD' &&
      isValidNumber(stopLossTriggerPriceInUSD)
    ) {
      handleStopLossTriggerPriceChangeRef.current(stopLossTriggerPriceInUSD);
    }
  }, [form, lastEnteredSLField, lastEnteredTPField, tpslConfig]);

  return {
    handleTakeProfitPriceChange,
    handleGainPriceChange,
    handleGainPricePercentChange,
    handleStopLossPriceChange,
    handleLossPriceChange,
    handleLossPricePercentChange,
    handleTakeProfitTriggerPriceChange,
    handleStopLossTriggerPriceChange,
  };
}
