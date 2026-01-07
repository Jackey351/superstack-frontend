import React, { FC, useCallback } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Form, FormControl, FormField, FormItem } from '@/components/ui/form';
import { cn } from '@/lib/utils';
import {
  tradeFilterFormSchema,
  TradeFilterFormData,
  TradeType,
  tradeFilterDefaultValues,
} from './formSchema';
import { NumericFormat } from 'react-number-format';
import { DialogFooter } from '@/components/ui/dialog';
import { useTradeFilter } from '../../hooks/useTradeFilter';
import { useTranslations } from 'next-intl';

interface FilterContentProps {
  onClose?: () => void;
  showTypeFilter: boolean;
  showUSDAmountFilter?: boolean;
  showNotionalFilter?: boolean;
  showEntryPriceFilter?: boolean;
  showMakerAddressFilter?: boolean;
  showTakerAddressFilter?: boolean;
  showTraderAddressFilter?: boolean;
  showHolderAddressFilter?: boolean;
}

const FilterContent: FC<FilterContentProps> = ({
  onClose,
  showTypeFilter,
  showUSDAmountFilter = true,
  showNotionalFilter = false,
  showEntryPriceFilter = false,
  showMakerAddressFilter = true,
  showTakerAddressFilter = true,
  showTraderAddressFilter = false,
  showHolderAddressFilter = false,
}) => {
  const t = useTranslations();
  const { filterData, applyTradeFilter, resetTradeFilter } = useTradeFilter();

  const form = useForm<TradeFilterFormData>({
    resolver: zodResolver(tradeFilterFormSchema),
    defaultValues: filterData,
  });

  const handleSubmit = useCallback(
    (data: TradeFilterFormData) => {
      applyTradeFilter(() => data);
      onClose?.();
    },
    [applyTradeFilter, onClose],
  );

  const handleReset = useCallback(() => {
    form.reset(tradeFilterDefaultValues);
    resetTradeFilter();
  }, [form, resetTradeFilter]);

  const selectedType = form.watch('type');

  const Types = [
    { value: TradeType.ALL, label: 'All' },
    { value: TradeType.DEV, label: 'Dev' },
    { value: TradeType.SNIPERS, label: 'Snipers' },
  ];

  return (
    <div className="flex flex-col gap-6">
      <Form {...form}>
        <form onSubmit={form.handleSubmit(handleSubmit)} className="">
          <div className="flex flex-col gap-5 p-4">
            {/* Type Selection */}
            {showTypeFilter && (
              <div className="flex flex-col gap-3">
                <h3 className="text-sm text-slate-50">{t('Type')}</h3>
                <FormField
                  control={form.control}
                  name="type"
                  render={({ field }) => (
                    <FormItem>
                      <FormControl>
                        <div className="flex gap-2">
                          {Types.map((type) => (
                            <Button
                              key={type.value}
                              type="button"
                              variant="secondary"
                              className={cn(
                                'hover:bg-dark-800 h-7 rounded-md border border-transparent px-2 text-sm text-slate-500 transition-colors hover:border-transparent',
                                selectedType === type.value
                                  ? 'bg-dark-600 hover:bg-dark-500 text-slate-50'
                                  : 'bg-transparent',
                              )}
                              onClick={() => field.onChange(type.value)}
                            >
                              {type.label}
                            </Button>
                          ))}
                        </div>
                      </FormControl>
                    </FormItem>
                  )}
                />
              </div>
            )}

            {/* USD Amount */}
            {showUSDAmountFilter && (
              <div className="flex flex-col gap-3">
                <h3 className="text-sm text-slate-50">{t('USD amount')}</h3>
                <div className="flex gap-4">
                  <FormField
                    control={form.control}
                    name="minUsdAmount"
                    render={({ field }) => (
                      <FormItem className="flex-1">
                        <FormControl>
                          <div className="relative">
                            <NumericFormat
                              value={field.value}
                              onValueChange={(values, source) => {
                                if (source.source === 'prop') {
                                  return;
                                }
                                field.onChange(values.value);
                              }}
                              isAllowed={(values) => {
                                const { floatValue } = values;
                                if (typeof floatValue !== 'number') {
                                  return true;
                                }
                                return true;
                              }}
                              className="h-ful w-full rounded-lg bg-black/40"
                              customInput={Input}
                              thousandSeparator
                              placeholder={t('Min')}
                              min={0}
                            />
                            <span className="absolute top-1/2 right-2 -translate-y-1/2 text-sm text-slate-500">
                              $
                            </span>
                          </div>
                        </FormControl>
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="maxUsdAmount"
                    render={({ field }) => (
                      <FormItem className="flex-1">
                        <FormControl>
                          <div className="relative">
                            <NumericFormat
                              value={field.value}
                              onValueChange={(values, source) => {
                                if (source.source === 'prop') {
                                  return;
                                }
                                field.onChange(values.value);
                              }}
                              isAllowed={(values) => {
                                const { floatValue } = values;
                                if (typeof floatValue !== 'number') {
                                  return true;
                                }
                                return true;
                              }}
                              className="h-ful w-full rounded-lg bg-black/40"
                              customInput={Input}
                              thousandSeparator
                              placeholder={t('Max')}
                              min={0}
                            />
                            <span className="absolute top-1/2 right-2 -translate-y-1/2 text-sm text-slate-500">
                              $
                            </span>
                          </div>
                        </FormControl>
                      </FormItem>
                    )}
                  />
                </div>
              </div>
            )}

            {/* Notional */}
            {showNotionalFilter && (
              <div className="flex flex-col gap-3">
                <h3 className="text-sm text-slate-50">{t('Notional')}</h3>
                <div className="flex gap-4">
                  <FormField
                    control={form.control}
                    name="minNotional"
                    render={({ field }) => (
                      <FormItem className="flex-1">
                        <FormControl>
                          <div className="relative">
                            <NumericFormat
                              value={field.value}
                              onValueChange={(values, source) => {
                                if (source.source === 'prop') {
                                  return;
                                }
                                field.onChange(values.value);
                              }}
                              isAllowed={(values) => {
                                const { floatValue } = values;
                                if (typeof floatValue !== 'number') {
                                  return true;
                                }
                                return true;
                              }}
                              className="h-ful w-full rounded-lg bg-black/40"
                              customInput={Input}
                              thousandSeparator
                              placeholder={t('Min')}
                              min={0}
                            />
                            <span className="absolute top-1/2 right-2 -translate-y-1/2 text-sm text-slate-500">
                              $
                            </span>
                          </div>
                        </FormControl>
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="maxNotional"
                    render={({ field }) => (
                      <FormItem className="flex-1">
                        <FormControl>
                          <div className="relative">
                            <NumericFormat
                              value={field.value}
                              onValueChange={(values, source) => {
                                if (source.source === 'prop') {
                                  return;
                                }
                                field.onChange(values.value);
                              }}
                              isAllowed={(values) => {
                                const { floatValue } = values;
                                if (typeof floatValue !== 'number') {
                                  return true;
                                }
                                return true;
                              }}
                              className="h-ful w-full rounded-lg bg-black/40"
                              customInput={Input}
                              thousandSeparator
                              placeholder={t('Max')}
                              min={0}
                            />
                            <span className="absolute top-1/2 right-2 -translate-y-1/2 text-sm text-slate-500">
                              $
                            </span>
                          </div>
                        </FormControl>
                      </FormItem>
                    )}
                  />
                </div>
              </div>
            )}

            {/* EntryPrice */}
            {showEntryPriceFilter && (
              <div className="flex flex-col gap-3">
                <h3 className="text-sm text-slate-50">{t('Entry Price')}</h3>
                <div className="flex gap-4">
                  <FormField
                    control={form.control}
                    name="minEntryPrice"
                    render={({ field }) => (
                      <FormItem className="flex-1">
                        <FormControl>
                          <div className="relative">
                            <NumericFormat
                              value={field.value}
                              onValueChange={(values, source) => {
                                if (source.source === 'prop') {
                                  return;
                                }
                                field.onChange(values.value);
                              }}
                              isAllowed={(values) => {
                                const { floatValue } = values;
                                if (typeof floatValue !== 'number') {
                                  return true;
                                }
                                return true;
                              }}
                              className="h-ful w-full rounded-lg bg-black/40"
                              customInput={Input}
                              thousandSeparator
                              placeholder={t('Min')}
                              min={0}
                            />
                            <span className="absolute top-1/2 right-2 -translate-y-1/2 text-sm text-slate-500">
                              $
                            </span>
                          </div>
                        </FormControl>
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="maxEntryPrice"
                    render={({ field }) => (
                      <FormItem className="flex-1">
                        <FormControl>
                          <div className="relative">
                            <NumericFormat
                              value={field.value}
                              onValueChange={(values, source) => {
                                if (source.source === 'prop') {
                                  return;
                                }
                                field.onChange(values.value);
                              }}
                              isAllowed={(values) => {
                                const { floatValue } = values;
                                if (typeof floatValue !== 'number') {
                                  return true;
                                }
                                return true;
                              }}
                              className="h-ful w-full rounded-lg bg-black/40"
                              customInput={Input}
                              thousandSeparator
                              placeholder={t('Max')}
                              min={0}
                            />
                            <span className="absolute top-1/2 right-2 -translate-y-1/2 text-sm text-slate-500">
                              $
                            </span>
                          </div>
                        </FormControl>
                      </FormItem>
                    )}
                  />
                </div>
              </div>
            )}

            {/* Maker Address */}
            {showMakerAddressFilter && (
              <div className="flex flex-col gap-3">
                <h3 className="text-sm text-slate-50">{t('Maker address')}</h3>
                <FormField
                  control={form.control}
                  name="makerAddress"
                  render={({ field }) => (
                    <FormItem>
                      <FormControl>
                        <Input
                          {...field}
                          placeholder={t('Address')}
                          className="bg-black/40"
                        />
                      </FormControl>
                    </FormItem>
                  )}
                />
              </div>
            )}

            {/* Taker Address */}
            {showTakerAddressFilter && (
              <div className="flex flex-col gap-3">
                <h3 className="text-sm text-slate-50">{t('Taker address')}</h3>
                <FormField
                  control={form.control}
                  name="takerAddress"
                  render={({ field }) => (
                    <FormItem>
                      <FormControl>
                        <Input
                          {...field}
                          placeholder={t('Address')}
                          className="bg-black/40"
                        />
                      </FormControl>
                    </FormItem>
                  )}
                />
              </div>
            )}

            {/* Trader Address */}
            {showTraderAddressFilter && (
              <div className="flex flex-col gap-3">
                <h3 className="text-sm text-slate-50">{t('Trader address')}</h3>
                <FormField
                  control={form.control}
                  name="traderAddress"
                  render={({ field }) => (
                    <FormItem>
                      <FormControl>
                        <Input
                          {...field}
                          placeholder={t('Address')}
                          className="bg-black/40"
                        />
                      </FormControl>
                    </FormItem>
                  )}
                />
              </div>
            )}

            {/* Holder Address */}
            {showHolderAddressFilter && (
              <div className="flex flex-col gap-3">
                <h3 className="text-sm text-slate-50">{t('Holder address')}</h3>
                <FormField
                  control={form.control}
                  name="holderAddress"
                  render={({ field }) => (
                    <FormItem>
                      <FormControl>
                        <Input
                          {...field}
                          placeholder={t('Holder address')}
                          className="bg-black/40"
                        />
                      </FormControl>
                    </FormItem>
                  )}
                />
              </div>
            )}
          </div>
          {/* Action Buttons */}

          <DialogFooter className="border-white-200 mt-auto flex h-15 flex-row items-center justify-between gap-2 border-t p-4">
            <Button
              variant="secondary"
              className="flex-1 rounded-full"
              onClick={handleReset}
            >
              {t('Reset')}
            </Button>
            <Button className="flex-1 rounded-full" type="submit">
              {t('Save')}
            </Button>
          </DialogFooter>
        </form>
      </Form>
    </div>
  );
};

export default FilterContent;
