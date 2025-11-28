import { ArrowUpDown } from 'lucide-react';
import numbro from 'numbro';
import React, { FC, useCallback, useEffect, useState } from 'react';
import {
  NumberFormatValues,
  NumericFormat,
  SourceInfo,
} from 'react-number-format';
import useMeasure from 'react-use/lib/useMeasure';

const SolInput: FC<{
  amount: string;
  amountInUsdc: string;
  handleChangeAmount: (value: string) => void;
  handleSwitchEditting: () => void;
  currentEditting: 'usd' | 'native';
}> = ({
  amount,
  amountInUsdc,
  handleChangeAmount,
  handleSwitchEditting,
  currentEditting,
}) => {
  const [fontSize, setFontSize] = useState(40);
  const [formattedAmount, setFormattedAmount] = useState<string>('');
  const [ref, { width }] = useMeasure<HTMLDivElement>();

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
    const textLength = formattedAmount.length;
    if (textLength > 23) {
      setFontSize(16);
    } else if (textLength > 15) {
      setFontSize(20);
    } else if (textLength > 10) {
      setFontSize(30);
    } else {
      setFontSize(40);
    }
  }, [formattedAmount.length]);

  return (
    <div className="flex flex-col items-center justify-center gap-2">
      <div
        ref={ref}
        style={{
          fontSize,
        }}
        className="fixed top-[99999px] left-[99999px] flex items-center gap-2"
      >
        <span className="">{formattedAmount || '0'}</span>
        <span className="text-slate-500">
          {currentEditting === 'usd' ? 'USD' : 'SOL'}
        </span>
      </div>
      <div
        style={{ width, fontSize }}
        className="flex w-full items-center justify-center gap-2 overflow-hidden"
      >
        <NumericFormat
          className="w-full text-right placeholder:text-slate-500 focus-visible:ring-0 focus-visible:outline-none"
          value={currentEditting === 'usd' ? amountInUsdc : amount}
          onValueChange={handleChange}
          key={currentEditting}
          isAllowed={(amount) => {
            if (amount.floatValue === undefined) {
              return true;
            }
            return amount.floatValue >= 0;
          }}
          thousandSeparator
          placeholder="0"
        />
        <span className="text-slate-500">
          {currentEditting === 'usd' ? 'USD' : 'SOL'}
        </span>
      </div>

      <div className="flex items-center gap-2 text-xs text-slate-500">
        <div
          className="group flex cursor-pointer items-center gap-2"
          onClick={handleSwitchEditting}
        >
          <span className="text-sm transition-colors duration-200 group-hover:text-slate-50">{`${
            currentEditting === 'usd'
              ? `${numbro(amount || 0).format({
                  thousandSeparated: true,
                })} SOL`
              : `$${numbro(amountInUsdc || 0).format({
                  thousandSeparated: true,
                })}`
          }`}</span>
          <ArrowUpDown className="size-3.5 transition-colors duration-200 group-hover:text-slate-50" />
        </div>
      </div>
    </div>
  );
};

export default SolInput;
