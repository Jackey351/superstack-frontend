import React, { FC, useCallback, useEffect, useState } from 'react';
import { FieldPath } from 'react-hook-form';
import { z } from 'zod';
import AmountInput from '@/components/AmountInput';
import { orderSchema } from '@/services/OrderService/formSchema';
import Slider from '@/components/Slider';
import { useOrderService } from '@/services/OrderService/OrderServiceProvider';
import SizeTypeSelect from './components/SizeTypeSelect';
import { useTranslations } from 'next-intl';
import Balance from './components/Balance';

const PerpsPayAmountInput: FC = () => {
  const t = useTranslations();
  const { calculator, form, tradingToken, isOpenPosition } = useOrderService();
  const [hasMounted, setHasMounted] = useState(false);
  const sizeType = form.watch('sizeType');

  const handleSliderChange = useCallback(
    (value: number[]) => {
      if (isOpenPosition) {
        calculator.handlePayMarginInPercentageOfBalanceChange?.({
          value: value[0].toString(),
        });
      } else {
        calculator.handlePayAmountInPercentageOfBalanceChange?.({
          value: value[0].toString(),
        });
      }
    },
    [calculator, isOpenPosition],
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
    if (isOpenPosition) {
      calculator.handlePayMarginInPercentageOfBalanceChange?.({
        value: '100',
      });
    } else {
      calculator.handlePayAmountInPercentageOfBalanceChange?.({
        value: '100',
      });
    }
  }, [calculator, isOpenPosition]);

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
          name={
            isOpenPosition
              ? 'core.pay.marginInPercentageOfBalance'
              : 'core.pay.amountInPercentageOfBalance'
          }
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
