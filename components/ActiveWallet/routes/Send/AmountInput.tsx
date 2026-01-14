import { Separator } from '@/components/ui/separator';
import { ArrowUpDown } from 'lucide-react';
import React, { FC, useCallback, useEffect, useRef, useState } from 'react';
import {
  NumberFormatValues,
  NumericFormat,
  SourceInfo,
} from 'react-number-format';
import useMeasure from 'react-use/lib/useMeasure';
import { UseFormReturn } from 'react-hook-form';
import { isValidNumber } from '@/lib/isValidNumber';
import { motion } from 'framer-motion';
import { TradeCalculatorFormFieldValues } from '@/services/OrderService/hooks/use-trade-calculator/schema';
import { cn } from '@/lib/utils';

export const MAX_AMOUNT = 999999999999999999999999999; // 1 billion

const AmountInput: FC<{
  form: UseFormReturn<TradeCalculatorFormFieldValues>;
  handleChangeAmount: (value: string) => void;
  handleClickMax: (e: React.MouseEvent<HTMLButtonElement>) => void;
  currentEditing: 'usd' | 'native';
  handleSwitchEditing: (e: React.MouseEvent) => void;
  tokenSymbol: string;
  tokenDecimals?: number;
  showSencondLine?: boolean;
  fontSizeCoefficient?: number;
  useMotion?: boolean;
  handleKeyDown?: React.KeyboardEventHandler<HTMLInputElement> | undefined;
}> = ({
  form,
  handleChangeAmount,
  handleClickMax,
  currentEditing,
  handleSwitchEditing,
  tokenSymbol,
  showSencondLine = true,
  fontSizeCoefficient = 1,
  useMotion = true,
  handleKeyDown,
}) => {
  const [formattedAmount, setFormattedAmount] = useState<string>('');
  const [ref, { width }] = useMeasure<HTMLDivElement>();
  const [isShaking, setIsShaking] = useState(false);
  const [isAnimating, setIsAnimating] = useState(false);
  const [stopListening, setStopListening] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const getFontSize = useCallback(
    (text: string, coefficient = fontSizeCoefficient) => {
      const textLength = text.replace(/,/g, '').replace(/\./g, '').length;

      let baseFontSize;
      if (textLength > 25) baseFontSize = 17 * coefficient;
      else if (textLength > 23) baseFontSize = 18 * coefficient;
      else if (textLength > 21) baseFontSize = 19 * coefficient;
      else if (textLength > 19) baseFontSize = 20 * coefficient;
      else if (textLength > 17) baseFontSize = 22 * coefficient;
      else if (textLength > 15) baseFontSize = 23 * coefficient;
      else if (textLength > 13) baseFontSize = 25 * coefficient;
      else if (textLength > 11) baseFontSize = 28 * coefficient;
      else if (textLength > 9) baseFontSize = 32 * coefficient;
      else if (textLength > 7) baseFontSize = 36 * coefficient;
      else baseFontSize = 40 * coefficient;

      const screenWidth =
        typeof window !== 'undefined' ? window.innerWidth : 1200;
      const maxAllowedWidth = screenWidth * 0.8;

      const estimatedTextWidth = 0.6 * baseFontSize * textLength;

      if (estimatedTextWidth > maxAllowedWidth) {
        const scaleFactor = maxAllowedWidth / estimatedTextWidth;
        return baseFontSize * scaleFactor;
      }

      return baseFontSize;
    },
    [fontSizeCoefficient],
  );
  const fontSize = getFontSize(formattedAmount);

  const payAmountInNative = form.watch('core.pay.amountInNative');
  const payAmountInUSD = form.watch('core.pay.amountInUSD');

  const value = currentEditing === 'usd' ? payAmountInUSD : payAmountInNative;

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
        handleChangeAmount(values.value);
      }
    },
    [handleChangeAmount],
  );

  useEffect(() => {
    if (stopListening) {
      return;
    }
    const el = inputRef.current;
    if (el) {
      const len = el.value.length;
      if (len > 0) {
        setTimeout(() => {
          el.setSelectionRange(len, len);
          setStopListening(true);
        }, 1);
      }
    }
  }, [inputRef.current?.value.length, stopListening]);

  const children = (
    <>
      <div
        ref={ref}
        style={{
          fontSize,
        }}
        className="fixed top-[9999px] left-[9999px] flex -translate-x-[99999px] -translate-y-[99999px] items-center gap-2 opacity-0"
      >
        <span className="">{formattedAmount || '0'}</span>
        <span className="text-slate-500">
          {currentEditing === 'usd' ? 'USD' : tokenSymbol}
        </span>
      </div>
      <div
        style={{ width, fontSize }}
        className={cn(
          'flex w-full items-center justify-center overflow-hidden',
          tokenSymbol === '$' && 'flex-row-reverse',
          tokenSymbol !== '$' && 'gap-2',
        )}
      >
        <NumericFormat
          className="w-full text-right placeholder:text-slate-500 focus-visible:ring-0 focus-visible:outline-none"
          value={value}
          getInputRef={inputRef}
          autoFocus={true}
          onValueChange={handleChange}
          key={currentEditing}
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
          onKeyDown={handleKeyDown}
        />
        <span
          className={cn(
            tokenSymbol === '$' && value ? 'text-slate-50' : 'text-slate-500',
          )}
        >
          {currentEditing === 'usd' ? 'USD' : tokenSymbol}
        </span>
      </div>
      {showSencondLine && (
        <div className="text-brand-primary flex items-center gap-2 text-xs">
          <div
            className="group flex cursor-pointer items-center gap-2"
            onClick={handleSwitchEditing}
          >
            <span className="text-sm transition-colors duration-200 group-hover:brightness-120">
              {currentEditing === 'usd'
                ? isValidNumber(payAmountInNative)
                  ? `${formatNumber(payAmountInNative)} ${tokenSymbol}`
                  : `0.00 ${tokenSymbol || ''}`
                : isValidNumber(payAmountInUSD)
                  ? `$ ${formatNumber(payAmountInUSD)}`
                  : `$ 0.00`}
            </span>
            <ArrowUpDown className="size-3.5 transition-colors duration-200 group-hover:brightness-120" />
          </div>
          <Separator orientation="vertical" className="bg-dark-600 h-[12px]!" />
          <button
            className="cursor-pointer transition-colors duration-200 hover:brightness-120"
            onClick={handleClickMax}
          >
            MAX
          </button>
        </div>
      )}
    </>
  );

  return useMotion ? (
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
      {children}
    </motion.div>
  ) : (
    <div className="flex h-[220px] flex-col items-center justify-center gap-2">
      {children}
    </div>
  );
};

export default AmountInput;
