import { Button } from '@/components/ui/button';
import React, { FC, useCallback, useState } from 'react';
import ReversePosition from '@/components/ReversePosition';
import { useTranslations } from 'next-intl';
import { TokenParams } from '@/services/OrderService/hooks/useToken/types';
import { OrderType, TradeAction } from '@/services/OrderService/types';
import { useIsMobile } from '@/hooks/use-mobile';

const ReversePositionButton: FC<{
  orderType: OrderType;
  tradeAction: TradeAction;
  payToken: TokenParams;
  receiveToken: TokenParams;
  currentPositionSize: string;
}> = ({
  orderType,
  tradeAction,
  payToken,
  receiveToken,
  currentPositionSize,
}) => {
  const t = useTranslations();
  const [open, setOpen] = useState(false);
  const isMobile = useIsMobile();

  const handleReversePosition = useCallback(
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
          onClick={handleReversePosition}
        >
          {t('Reverse')}
        </Button>
      ) : (
        <Button
          variant="destructive"
          className="h-6 rounded-md px-2 font-sans text-xs"
          onClick={handleReversePosition}
        >
          {t('Reverse')}
        </Button>
      )}
      <ReversePosition
        open={open}
        onOpenChange={setOpen}
        orderType={orderType}
        tradeAction={tradeAction}
        payToken={payToken}
        receiveToken={receiveToken}
        currentPositionSize={currentPositionSize}
      />
    </>
  );
};

export default ReversePositionButton;
