import { TokenChain } from '@/services/OrderService/types';
import BigNumber from 'bignumber.js';
import numbro from 'numbro';
import React, { FC, useCallback, useEffect, useState } from 'react';
import { Button } from '../ui/button';
import { useCancelOrder } from '@/services/OrderService/hooks/order/useCancelOrder';
import { toast } from 'sonner';
import { Loader2 } from 'lucide-react';
import { useEditTPSLContext } from './context';
import { useTranslations } from 'next-intl';
import { useOpenOrders } from '@/hooks/use-open-orders';
import { usePositions } from '@/hooks/use-positions';
import { useOrderService } from '@/services/OrderService/OrderServiceProvider';

const CurrentTPSLOrder: FC<{
  type: 'tp' | 'sl';
}> = ({ type }) => {
  const { setAlreadyHasTPOrder, setAlreadyHasSLOrder } = useEditTPSLContext();
  const { tradingToken } = useOrderService();
  const [isLoading, setIsLoading] = useState(false);
  const cancelOrder = useCancelOrder();
  const { getPerpsTPSLOrders } = useOpenOrders();
  const { getPerpsPosition } = usePositions();
  const t = useTranslations();
  const [orderData, setOrderData] = useState({
    label: '',
    condition: '',
    description: '',
    orderId: -1,
  });

  const handleCancelOrder = useCallback(
    (orderId: number) => async () => {
      try {
        setIsLoading(true);
        switch (tradingToken.chain) {
          case TokenChain.HyperPerps: {
            await cancelOrder([
              {
                tokenId: tradingToken.symbol,
                orderId: orderId,
                orderMethod: TokenChain.HyperPerps,
              },
            ]);
            break;
          }
        }
        toast.success(t('Order cancelled'));
      } catch (error) {
        console.error(error);
        toast.error(String(error));
      } finally {
        setIsLoading(false);
      }
    },
    [cancelOrder, tradingToken.chain, tradingToken.symbol, t],
  );

  useEffect(() => {
    let label = '';
    let condition = '';
    let description = '';
    let orderId = -1;
    switch (tradingToken.chain) {
      case TokenChain.HyperPerps: {
        const position = getPerpsPosition({ tokenId: tradingToken.symbol });
        if (!position) {
          return;
        }
        const entryPrice = position.position.entryPx;
        const { tpOrder, slOrder } = getPerpsTPSLOrders(tradingToken.symbol);

        if (type === 'tp') {
          if (tpOrder) {
            setAlreadyHasTPOrder(true);
            const size =
              tpOrder.isPositionTpsl && BigNumber(tpOrder.sz).isEqualTo(0)
                ? BigNumber(position.position.szi).abs()
                : BigNumber(tpOrder.sz);
            const diff = Number(tpOrder.triggerPx) - Number(entryPrice);
            const profit = size.multipliedBy(diff);
            label = tpOrder.orderType;
            condition = tpOrder.triggerCondition;
            description = `${t('Expected profit')}: $${numbro(
              profit.toNumber(),
            ).format({
              mantissa: 2,
              thousandSeparated: true,
            })}`;
            orderId = tpOrder.oid;
          } else {
            setAlreadyHasTPOrder(false);
          }
        }

        if (type === 'sl') {
          if (slOrder) {
            setAlreadyHasSLOrder(true);
            const size =
              slOrder.isPositionTpsl && BigNumber(slOrder.sz).isEqualTo(0)
                ? BigNumber(position.position.szi).abs()
                : BigNumber(slOrder.sz);
            const diff = Number(slOrder.triggerPx) - Number(entryPrice);
            const profit = size.multipliedBy(diff);
            label = slOrder.orderType;
            condition = slOrder.triggerCondition;
            description = `${t('Expected loss')}: $${numbro(
              profit.toNumber(),
            ).format({
              mantissa: 2,
              thousandSeparated: true,
            })}`;
            orderId = slOrder.oid;
          } else {
            setAlreadyHasSLOrder(false);
          }
        }
        break;
      }
    }
    setOrderData({
      label,
      condition,
      description,
      orderId,
    });
  }, [
    getPerpsPosition,
    getPerpsTPSLOrders,
    setAlreadyHasSLOrder,
    setAlreadyHasTPOrder,
    t,
    tradingToken.chain,
    tradingToken.symbol,
    type,
  ]);

  if (orderData.orderId === -1) {
    return null;
  }

  return (
    <div className="flex items-baseline justify-between gap-2">
      <span className="text-slate-500">{orderData.label}</span>
      <div className="flex flex-col items-end">
        <div className="flex items-center gap-2">
          <span>{orderData.condition}</span>
          {isLoading ? (
            <Loader2 className="size-4 animate-spin text-red-500" />
          ) : (
            <Button
              variant="redText"
              className="h-auto px-0 py-0 font-sans text-xs"
              onClick={handleCancelOrder(orderData.orderId)}
              disabled={isLoading}
            >
              {t('Cancel')}
            </Button>
          )}
        </div>
        <span className="text-slate-500">{orderData.description}</span>
      </div>
    </div>
  );
};

export default CurrentTPSLOrder;
