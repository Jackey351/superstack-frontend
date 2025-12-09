import OrderServiceProvider from '@/services/OrderService/OrderServiceProvider';
import React, { FC } from 'react';
import ClosePositionModal from './ClosePositionModal';
import { TokenParams } from '@/services/OrderService/hooks/useToken/types';
import { OrderType, TradeAction } from '@/services/OrderService/types';

const ClosePosition: FC<{
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  trigger?: React.ReactNode;
  payToken: TokenParams;
  receiveToken: TokenParams;
  orderType: OrderType;
  tradeAction: TradeAction;
  entryPriceInUSD: string | undefined;
}> = ({
  open,
  onOpenChange,
  trigger,
  payToken,
  receiveToken,
  orderType,
  tradeAction,
  entryPriceInUSD,
}) => {
  return (
    <OrderServiceProvider
      source="Close Position Button"
      active
      payToken={payToken}
      receiveToken={receiveToken}
      defaultOrderType={orderType}
      tradeAction={tradeAction}
    >
      <ClosePositionModal
        open={open}
        onOpenChange={onOpenChange}
        trigger={trigger}
        entryPriceInUSD={entryPriceInUSD}
      />
    </OrderServiceProvider>
  );
};

export default ClosePosition;
