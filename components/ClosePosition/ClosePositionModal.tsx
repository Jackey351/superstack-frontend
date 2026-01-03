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
import BigNumber from 'bignumber.js';
import { useTranslations } from 'next-intl';
import { formatNumber } from '../DisplayNumber';
import { Checkbox } from '../ui/checkbox';
import { useCrossMargin } from '@/context/crossMargin';

const ClosePositionModal: FC<{
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  trigger?: React.ReactNode;
  entryPriceInUSD: string | undefined;
}> = ({ open, onOpenChange, trigger, entryPriceInUSD }) => {
  const t = useTranslations();
  const [isOpen, setIsOpen] = useState(open);
  const [repayCredit, setRepayCredit] = useState(false);
  const { form, tradingToken, isLongOrder, calculator, orderType } =
    useOrderService();
  const { accountMode } = useCrossMargin();

  // Mock data
  const mockOutstandingBorrow = '60.320';
  const mockRepayAmount = '10.32';
  const mockRemainingDebt = '48.11';
  const payPriceInUSD = form.watch('core.pay.priceInUSD');
  const payAmountInNative = form.watch('core.pay.amountInNative');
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

  const estimatedClosedPnL = isLongOrder
    ? BigNumber(entryPriceInUSD ?? '0')
        .minus(payPriceInUSD)
        .multipliedBy(payAmountInNative)
    : BigNumber(payPriceInUSD)
        .minus(entryPriceInUSD ?? '0')
        .multipliedBy(payAmountInNative);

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
          {accountMode === 'unified' && (
            <div className="flex flex-col gap-3">
              <div className="flex items-center justify-between">
                <label className="flex cursor-pointer items-center gap-2">
                  <Checkbox
                    checked={repayCredit}
                    onCheckedChange={(checked) =>
                      setRepayCredit(checked === true)
                    }
                  />
                  <span className="text-sm text-slate-50">
                    {t('Repay Credit')}
                  </span>
                </label>
                <span className="text-sm text-slate-500">
                  {mockOutstandingBorrow} USDC {t('outstanding')}
                </span>
              </div>
              {repayCredit && (
                <>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-slate-500">
                      {t('Repay amount')}
                    </span>
                    <span className="text-sm text-slate-50">
                      {mockRepayAmount} USDC
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-slate-500">
                      {t('Remaining debt')}
                    </span>
                    <span className="text-sm text-slate-50">
                      {mockRemainingDebt} USDC
                    </span>
                  </div>
                </>
              )}
            </div>
          )}
          {!estimatedClosedPnL.isNaN() && (
            <div className="flex items-center justify-center gap-2 text-sm text-slate-500">
              {t('Estimated_closed_PnL')}:{' '}
              <span
                className={cn(
                  estimatedClosedPnL.isGreaterThan(0)
                    ? 'text-green-500'
                    : estimatedClosedPnL.isLessThan(0)
                      ? 'text-red-500'
                      : 'text-slate-500',
                )}
              >
                {estimatedClosedPnL.gt(0) ? '+' : ''}
                {formatNumber({
                  amount: estimatedClosedPnL,
                  output: 'currency',
                })}
              </span>
            </div>
          )}
          <SubmitButton onClose={handleClose} />
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default ClosePositionModal;
