import React, { FC, useCallback, useEffect, useRef, useState } from 'react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '../ui/dialog';
import TPPrice from './TPPrice';
import Size from './Size';
import { useOrderService } from '@/services/OrderService/OrderServiceProvider';
import { Form } from '../ui/form';
import { TokenChain, OrderType } from '@/services/OrderService/types';
import { cn } from '@/lib/utils';
import SubmitButton from './SubmitButton';
import { useTranslations } from 'next-intl';
import Rows from './Rows';

const ClosePositionModal: FC<{
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  trigger?: React.ReactNode;
  entryPriceInUSD: string | undefined;
}> = ({ open, onOpenChange, trigger, entryPriceInUSD }) => {
  const t = useTranslations();
  const [isOpen, setIsOpen] = useState(open);
  const { form, tradingToken, calculator, orderType } = useOrderService();
  const initialValuesSet = useRef(false);
  const isPerps = tradingToken.chain === TokenChain.HyperPerps;

  const handleOpenChange = useCallback(
    (open: boolean) => {
      setIsOpen(open);
      onOpenChange?.(open);
    },
    [onOpenChange],
  );
  const handleClose = useCallback(() => {
    handleOpenChange(false);
    form.setValue('hyperliquid.reduceOnly', true);
    calculator.handlePayPriceInUSDChange({
      value: tradingToken.currentPriceInUSD,
    });
    calculator.handlePayAmountInUSDChange({
      value: tradingToken.balanceInUSD,
    });
  }, [
    calculator,
    form,
    handleOpenChange,
    tradingToken.balanceInUSD,
    tradingToken.currentPriceInUSD,
  ]);

  useEffect(() => {
    setIsOpen(open);
  }, [open]);
  useEffect(() => {
    form.setValue('hyperliquid.reduceOnly', true);
  }, [form]);
  useEffect(() => {
    if (
      initialValuesSet.current ||
      !tradingToken.balanceInUSD ||
      !tradingToken.currentPriceInUSD ||
      !isOpen
    ) {
      return;
    }
    calculator.handlePayPriceInUSDChange({
      value: tradingToken.currentPriceInUSD,
    });
    calculator.handlePayAmountInPercentageOfBalanceChange({
      value: '100',
    });

    initialValuesSet.current = true;
  }, [
    calculator,
    isOpen,
    tradingToken.balanceInUSD,
    tradingToken.currentPriceInUSD,
  ]);
  useEffect(() => {
    if (!isOpen) {
      initialValuesSet.current = false;
    }
  }, [isOpen]);

  return (
    <Dialog open={isOpen} onOpenChange={handleOpenChange}>
      {trigger && <DialogTrigger asChild>{trigger}</DialogTrigger>}
      <DialogContent className="bg-white-100-gradient border-white-200 max-w-[400px]! gap-5 px-4 pt-5 pb-4 backdrop-blur-[50px]">
        <DialogHeader>
          <DialogTitle className="flex justify-center text-base font-normal">
            {isPerps
              ? orderType === OrderType.LIMIT
                ? t('Limit Close')
                : t('Market Close')
              : orderType === OrderType.LIMIT
                ? t('Limit Sell')
                : t('Market Sell')}
          </DialogTitle>
          <DialogDescription className="-mt-1 text-center text-slate-500">
            {isPerps
              ? orderType === OrderType.LIMIT
                ? t('Closes_your_position_at_the_limit_price')
                : t('Closes_your_position_immediately')
              : orderType === OrderType.LIMIT
                ? t('Sells_your_position_at_the_limit_price')
                : t('Sells_your_position_immediately')}
          </DialogDescription>
        </DialogHeader>
        <div className={cn('flex flex-col gap-3', '[&+button]:top-5')}>
          <Form {...form}>
            <form className="mb-4 flex flex-col gap-3 text-xs">
              <TPPrice />
              <Size />
            </form>
          </Form>
          <Rows entryPriceInUSD={entryPriceInUSD} />
          <SubmitButton onClose={handleClose} />
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default ClosePositionModal;
