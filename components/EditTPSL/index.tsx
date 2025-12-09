import OrderServiceProvider from '@/services/OrderService/OrderServiceProvider';
import React, { FC } from 'react';
import EditTPSLModal from './EditTPSLModal';
import { EditTPSLProvider } from './context';
import { TokenParams } from '@/services/OrderService/hooks/useToken/types';
import { TradeIntent, TradeSide } from '@/services/OrderService/types';

const EditTPSL: FC<{
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  trigger?: React.ReactNode;
  payToken: TokenParams;
  receiveToken: TokenParams;
  amountInUSD?: string;
  entryPriceInUSD?: string;
  positionSide?: TradeSide;
  isPositionTPSL?: boolean;
  initialTPTriggerPriceInUSD?: string;
  initialSLTriggerPriceInUSD?: string;
}> = ({
  open,
  onOpenChange,
  trigger,
  payToken,
  receiveToken,
  amountInUSD,
  entryPriceInUSD,
  positionSide,
  isPositionTPSL,
}) => {
  return (
    <OrderServiceProvider
      source="Edit TPSL Button"
      active
      payToken={payToken}
      receiveToken={receiveToken}
      tpsl={{
        entryPriceInUSD,
        positionAmountInUSD: amountInUSD,
      }}
      tradeAction={{
        side: positionSide || TradeSide.Long,
        intent: TradeIntent.Open,
      }}
    >
      <EditTPSLProvider isPositionTPSL={isPositionTPSL ?? true}>
        <EditTPSLModal
          open={open}
          onOpenChange={onOpenChange}
          trigger={trigger}
        />
      </EditTPSLProvider>
    </OrderServiceProvider>
  );
};

export default EditTPSL;
