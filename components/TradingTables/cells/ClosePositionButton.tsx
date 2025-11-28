import { Button } from '@/components/ui/button';
import React, { FC, useCallback, useState } from 'react';
import ClosePosition from '@/components/ClosePosition';
import { useTranslations } from 'next-intl';
import { TokenParams } from '@/services/OrderService/hooks/useToken/types';
import { OrderType, TradeAction } from '@/services/OrderService/types';
import { useIsMobile } from '@/hooks/use-mobile';

const ClosePositionButton: FC<{
  orderType: OrderType;
  tradeAction: TradeAction;
  payToken: TokenParams;
  receiveToken: TokenParams;
  entryPriceInUSD: string | undefined;
}> = ({ orderType, tradeAction, payToken, receiveToken, entryPriceInUSD }) => {
  const t = useTranslations();
  const [open, setOpen] = useState(false);
  const isMobile = useIsMobile();

  const handleClosePosition = useCallback(
    (e: React.MouseEvent<HTMLButtonElement>) => {
      setOpen(true);
      e.stopPropagation();
    },
    [],
  );

  return (
    <>
      {isMobile ? (
        <Button
          variant="destructive"
          className="h-[30px] rounded-md px-3 font-sans text-xs"
          onClick={handleClosePosition}
        >
          {orderType === OrderType.MARKET
            ? t('Market_Close')
            : t('Limit_Close')}
        </Button>
      ) : (
        <Button
          variant="destructive"
          className="h-6 rounded-md px-2 font-sans text-xs"
          onClick={handleClosePosition}
        >
          {orderType === OrderType.MARKET ? t('Market_Order') : t('Limit')}
        </Button>
      )}
      <ClosePosition
        open={open}
        onOpenChange={setOpen}
        orderType={orderType}
        tradeAction={tradeAction}
        payToken={payToken}
        receiveToken={receiveToken}
        entryPriceInUSD={entryPriceInUSD}
      />
    </>
  );
};

export default ClosePositionButton;
