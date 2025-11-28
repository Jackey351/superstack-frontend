import { TradeCalculatorFormFieldValues } from './schema';
import { Paths } from 'type-fest';
import { UseFormReturn } from 'react-hook-form';

export function setValues(
  form: UseFormReturn<TradeCalculatorFormFieldValues>,
  values: TradeCalculatorFormFieldValues,
  omitKey: Paths<TradeCalculatorFormFieldValues> | undefined,
) {
  Object.entries(values.core.pay).forEach(([key, value]) => {
    const keyToSet = `core.pay.${key}` as Paths<TradeCalculatorFormFieldValues>;
    if (keyToSet === omitKey) {
      return;
    }
    form.setValue(keyToSet, value);
  });
  Object.entries(values.core.receive).forEach(([key, value]) => {
    const keyToSet =
      `core.receive.${key}` as Paths<TradeCalculatorFormFieldValues>;
    if (keyToSet === omitKey) {
      return;
    }
    form.setValue(keyToSet, value);
  });
}
