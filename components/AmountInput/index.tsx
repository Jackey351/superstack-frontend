import React, { ReactNode, useCallback, useEffect, useRef } from 'react';
import { FieldPath, FieldValues, UseFormReturn } from 'react-hook-form';
import { FormControl, FormField, FormItem } from '../ui/form';
import {
  NumberFormatValues,
  NumericFormat,
  SourceInfo,
} from 'react-number-format';
import { cn } from '@/lib/utils';
import { isValidNumber } from '@/lib/isValidNumber';
import NumberFlow from '@number-flow/react';
import { DefaultSkeleton } from '../Skeleton/DefaultSkeleton';

const AmountInput = <TFieldValues extends FieldValues = FieldValues>({
  ref,
  className,
  titleClassName,
  subtitleClassName,
  footerClassName,
  subFooterClassName,
  suffixClassName,
  prefixClassName,
  title,
  subtitle,
  footer,
  subFooter,
  suffix,
  prefix,
  form,
  name,
  min = 0,
  max,
  placeholder,
  value,
  onChange,
  onValueChange,
  inputClassName,
  onKeyDown,
  onFocus,
  onBlur,
  isAllowed,
  shouldRestoreInvalidValueOnBlur = false,
  size = 'md',
  fixedDecimalScale = false,
  decimalScale,
  disabled = false,
  onMouseEnter,
  onMouseLeave,
  animated = false,
  isLoading = false,
}: {
  ref?: React.RefObject<HTMLDivElement>;
  className?: string;
  inputClassName?: string;
  titleClassName?: string;
  subtitleClassName?: string;
  footerClassName?: string;
  subFooterClassName?: string;
  suffixClassName?: string;
  prefixClassName?: string;
  title?: ReactNode;
  subtitle?: ReactNode;
  footer?: ReactNode;
  subFooter?: ReactNode;
  suffix?: ReactNode;
  prefix?: ReactNode;
  form: UseFormReturn<TFieldValues>;
  name: FieldPath<TFieldValues>;
  min?: number;
  max?: number;
  placeholder?: string;
  shouldRestoreInvalidValueOnBlur?: boolean;
  value?: string;
  onChange?: (value: string) => void;
  onValueChange?: (values: NumberFormatValues, sourceInfo: SourceInfo) => void;
  onKeyDown?: (e: React.KeyboardEvent<HTMLInputElement>) => void;
  onFocus?: (e: React.FocusEvent<HTMLInputElement>) => void;
  onBlur?: (e: React.FocusEvent<HTMLInputElement>) => void;
  isAllowed?: (values: NumberFormatValues) => boolean;
  size?: 'sm' | 'md';
  fixedDecimalScale?: boolean;
  decimalScale?: number;
  disabled?: boolean;
  onMouseEnter?: (e: React.MouseEvent<HTMLDivElement>) => void;
  onMouseLeave?: (e: React.MouseEvent<HTMLDivElement>) => void;
  animated?: boolean;
  isLoading?: boolean;
}) => {
  const valueFromForm = form.watch(name);
  const lastValidValue = useRef<string | null>(null);
  const [isFocused, setIsFocused] = React.useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleValueChange = useCallback(
    (values: NumberFormatValues, sourceInfo: SourceInfo) => {
      onValueChange?.(values, sourceInfo);
      if (sourceInfo.source === 'prop') {
        return;
      }
      onChange?.(values.value);
    },
    [onChange, onValueChange],
  );
  const handleValueFocus = useCallback(
    (e: React.FocusEvent<HTMLInputElement>) => {
      setIsFocused(true);
      // make sure the cursor is at the end of the input when receive focus
      const input = e.target as HTMLInputElement;
      setTimeout(() => {
        const length = input.value.length;
        input.setSelectionRange(length, length);
      }, 0);
      onFocus?.(e);
    },
    [onFocus],
  );

  const handleValueBlur = useCallback(
    (e: React.FocusEvent<HTMLInputElement>) => {
      setIsFocused(false);
      if (
        shouldRestoreInvalidValueOnBlur &&
        !isValidNumber(value) &&
        isValidNumber(lastValidValue.current)
      ) {
        if (onChange) {
          onChange(lastValidValue.current);
        } else if (onValueChange) {
          onValueChange(
            {
              value: lastValidValue.current,
              floatValue: parseFloat(lastValidValue.current),
              formattedValue: lastValidValue.current,
            },
            { source: 'event' } as SourceInfo,
          );
        }
      }
      onBlur?.(e);
    },
    [shouldRestoreInvalidValueOnBlur, value, onBlur, onChange, onValueChange],
  );

  const handleNumberFlowClick = useCallback(() => {
    if (inputRef.current) {
      inputRef.current.focus();
      // make sure the cursor is at the end of the input when focus
      setTimeout(() => {
        if (inputRef.current) {
          const length = inputRef.current.value.length;
          inputRef.current.setSelectionRange(length, length);
        }
      }, 0);
    }
  }, []);

  useEffect(() => {
    if (isValidNumber(value)) {
      lastValidValue.current = value;
    } else if (isValidNumber(valueFromForm)) {
      lastValidValue.current = valueFromForm;
    }
  }, [value, valueFromForm]);

  return (
    <div
      className={cn(
        'flex w-full flex-col rounded-lg border border-white/5 bg-black/40',
        {
          'gap-2 px-3 py-3': size === 'md',
          'gap-1 px-3 py-2': size === 'sm',
        },
        className,
      )}
      ref={ref}
      onMouseEnter={onMouseEnter}
      onMouseLeave={onMouseLeave}
    >
      {(title || subtitle) && (
        <div
          className={cn(
            'flex h-3 w-full flex-row items-center justify-between text-xs',
          )}
        >
          <span className={cn('text-slate-500', titleClassName)}>{title}</span>
          <span
            className={cn(
              'flex flex-row items-center gap-1 text-slate-500',
              subtitleClassName,
            )}
          >
            {subtitle}
          </span>
        </div>
      )}
      <div className="flex h-5 w-full flex-row items-center justify-between gap-1">
        <div className="flex h-5 w-full flex-1 flex-row items-center gap-1">
          {prefix && (
            <div
              className={cn(
                'flex flex-row items-center justify-center text-base text-slate-500',
                prefixClassName,
              )}
            >
              {prefix}
            </div>
          )}
          <FormField
            control={form.control}
            name={name}
            render={({ field }) => {
              const currentValue = value ?? field.value;
              const shouldShowAnimation = animated && !isFocused;
              const numericValue = parseFloat(currentValue) || 0;

              return (
                <FormItem className="relative flex-1">
                  <FormControl>
                    <div className="relative">
                      {isLoading && (
                        <div className="absolute inset-0 flex h-full w-full items-center">
                          <DefaultSkeleton className="h-4 w-full" />
                        </div>
                      )}
                      {/* Always render the input but hide it when showing animation */}
                      <NumericFormat
                        getInputRef={inputRef}
                        fixedDecimalScale={fixedDecimalScale}
                        decimalScale={decimalScale}
                        value={currentValue}
                        thousandSeparator
                        onValueChange={handleValueChange}
                        onKeyDown={onKeyDown}
                        isAllowed={(values) => {
                          if (isAllowed) {
                            return isAllowed(values);
                          }
                          const { floatValue } = values;
                          if (typeof floatValue === 'number') {
                            if (typeof max === 'number') {
                              return floatValue >= min && floatValue <= max;
                            }
                            return floatValue >= min;
                          }
                          return true;
                        }}
                        className={cn(
                          'flex h-full w-full flex-row items-center justify-start bg-transparent font-mono text-slate-50 placeholder:!font-mono placeholder:text-slate-500 focus:outline-none',
                          {
                            'text-base': size === 'md',
                            'text-xs': size === 'sm',
                            'pointer-events-none opacity-0':
                              (shouldShowAnimation && !isFocused) || isLoading,
                          },
                          inputClassName,
                        )}
                        placeholder={placeholder}
                        onFocus={handleValueFocus}
                        onBlur={handleValueBlur}
                        disabled={disabled}
                      />

                      {/* Overlay NumberFlow when animation should show */}
                      {shouldShowAnimation && !isFocused && (
                        <div
                          className={cn(
                            'absolute inset-0 flex h-full w-full cursor-text flex-row items-center justify-start bg-transparent font-mono text-slate-50',
                            {
                              'text-base': size === 'md',
                              'text-xs': size === 'sm',
                            },
                            inputClassName,
                          )}
                          onClick={handleNumberFlowClick}
                        >
                          <NumberFlow
                            value={numericValue}
                            format={{
                              minimumFractionDigits: fixedDecimalScale
                                ? decimalScale
                                : 0,
                              maximumFractionDigits: decimalScale || 8,
                              useGrouping: true,
                            }}
                            transformTiming={{
                              duration: 300,
                              easing: 'ease-out',
                            }}
                            spinTiming={{ duration: 250, easing: 'ease-out' }}
                            opacityTiming={{
                              duration: 150,
                              easing: 'ease-out',
                            }}
                            className="font-mono"
                          />
                        </div>
                      )}
                    </div>
                  </FormControl>
                </FormItem>
              );
            }}
          />
        </div>
        <div
          className={cn(
            'flex min-w-4 flex-row items-center justify-center text-lg',
            suffixClassName,
          )}
        >
          {suffix}
        </div>
      </div>
      {(footer || subFooter) && (
        <div
          className={cn(
            'flex h-4 w-full flex-row items-center justify-between font-mono',
            {
              'text-xs': size === 'md',
              'text-[10px]': size === 'sm',
            },
          )}
        >
          <span
            className={cn('cursor-pointer text-slate-500', footerClassName)}
          >
            {footer}
          </span>
          <span
            className={cn(
              'flex flex-row items-center gap-1 text-slate-500',
              subFooterClassName,
            )}
          >
            {subFooter}
          </span>
        </div>
      )}
    </div>
  );
};

export default AmountInput;
