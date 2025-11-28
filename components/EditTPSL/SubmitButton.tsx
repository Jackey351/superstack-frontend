import React, { FC, useCallback, useState } from 'react';
import { Button } from '../ui/button';
import { useOrderService } from '@/services/OrderService/OrderServiceProvider';
import BigNumber from 'bignumber.js';
import { Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import { useEditTPSLContext } from './context';
import { useTranslations } from 'next-intl';

const SubmitButton: FC<{
  onClose: () => void;
}> = ({ onClose }) => {
  const t = useTranslations();
  const { alreadyHasTPOrder, alreadyHasSLOrder } = useEditTPSLContext();
  const [isLoading, setIsLoading] = useState(false);
  const { form, placePositionTPSLOrder } = useOrderService();
  const takeProfitTriggerPriceInUSD = BigNumber(
    form.watch('tpsl.tp.triggerPriceInUSD'),
  );
  const takeProfitPriceInUSD = BigNumber(form.watch('tpsl.tp.priceInUSD'));
  const stopLossTriggerPriceInUSD = BigNumber(
    form.watch('tpsl.sl.triggerPriceInUSD'),
  );
  const stopLossPriceInUSD = BigNumber(form.watch('tpsl.sl.priceInUSD'));
  const useLimitPriceForPositionTPSL = form.watch('positionTPSL.useLimitPrice');
  const configureAmountForPositionTPSL = form.watch(
    'positionTPSL.configureAmount',
  );
  const receiveAmountInNative = BigNumber(
    form.watch('core.receive.amountInNative'),
  );

  const handleSubmit = useCallback(async () => {
    try {
      setIsLoading(true);
      await placePositionTPSLOrder({ isPositionTPSL: true });
      onClose();
      toast.success(t('TPSL order placed successfully'));
    } catch (error) {
      console.error(error);
      toast.error(String(error));
    } finally {
      setIsLoading(false);
    }
  }, [placePositionTPSLOrder, onClose, t]);

  let disabled = false;
  if (
    takeProfitTriggerPriceInUSD.isNaN() &&
    stopLossTriggerPriceInUSD.isNaN()
  ) {
    disabled = true;
  }
  if (
    takeProfitTriggerPriceInUSD.isGreaterThan(0) &&
    useLimitPriceForPositionTPSL &&
    takeProfitPriceInUSD.isNaN()
  ) {
    disabled = true;
  }
  if (
    stopLossTriggerPriceInUSD.isGreaterThan(0) &&
    useLimitPriceForPositionTPSL &&
    stopLossPriceInUSD.isNaN()
  ) {
    disabled = true;
  }
  if (
    configureAmountForPositionTPSL &&
    (receiveAmountInNative.isNaN() ||
      receiveAmountInNative.isLessThanOrEqualTo(0))
  ) {
    disabled = true;
  }
  if (alreadyHasTPOrder && alreadyHasSLOrder) {
    disabled = true;
  }
  if (isLoading) {
    disabled = true;
  }

  return (
    <Button onClick={handleSubmit} disabled={disabled} className="h-10">
      {isLoading && <Loader2 className="size-4 animate-spin" />}
      {t('Confirm')}
    </Button>
  );
};

export default SubmitButton;
