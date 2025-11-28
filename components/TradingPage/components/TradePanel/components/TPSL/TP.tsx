import React, { FC, useCallback, useEffect, useState } from 'react';
import { UseFormReturn } from 'react-hook-form';
import { z } from 'zod';
import AmountInput from '@/components/AmountInput';
import TPSLTypeSelect from './TPSLTypeSelect';
import { orderSchema } from '@/services/OrderService/formSchema';
import { useTranslations } from 'next-intl';
import BigNumber from 'bignumber.js';
import Tooltip from '@/components/Tooltip';

const TP: FC<{
  form: UseFormReturn<z.infer<typeof orderSchema>>;
  handleTakeProfitTriggerPriceChange: (value: string) => void;
  handleGainPriceChange: (value: string) => void;
  handleGainPricePercentChange: (value: string) => void;
  priceValidator: ((value: string) => boolean) | undefined;
}> = ({
  form,
  handleTakeProfitTriggerPriceChange,
  handleGainPriceChange,
  handleGainPricePercentChange,
  priceValidator,
}) => {
  const t = useTranslations();
  const [triggerTooltipOpen, setTriggerTooltipOpen] = useState(false);
  const [priceTooltipOpen, setPriceTooltipOpen] = useState(false);
  const tpValueType = form.watch('tpsl.tp.valueType');
  const payAmountInUSD = BigNumber(form.watch('core.pay.amountInUSD'));
  const disabled = !payAmountInUSD.isGreaterThan(0) && tpValueType === 'price';

  const handleTriggerMouseEnter = useCallback(() => {
    if (disabled) {
      setTriggerTooltipOpen(true);
    }
  }, [disabled]);
  const handleTriggerMouseLeave = useCallback(() => {
    setTriggerTooltipOpen(false);
  }, []);
  const handlePriceMouseEnter = useCallback(() => {
    if (disabled) {
      setPriceTooltipOpen(true);
    }
  }, [disabled]);
  const handlePriceMouseLeave = useCallback(() => {
    setPriceTooltipOpen(false);
  }, []);
  useEffect(() => {
    if (!disabled) {
      setTriggerTooltipOpen(false);
      setPriceTooltipOpen(false);
    }
  }, [disabled]);

  if (!form.watch('enableTPSL')) {
    return null;
  }

  const triggerPrice = (
    <AmountInput
      form={form}
      onChange={handleTakeProfitTriggerPriceChange}
      name={`tpsl.tp.triggerPriceInUSD`}
      placeholder="0.0"
      min={0}
      title={t('TP Price')}
      size="sm"
      inputClassName="text-sm [&::placeholder]:font-sans"
      suffixClassName="text-xs"
      shouldRestoreInvalidValueOnBlur={false}
      disabled={disabled}
      // className={isValidPayAmountInUSD ? '' : 'cursor-not-allowed'}
      isAllowed={
        priceValidator ? (values) => priceValidator(values.value) : undefined
      }
      onMouseEnter={handleTriggerMouseEnter}
      onMouseLeave={handleTriggerMouseLeave}
    />
  );
  const price = (
    <AmountInput
      form={form}
      onChange={
        tpValueType === 'price'
          ? handleGainPriceChange
          : handleGainPricePercentChange
      }
      title={t('Gain')}
      size="sm"
      inputClassName="text-sm [&::placeholder]:font-sans"
      suffixClassName="text-xs"
      name={
        tpValueType === 'price'
          ? 'tpsl.tp.gainInUSD'
          : 'tpsl.tp.gainInPercentage'
      }
      key={tpValueType}
      placeholder="0.0"
      min={0}
      disabled={disabled}
      // className={isValidPayAmountInUSD ? '' : 'cursor-not-allowed'}
      suffix={<TPSLTypeSelect mode="tp" form={form} />}
      shouldRestoreInvalidValueOnBlur={false}
      isAllowed={
        priceValidator && tpValueType === 'price'
          ? (values) => priceValidator(values.value)
          : undefined
      }
      onMouseEnter={handlePriceMouseEnter}
      onMouseLeave={handlePriceMouseLeave}
    />
  );

  return (
    <div className="flex items-center gap-2">
      {!disabled ? (
        triggerPrice
      ) : (
        <Tooltip open={triggerTooltipOpen} trigger={triggerPrice}>
          {t('Must specify order size')}
        </Tooltip>
      )}
      {!disabled ? (
        price
      ) : (
        <Tooltip open={priceTooltipOpen} trigger={price}>
          {t('Must specify order size')}
        </Tooltip>
      )}
    </div>
  );
};

export default TP;
