import React, { FC } from 'react';
import { UseFormReturn } from 'react-hook-form';
import { z } from 'zod';
import { orderSchema } from '@/services/OrderService/formSchema';
import TP from './TP';
import SL from './SL';
import EnableTPSLCheckbox from './EnableTPSLCheckbox';

const TPSL: FC<{
  form: UseFormReturn<z.infer<typeof orderSchema>>;
  handleTakeProfitTriggerPriceChange: (value: string) => void;
  handleStopLossTriggerPriceChange: (value: string) => void;
  handleGainPriceChange: (value: string) => void;
  handleGainPricePercentChange: (value: string) => void;
  handleLossPriceChange: (value: string) => void;
  handleLossPricePercentChange: (value: string) => void;
  priceValidator: ((value: string) => boolean) | undefined;
}> = ({
  form,
  handleTakeProfitTriggerPriceChange,
  handleStopLossTriggerPriceChange,
  handleGainPriceChange,
  handleGainPricePercentChange,
  handleLossPriceChange,
  handleLossPricePercentChange,
  priceValidator,
}) => {
  const enableTPSL = form.watch('enableTPSL');

  return (
    <div className="-mt-1 flex flex-col gap-2.5">
      <EnableTPSLCheckbox form={form} />
      {enableTPSL && (
        <div className="flex flex-col gap-2">
          <TP
            form={form}
            handleTakeProfitTriggerPriceChange={
              handleTakeProfitTriggerPriceChange
            }
            handleGainPriceChange={handleGainPriceChange}
            handleGainPricePercentChange={handleGainPricePercentChange}
            priceValidator={priceValidator}
          />
          <SL
            form={form}
            handleStopLossTriggerPriceChange={handleStopLossTriggerPriceChange}
            handleLossPriceChange={handleLossPriceChange}
            handleLossPricePercentChange={handleLossPricePercentChange}
            priceValidator={priceValidator}
          />
        </div>
      )}
    </div>
  );
};

export default TPSL;
