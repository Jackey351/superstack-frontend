import { orderSchema } from '@/services/OrderService/formSchema';
import { useEffect } from 'react';
import { UseFormReturn } from 'react-hook-form';
import { z } from 'zod';
import { useLimitOrder } from './limitOrder';
import { useStopMarketOrLimitOrder } from './stopMarketOrLimitOrder';
import { useTakeProfit } from './takeProfit';

export function useSendPriceChangeEventToTV(
  form: UseFormReturn<z.infer<typeof orderSchema>>,
) {
  const handleLimitOrder = useLimitOrder(form);
  const handleStopMarketOrLimitOrder = useStopMarketOrLimitOrder();
  const handleTakeProfit = useTakeProfit();

  useEffect(() => {
    handleLimitOrder();
    handleStopMarketOrLimitOrder();
    handleTakeProfit();
  }, [handleLimitOrder, handleStopMarketOrLimitOrder, handleTakeProfit]);
}
