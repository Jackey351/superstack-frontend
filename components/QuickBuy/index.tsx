import React, { FC } from 'react';
import BoltIcon from '@/public/bolt.svg';
import BombIcon from '@/public/bomb.svg';
import { NumericFormat } from 'react-number-format';
import { cn } from '@/lib/utils';
import { useQuickBuySetting } from './useQuickBuySetting';

const QuickBuy: FC<{
  type: 'buy' | 'sell';
  className?: string;
  inputWrapperClassName?: string;
  labelClassName?: string;
}> = ({ type, className, inputWrapperClassName, labelClassName }) => {
  const {
    quickBuy,
    quickSell,
    formattedBuy,
    formattedSell,
    isEditing,
    ref,
    width,
    handleEdit,
    handleValueChange,
    handleBlur,
    inputRef,
  } = useQuickBuySetting({ type });

  return (
    <div
      className={cn(
        'border-dark-800 flex !h-8 items-center rounded-md border',
        {
          'min-w-[150px]': type === 'buy',
          'min-w-[130px]': type === 'sell',
        },
        className,
      )}
    >
      <div
        className={cn(
          'bg-dark-900 flex h-full cursor-default items-center gap-1 px-3 text-sm',
          labelClassName,
        )}
      >
        {type === 'buy' ? (
          <BoltIcon className="size-4 flex-[0_0_16px]" />
        ) : (
          <BombIcon className="size-3.5 flex-[0_0_16px] px-0.5" />
        )}
        <span className="whitespace-nowrap">
          {type === 'buy' ? 'Buy' : 'Sell'}
        </span>
      </div>
      <div
        className={cn(
          'flex flex-1 items-center text-sm',
          inputWrapperClassName,
        )}
        onClick={handleEdit}
      >
        <span ref={ref} className="absolute top-99999 right-99999">
          {isEditing
            ? (type === 'buy' ? quickBuy : quickSell) || '0.0'
            : (type === 'buy' ? formattedBuy : formattedSell) || '0.0'}
        </span>
        <NumericFormat
          value={type === 'buy' ? quickBuy : quickSell}
          onValueChange={handleValueChange}
          thousandSeparator
          autoFocus
          isAllowed={(values) => {
            const { formattedValue, floatValue } = values;
            // Prevent decimal point input completely
            if (formattedValue.includes('.')) {
              return false;
            }
            if (typeof floatValue === 'number') {
              if (type === 'buy') {
                return floatValue >= 0;
              } else {
                return floatValue >= 0 && floatValue <= 100;
              }
            }
            return true;
          }}
          style={{ width: width + 20 }}
          className={cn(
            'flex h-full w-full flex-row items-center justify-center bg-transparent pl-2',
            'text-white placeholder:text-white/60 focus:outline-none',
            { hidden: !isEditing },
          )}
          placeholder="0.0"
          onBlur={handleBlur}
          getInputRef={inputRef}
        />
        <div
          className={cn('pl-2', { hidden: isEditing })}
          style={{ width: width + 20 }}
        >
          {type === 'buy' ? formattedBuy : formattedSell}
        </div>
        <span className="mr-2 ml-auto text-slate-500">
          {type === 'buy' ? '$' : '%'}
        </span>
      </div>
    </div>
  );
};

export default QuickBuy;
