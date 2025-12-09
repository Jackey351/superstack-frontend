import React, { FC, useCallback, useEffect, useRef, useState } from 'react';
import { FieldPath } from 'react-hook-form';
import { z } from 'zod';
import AmountInput from '@/components/AmountInput';
import { orderSchema } from '@/services/OrderService/formSchema';
import Slider from '@/components/Slider';
import { useOrderService } from '@/services/OrderService/OrderServiceProvider';
import SizeTypeSelect from './components/SizeTypeSelect';
import { useTranslations } from 'next-intl';
import Balance from './components/Balance';
import { useReduceOnlyCap } from '../ReduceOnly/useReduceOnlyCap';

const PerpsPayAmountInput: FC = () => {
  const t = useTranslations();
  const { calculator, form, tradingToken, isOpenPosition } = useOrderService();
  const [hasMounted, setHasMounted] = useState(false);
  const sizeType = form.watch('sizeType');
  const reduceOnly = form.watch('hyperliquid.reduceOnly');
  const { capInUSD, hasOppositePosition } = useReduceOnlyCap(reduceOnly);

  // Use ref to store calculator to avoid it being a dependency
  const calculatorRef = useRef(calculator);
  useEffect(() => {
    calculatorRef.current = calculator;
  }, [calculator]);

  // Track previous values to avoid infinite updates
  const prevReduceOnlyRef = useRef(reduceOnly);
  const prevCapInUSDRef = useRef(capInUSD);
  const prevHasOppositeRef = useRef(hasOppositePosition);

  // Update calculator's reduce-only mode only when values actually change
  useEffect(() => {
    const reduceOnlyChanged = prevReduceOnlyRef.current !== reduceOnly;
    const capChanged =
      prevCapInUSDRef.current?.toString() !== capInUSD?.toString();
    const hasOppositeChanged =
      prevHasOppositeRef.current !== hasOppositePosition;

    if (reduceOnlyChanged || capChanged || hasOppositeChanged) {
      prevReduceOnlyRef.current = reduceOnly;
      prevCapInUSDRef.current = capInUSD;
      prevHasOppositeRef.current = hasOppositePosition;

      calculatorRef.current.updateReduceOnlyMode?.({
        enabled: reduceOnly,
        capInUSD,
        hasOppositePosition,
      });
    }
  }, [reduceOnly, capInUSD, hasOppositePosition]);

  const handleSliderChange = useCallback(
    (value: number[]) => {
      const sliderPercentage = value[0];

      // Allow slider to move but don't update values when reduce-only is enabled with no opposite position
      if (reduceOnly && !hasOppositePosition) {
        // Update slider position without triggering calculator. We directly update the form value
        // because moving the slider when payment amount is 0 should not trigger the calculator.
        form.setValue(
          'core.pay.marginInPercentageOfBalance',
          sliderPercentage.toString(),
        );
        return;
      }

      calculator.handlePayMarginInPercentageOfBalanceChange?.({
        value: sliderPercentage.toString(),
      });
    },
    [calculator, reduceOnly, hasOppositePosition, form],
  );
  const handleChange = useCallback(
    (value: string) => {
      if (isOpenPosition) {
        if (sizeType === 'token') {
          calculator.handleReceiveAmountInNativeChange({
            value,
          });
        } else {
          calculator.handlePayAmountInUSDChange({
            value,
          });
        }
      } else {
        if (sizeType === 'token') {
          calculator.handlePayAmountInNativeChange({
            value,
          });
        } else {
          calculator.handlePayAmountInUSDChange({
            value,
          });
        }
      }
    },
    [calculator, sizeType, isOpenPosition],
  );

  const handleMaxClick = useCallback(() => {
    calculator.handlePayMarginInPercentageOfBalanceChange?.({
      value: '100',
    });
  }, [calculator]);

  useEffect(() => {
    setHasMounted(true);
  }, []);

  if (!hasMounted) {
    return null;
  }

  let name: FieldPath<z.infer<typeof orderSchema>> = 'core.pay.amountInUSD';
  if (isOpenPosition) {
    if (sizeType === 'token') {
      name = 'core.receive.amountInNative';
    } else {
      name = 'core.pay.amountInUSD';
    }
  } else {
    if (sizeType === 'token') {
      name = 'core.pay.amountInNative';
    } else {
      name = 'core.pay.amountInUSD';
    }
  }

  return (
    <div className="flex w-full flex-col items-center justify-start gap-2.5">
      <AmountInput
        title={t('Size')}
        className="rounded-md border border-white/5 bg-black/40"
        shouldRestoreInvalidValueOnBlur={false}
        footer={null}
        subtitle={<Balance onClick={handleMaxClick} />}
        form={form}
        onChange={handleChange}
        name={name}
        key={name}
        prefix={sizeType === 'token' ? '' : '$'}
        isAllowed={(values) => {
          if (sizeType === 'usd' || !tradingToken.validators.size) {
            return true;
          }
          return tradingToken.validators.size(values.value);
        }}
        inputClassName="text-base"
        suffix={<SizeTypeSelect />}
        placeholder="0.0"
        animated={false}
      />
      <div className="flex w-full flex-col gap-5">
        {/* <QuickAmount
          handleClickQuickAmount={formHandlers.handleClickPayQuickAmount}
        /> */}
        <Slider
          form={form}
          name="core.pay.marginInPercentageOfBalance"
          className="mb-6"
          min={0}
          max={100}
          step={1}
          tracks={[0, 25, 50, 75, 100]}
          renderTrack={(track) => `${track}%`}
          onValueChange={handleSliderChange}
        />
      </div>
    </div>
  );
};

export default PerpsPayAmountInput;
