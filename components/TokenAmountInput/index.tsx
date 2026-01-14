import { Separator } from '@/components/ui/separator';
import { ArrowUpDown } from 'lucide-react';
import React, { FC, useCallback, useEffect, useState } from 'react';
import {
  NumberFormatValues,
  NumericFormat,
  SourceInfo,
} from 'react-number-format';
import useMeasure from 'react-use/lib/useMeasure';
import { isValidNumber } from '@/lib/isValidNumber';
import { Button } from '@/components/ui/button';
import { motion } from 'framer-motion';
import { cn } from '@/lib/utils';
import numbro from 'numbro';
import { UseFormReturn } from 'react-hook-form';
import { TradeCalculatorFormFieldValues } from '@/services/OrderService/hooks/use-trade-calculator/schema';
import { useTradeCalculator } from '@/services/OrderService/hooks/use-trade-calculator';

const TokenAmountInput: FC<{
  form: UseFormReturn<
    TradeCalculatorFormFieldValues & { amountMethod: 'usd' | 'native' }
  >;
  calculator: ReturnType<typeof useTradeCalculator>;
  token: {
    amountInNative: string;
    amountInUSD: string;
    displaySymbol: string;
  };
  disabled: boolean;
  handleSubmit: (e: React.MouseEvent) => void;
  isLoading: boolean;
}> = ({ form, calculator, token, disabled, handleSubmit, isLoading }) => {
  const [ref, { width }] = useMeasure<HTMLDivElement>();
  const [isShaking, setIsShaking] = useState(false);
  const [isAnimating, setIsAnimating] = useState(false);
  const [formattedAmount, setFormattedAmount] = useState<string | null>(null);

  const amountMethod = form.watch('amountMethod');
  const payAmountInNative = form.watch('core.pay.amountInNative');
  const payAmountInUSD = form.watch('core.pay.amountInUSD');

  const value = amountMethod === 'usd' ? payAmountInUSD : payAmountInNative;

  const getFontSize = useCallback((text: string) => {
    const textLength = text.replace(/,/g, '').replace(/\./g, '').length;
    if (textLength > 25) return 17;
    if (textLength > 23) return 18;
    if (textLength > 21) return 19;
    if (textLength > 19) return 20;
    if (textLength > 17) return 22;
    if (textLength > 15) return 23;
    if (textLength > 13) return 25;
    if (textLength > 11) return 28;
    if (textLength > 9) return 32;
    if (textLength > 7) return 36;
    return 40;
  }, []);

  const fontSize = getFontSize(formattedAmount || '');

  const MAX_AMOUNT = 999999999999999999999999999; // 1 billion

  const formatNumber = useCallback((value: string | number) => {
    const stringValue = typeof value === 'string' ? value : String(value);

    const parts = stringValue.split('.');
    const integerPart = parts[0];
    const decimalPart = parts[1];

    const formattedInteger = integerPart.replace(/\B(?=(\d{3})+(?!\d))/g, ',');

    return decimalPart
      ? `${formattedInteger}.${decimalPart}`
      : formattedInteger;
  }, []);

  const triggerShake = useCallback(() => {
    if (isAnimating) return;

    setIsAnimating(true);
    setIsShaking(false);
    requestAnimationFrame(() => {
      setIsShaking(true);
    });
  }, [isAnimating]);

  const handleChange = useCallback(
    (values: NumberFormatValues, sourceInfo: SourceInfo) => {
      setFormattedAmount(values.formattedValue);
      if (sourceInfo.source === 'event') {
        if (amountMethod === 'usd') {
          calculator.handlePayAmountInUSDChange({
            value: values.value,
          });
        } else {
          calculator.handlePayAmountInNativeChange({
            value: values.value,
          });
        }
      }
    },
    [amountMethod, calculator],
  );

  const handleClickMax = useCallback(() => {
    calculator.handlePayAmountInNativeChange({
      value: token.amountInNative ?? '0',
    });
  }, [calculator, token.amountInNative]);

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      if (e.key === 'Enter' && disabled && !isLoading) {
        const mockEvent = {
          preventDefault: () => {},
          stopPropagation: () => {},
        } as React.MouseEvent;
        handleSubmit(mockEvent);
      }
    },
    [disabled, isLoading, handleSubmit],
  );
  useEffect(() => {
    setFormattedAmount(() => {
      return isValidNumber(value)
        ? numbro(value).format({
            thousandSeparated: true,
            optionalMantissa: false,
            trimMantissa: false,
          })
        : '0';
    });
  }, [value]);

  return (
    <motion.div
      className="flex h-[88px] flex-col items-center justify-center gap-2"
      animate={{
        x: isShaking ? [0, -8, 8, -4, 4, 0] : 0,
      }}
      transition={{
        duration: 0.4,
        ease: 'easeInOut',
      }}
      onAnimationComplete={() => {
        if (isShaking) {
          setIsShaking(false);
          setTimeout(() => {
            setIsAnimating(false);
          }, 200);
        }
      }}
      style={{
        willChange: isShaking ? 'transform' : 'auto',
      }}
    >
      <div
        ref={ref}
        style={{
          fontSize,
        }}
        className="fixed top-[9999px] left-[9999px] flex -translate-x-[99999px] -translate-y-[99999px] items-center gap-2 opacity-0"
      >
        <span className="">{formattedAmount}</span>
        <span className="text-slate-500">
          {amountMethod === 'usd' ? 'USD' : token.displaySymbol}
        </span>
      </div>
      <div
        style={{ width, fontSize }}
        className={cn(
          'flex w-full items-center justify-center gap-2 overflow-hidden',
        )}
      >
        <NumericFormat
          className="w-full text-right placeholder:text-slate-500 focus-visible:ring-0 focus-visible:outline-none"
          value={value}
          autoFocus={true}
          onValueChange={handleChange}
          onKeyDown={handleKeyDown}
          key={amountMethod}
          isAllowed={(amount) => {
            if (amount.floatValue === undefined) {
              return true;
            }
            if (
              amount.floatValue > MAX_AMOUNT ||
              amount.formattedValue.replace(/,/g, '').replace(/\./g, '')
                .length > 27
            ) {
              triggerShake();
              return false;
            }
            return amount.floatValue >= 0;
          }}
          thousandSeparator
          placeholder="0"
        />
        <span className={cn(value ? 'text-slate-50' : 'text-slate-500')}>
          {amountMethod === 'usd' ? 'USD' : token.displaySymbol}
        </span>
      </div>

      <div className="flex items-center gap-2 text-xs text-slate-500">
        <Button
          variant="text"
          className="flex cursor-pointer items-center gap-2"
          onClick={(e: React.MouseEvent) => {
            e.preventDefault();
            e.stopPropagation();
            if (amountMethod === 'usd') {
              form.setValue('amountMethod', 'native');
            } else {
              form.setValue('amountMethod', 'usd');
            }
          }}
        >
          <span className="text-sm transition-colors duration-200">
            {amountMethod === 'usd'
              ? isValidNumber(payAmountInNative)
                ? `${formatNumber(payAmountInNative)} ${token.displaySymbol}`
                : `0.00 ${token.displaySymbol || ''}`
              : isValidNumber(payAmountInUSD)
                ? `$ ${formatNumber(payAmountInUSD)}`
                : `$ 0.00`}
          </span>
          <ArrowUpDown className="size-3.5 transition-colors duration-200" />
        </Button>
        <Separator orientation="vertical" className="bg-dark-600 h-[12px]!" />
        <Button
          variant="text"
          className="cursor-pointer transition-colors duration-200"
          onClick={(e: React.MouseEvent) => {
            e.preventDefault();
            e.stopPropagation();
            handleClickMax();
          }}
        >
          MAX
        </Button>
      </div>
    </motion.div>
  );
};

export default TokenAmountInput;
