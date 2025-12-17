import OrderServiceProvider from '@/services/OrderService/OrderServiceProvider';
import React, { FC } from 'react';
import ReversePositionModal from './ReversePositionModal';
import { TokenParams } from '@/services/OrderService/hooks/useToken/types';
import { OrderType, TradeAction } from '@/services/OrderService/types';

const ReversePosition: FC<{
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  trigger?: React.ReactNode;
  payToken: TokenParams;
  receiveToken: TokenParams;
  orderType: OrderType;
  tradeAction: TradeAction;
  currentPositionSize: string;
}> = ({
  open,
  onOpenChange,
  trigger,
  payToken,
  receiveToken,
  orderType,
  tradeAction,
  currentPositionSize,
}) => {
  return (
    <OrderServiceProvider
      source="Reverse Position Button"
      active
      payToken={payToken}
      receiveToken={receiveToken}
      defaultOrderType={orderType}
      tradeAction={tradeAction}
    >
      <ReversePositionModal
        open={open}
        onOpenChange={onOpenChange}
        trigger={trigger}
        currentPositionSize={currentPositionSize}
      />
    </OrderServiceProvider>
  );
};

export default ReversePosition;
