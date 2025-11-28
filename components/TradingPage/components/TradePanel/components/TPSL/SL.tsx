import React, { FC, useCallback, useEffect, useState } from 'react';
import { UseFormReturn } from 'react-hook-form';
import { z } from 'zod';
import AmountInput from '@/components/AmountInput';
import TPSLTypeSelect from './TPSLTypeSelect';
import { orderSchema } from '@/services/OrderService/formSchema';
import { useTranslations } from 'next-intl';
import Tooltip from '@/components/Tooltip';
import { BigNumber } from 'bignumber.js';

const SL: FC<{
  form: UseFormReturn<z.infer<typeof orderSchema>>;
  handleStopLossTriggerPriceChange: (value: string) => void;
  handleLossPriceChange: (value: string) => void;
  handleLossPricePercentChange: (value: string) => void;
  priceValidator: ((value: string) => boolean) | undefined;
}> = ({
  form,
  handleStopLossTriggerPriceChange,
  handleLossPriceChange,
  handleLossPricePercentChange,
  priceValidator,
}) => {
  const t = useTranslations();
  const [triggerTooltipOpen, setTriggerTooltipOpen] = useState(false);
  const [priceTooltipOpen, setPriceTooltipOpen] = useState(false);
  const payAmountInUSD = BigNumber(form.watch('core.pay.amountInUSD'));
  const slValueType = form.watch('tpsl.sl.valueType');
  const disabled = !payAmountInUSD.isGreaterThan(0) && slValueType === 'price';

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
      onChange={handleStopLossTriggerPriceChange}
      name={`tpsl.sl.triggerPriceInUSD`}
      placeholder="0.0"
      title={t('SL Price')}
      size="sm"
      inputClassName="text-sm [&::placeholder]:font-sans"
      suffixClassName="text-xs"
      min={0}
      shouldRestoreInvalidValueOnBlur={false}
      isAllowed={
        priceValidator ? (values) => priceValidator(values.value) : undefined
      }
      onMouseEnter={handleTriggerMouseEnter}
      onMouseLeave={handleTriggerMouseLeave}
      disabled={disabled}
    />
  );
  const price = (
    <AmountInput
      form={form}
      onChange={
        slValueType === 'price'
          ? handleLossPriceChange
          : handleLossPricePercentChange
      }
      title={t('Loss')}
      size="sm"
      inputClassName="text-sm [&::placeholder]:font-sans"
      suffixClassName="text-xs"
      key={slValueType}
      name={
        slValueType === 'price'
          ? 'tpsl.sl.lossInUSD'
          : 'tpsl.sl.lossInPercentage'
      }
      placeholder="0.0"
      min={0}
      suffix={<TPSLTypeSelect mode="sl" form={form} />}
      shouldRestoreInvalidValueOnBlur={false}
      isAllowed={
        priceValidator && slValueType === 'price'
          ? (values) => priceValidator(values.value)
          : undefined
      }
      onMouseEnter={handlePriceMouseEnter}
      onMouseLeave={handlePriceMouseLeave}
      disabled={disabled}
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

export default SL;
