import { useCallback, useEffect, useRef, useState } from 'react';
import { OnValueChange } from 'react-number-format';
import { useMeasure } from 'react-use';
import { useSettings } from '@/hooks/use-settings';
import { DEFAULT_SETTINGS } from '@/defaultSettings';
import numbro from 'numbro';
import { isValidNumber } from '@/lib/isValidNumber';

export function useQuickBuySetting({ type }: { type: 'buy' | 'sell' }) {
  const { quickTradeSettings, updateQuickTradeSettings } = useSettings();
  const [quickBuy, setQuickBuy] = useState(quickTradeSettings.buy);
  const [quickSell, setQuickSell] = useState(quickTradeSettings.sell);
  const [formattedBuy, setFormattedBuy] = useState<string>(
    quickTradeSettings.buy,
  );
  const [formattedSell, setFormattedSell] = useState<string>(
    quickTradeSettings.sell,
  );
  const [isEditing, setIsEditing] = useState(false);
  const [ref, { width }] = useMeasure<HTMLSpanElement>();
  const inputRef = useRef<HTMLInputElement>(null);

  const handleEdit = useCallback(() => {
    setIsEditing(true);
    setTimeout(() => {
      inputRef.current?.focus();
    }, 0);
  }, []);
  const handleValueChange: OnValueChange = useCallback(
    (values, source) => {
      if (type === 'buy') {
        setFormattedBuy(
          isValidNumber(values.formattedValue)
            ? numbro(values.formattedValue).format({
                thousandSeparated: true,
                trimMantissa: true,
                average: true,
              })
            : '',
        );
      } else {
        setFormattedSell(
          isValidNumber(values.formattedValue)
            ? numbro(values.formattedValue).format({
                thousandSeparated: true,
                trimMantissa: true,
                average: true,
              })
            : '',
        );
      }
      if (source.source === 'prop') {
        return;
      }
      if (type === 'buy') {
        setQuickBuy(values.value);
      } else {
        setQuickSell(values.value);
      }
    },
    [setQuickBuy, setQuickSell, type],
  );
  const handleBlur = useCallback(() => {
    if (type === 'buy') {
      updateQuickTradeSettings({
        ...quickTradeSettings,
        buy: quickBuy || DEFAULT_SETTINGS.quickTrade.buy,
      });
    } else {
      updateQuickTradeSettings({
        ...quickTradeSettings,
        sell: quickSell || DEFAULT_SETTINGS.quickTrade.sell,
      });
    }
    setIsEditing(false);
  }, [quickBuy, quickSell, quickTradeSettings, type, updateQuickTradeSettings]);

  useEffect(() => {
    if (type === 'buy') {
      setQuickBuy(quickTradeSettings.buy);
    } else {
      setQuickSell(quickTradeSettings.sell);
    }
  }, [quickTradeSettings, type]);

  return {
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
  };
}
