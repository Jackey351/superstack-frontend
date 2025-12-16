import React, { FC, useCallback, useEffect, useRef, useState } from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '../ui/dialog';
import { useOrderService } from '@/services/OrderService/OrderServiceProvider';
import { TradeSide, OrderType } from '@/services/OrderService/types';
import SubmitButton from './SubmitButton';
import BigNumber from 'bignumber.js';
import { useTranslations } from 'next-intl';
import numbro from 'numbro';
import { formatPerpsPrice } from '@/lib/perpsPriceFormatter';
import { useLiquidationPrice } from '@/hooks/use-liquidation-price';

const ReversePositionModal: FC<{
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  trigger?: React.ReactNode;
  currentPositionSize: string;
}> = ({ open, onOpenChange, trigger, currentPositionSize }) => {
  const t = useTranslations();
  const [isOpen, setIsOpen] = useState(open);
  const { form, tradingToken, calculator, isLongOrder, isOpenPosition } =
    useOrderService();
  const initialValuesSet = useRef(false);

  // Calculate the size for reverse (2x current position)
  const reverseSize = BigNumber(currentPositionSize).multipliedBy(2).toString();

  // Use the shared liquidation price hook
  const liquidationPrice = useLiquidationPrice({
    tradingToken,
    size: reverseSize,
    orderType: OrderType.MARKET,
    isBuyOrder: isLongOrder,
    isReduceOnly: false,
    isOpenPosition,
    receivePriceInUSD: undefined,
  });

  const handleOpenChange = useCallback(
    (open: boolean) => {
      setIsOpen(open);
      onOpenChange?.(open);
    },
    [onOpenChange],
  );

  const handleClose = useCallback(() => {
    handleOpenChange(false);
    form.setValue('hyperliquid.reduceOnly', false);
    calculator.handlePayPriceInUSDChange({
      value: tradingToken.currentPriceInUSD,
    });
    calculator.handlePayAmountInUSDChange({
      value: '0',
    });
  }, [calculator, form, handleOpenChange, tradingToken.currentPriceInUSD]);

  useEffect(() => {
    setIsOpen(open);
  }, [open]);

  useEffect(() => {
    form.setValue('hyperliquid.reduceOnly', false);
  }, [form]);

  useEffect(() => {
    if (
      initialValuesSet.current ||
      !tradingToken.currentPriceInUSD ||
      !isOpen ||
      !currentPositionSize
    ) {
      return;
    }

    calculator.handlePayPriceInUSDChange({
      value: tradingToken.currentPriceInUSD,
    });

    // Set the size to 2x the current position (to close current + open opposite)
    const reverseSizeInUSD = BigNumber(currentPositionSize)
      .multipliedBy(tradingToken.currentPriceInUSD)
      .multipliedBy(2)
      .toString();

    calculator.handlePayAmountInUSDChange({
      value: reverseSizeInUSD,
    });

    initialValuesSet.current = true;
  }, [calculator, isOpen, tradingToken.currentPriceInUSD, currentPositionSize]);

  useEffect(() => {
    if (!isOpen) {
      initialValuesSet.current = false;
    }
  }, [isOpen]);

  // Determine the action direction
  const fromSide = isLongOrder ? TradeSide.Short : TradeSide.Long;
  const toSide = isLongOrder ? TradeSide.Long : TradeSide.Short;

  return (
    <Dialog open={isOpen} onOpenChange={handleOpenChange}>
      {trigger && <DialogTrigger asChild>{trigger}</DialogTrigger>}
      <DialogContent className="bg-white-100-gradient border-white-200 max-w-[400px] gap-5 px-4 pt-5 pb-4 backdrop-blur-[50px] sm:max-w-[400px]">
        <DialogHeader>
          <DialogTitle className="flex justify-center text-base font-normal">
            {t('Reverse Position')}
          </DialogTitle>
        </DialogHeader>
        <div className="flex flex-col gap-4">
          {/* Action */}
          <div className="flex items-center justify-between text-sm">
            <span className="text-slate-500">{t('Action')}</span>
            <div className="flex items-center gap-2">
              <span
                className={
                  fromSide === TradeSide.Long
                    ? 'text-green-500'
                    : 'text-red-500'
                }
              >
                {t(fromSide)}
              </span>
              <span className="text-slate-400">→</span>
              <span
                className={
                  toSide === TradeSide.Long ? 'text-green-500' : 'text-red-500'
                }
              >
                {t(toSide)}
              </span>
            </div>
          </div>

          {/* Size */}
          <div className="flex items-center justify-between text-sm">
            <span className="text-slate-500">{t('Size')}</span>
            <span className="font-mono text-[13px]">
              {numbro(currentPositionSize).format({
                thousandSeparated: true,
                mantissa: 4,
                trimMantissa: true,
              })}{' '}
              {tradingToken.symbol}
            </span>
          </div>

          {/* Price */}
          <div className="flex items-center justify-between text-sm">
            <span className="text-slate-500">{t('Price')}</span>
            <span>{t('Market')}</span>
          </div>

          {/* Est. Liquidation Price */}
          <div className="flex items-center justify-between text-sm">
            <span className="text-slate-500">
              {t('Est. Liquidation Price')}
            </span>
            <span className="font-mono text-[13px]">
              {liquidationPrice !== null && !Number.isNaN(liquidationPrice)
                ? `$${numbro(
                    formatPerpsPrice(
                      BigNumber(liquidationPrice),
                      tradingToken.sizeDecimals,
                      true,
                    ),
                  ).format({
                    thousandSeparated: true,
                    mantissa: 2,
                  })}`
                : '—'}
            </span>
          </div>

          <SubmitButton onClose={handleClose} />
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default ReversePositionModal;
