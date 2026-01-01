import { useQuickBuySetting } from '@/components/QuickBuy/useQuickBuySetting';
import { cn } from '@/lib/utils';
import BigNumber from 'bignumber.js';
import { useTranslations } from 'next-intl';
import { NumericFormat } from 'react-number-format';

const QuickBuy = () => {
  const t = useTranslations();
  const { quickBuy, handleValueChange, handleBlur, inputRef } =
    useQuickBuySetting({ type: 'buy' });

  return (
    <div className="flex flex-col gap-2 p-2">
      <div className="text-xs text-slate-400">{t('Quick Buy')}</div>
      <div className="flex flex-[0_0_36px] flex-row items-center gap-0 rounded-md bg-black/50 px-2.5 text-sm">
        <span className="text-slate-400">$</span>
        <NumericFormat
          value={quickBuy}
          onValueChange={handleValueChange}
          thousandSeparator
          autoFocus
          isAllowed={(values) => {
            const { floatValue, value } = values;
            if (typeof floatValue !== 'number') {
              return true;
            }
            return (
              BigNumber(value).gte(0) &&
              (BigNumber(value).decimalPlaces() ?? 0) <= 2
            );
          }}
          className={cn(
            'flex h-9 w-full flex-row items-center justify-center pl-2',
            'text-white placeholder:text-white/60 focus:outline-none',
          )}
          placeholder="0"
          onBlur={handleBlur}
          getInputRef={inputRef}
        />
      </div>
    </div>
  );
};

export default QuickBuy;
