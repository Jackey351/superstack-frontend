import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { Form } from '@/components/ui/form';
import { useOrderService } from '@/services/OrderService/OrderServiceProvider';
import { zodResolver } from '@hookform/resolvers/zod';
import { Loader2 } from 'lucide-react';
import { useTranslations } from 'next-intl';
import React, { FC, useCallback, useEffect, useState, useRef } from 'react';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';
import { z } from 'zod';
import Slider from './Slider';
import { useUpdateLeverage } from '@/hooks/use-update-leverage';
import { LeverageType } from '@/services/OrderService/types';
import { UpdateLeverageParameters } from '@nktkas/hyperliquid';
import NumberFlow from '@number-flow/react';
import { cn } from '@/lib/utils';
import { motion } from 'framer-motion';

const schema = z.object({
  leverage: z.string(),
});

const LeverageModal: FC<{ trigger: React.ReactNode }> = ({ trigger }) => {
  const t = useTranslations();
  const [isOpen, setIsOpen] = useState(false);
  const [isFocused, setIsFocused] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const { tradingToken } = useOrderService();
  const { updateLeverage, isCommittingLeverage } = useUpdateLeverage();
  const form = useForm<z.infer<typeof schema>>({
    resolver: zodResolver(schema),
    defaultValues: {
      leverage: String(tradingToken.leverage),
    },
  });
  const leverage = form.watch('leverage');

  const handleSubmit = useCallback(async () => {
    const updateLeverageParams: UpdateLeverageParameters = {
      asset: tradingToken.hyperliquidCoinIndex,
      leverage: Number(leverage),
      isCross: tradingToken.leverageType === LeverageType.CROSS,
    };
    await updateLeverage(
      { ...updateLeverageParams, symbol: tradingToken.symbol },
      {
        shouldShowSuccessToast: false,
        shouldShowErrorToast: true,
      },
    );
    setIsOpen(false);
    setTimeout(() => {
      toast.success(t('Update_leverage_success_message', { leverage }));
    }, 0);
  }, [
    leverage,
    t,
    tradingToken.hyperliquidCoinIndex,
    tradingToken.leverageType,
    updateLeverage,
    tradingToken.symbol,
  ]);

  const handleNumberFlowClick = useCallback(() => {
    if (inputRef.current) {
      inputRef.current.focus();
      // make sure the cursor is at the end of the input when focus
      if (inputRef.current) {
        const length = inputRef.current.value.length;
        inputRef.current.setSelectionRange(length, length);
      }
    }
  }, []);

  useEffect(() => {
    if (isOpen) {
      form.setValue('leverage', String(tradingToken.leverage));
    }
  }, [form, isOpen, tradingToken.leverage]);

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>{trigger}</DialogTrigger>
      <DialogContent className="bg-white-100-gradient border-white-200 top-auto bottom-0 left-0 max-h-[50vh] w-full max-w-none! translate-x-0 translate-y-0 gap-0 overflow-y-auto border p-0 backdrop-blur-[50px] sm:top-[50%] sm:bottom-auto sm:left-[50%] sm:max-h-none sm:w-[400px]! sm:translate-x-[-50%] sm:-translate-y-1/2">
        <DialogHeader className="border-white-200 mt-1 flex h-[48px] w-full justify-center border-b">
          <DialogTitle className="relative flex w-full items-center justify-center px-5 text-base font-normal">
            {t('Leverage')}
          </DialogTitle>
        </DialogHeader>
        <div className="flex flex-col gap-4 px-4 pt-8 pb-4">
          <div className="-mb-2 flex items-center justify-center">
            <div className="flex items-center">
              <div className="relative">
                {/* Always render the input but hide it when showing animation */}
                <input
                  ref={inputRef}
                  className={cn(
                    'min-w-0 border-none bg-transparent text-center font-mono text-5xl outline-none focus:ring-0 focus:outline-none',
                    {
                      'pointer-events-none opacity-0': !isFocused,
                    },
                  )}
                  value={leverage}
                  autoFocus={true}
                  tabIndex={-1}
                  onChange={(e) => {
                    const numericValue = e.target.value.replace(/[^0-9]/g, '');
                    if (
                      numericValue !== '' &&
                      !isNaN(Number(numericValue)) &&
                      numericValue.length <= 2
                    ) {
                      form.setValue('leverage', numericValue);
                    } else if (numericValue === '') {
                      form.setValue('leverage', '');
                    }
                  }}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      const isButtonDisabled =
                        isCommittingLeverage ||
                        String(leverage) === String(tradingToken.leverage) ||
                        Number(leverage) > tradingToken.maxLeverage ||
                        Number(leverage) <= 0;

                      if (!isButtonDisabled) {
                        handleSubmit();
                      }
                    }
                  }}
                  onFocus={(e) => {
                    setIsFocused(true);
                    // make sure the cursor is at the end of the input when receive focus
                    const input = e.target as HTMLInputElement;
                    const length = input.value.length;
                    input.setSelectionRange(length, length);
                  }}
                  onBlur={(e) => {
                    setIsFocused(false);
                    const numericValue = e.target.value.replace(/[^0-9.]/g, '');
                    if (numericValue === '' || isNaN(Number(numericValue))) {
                      form.setValue('leverage', String(tradingToken.leverage));
                    }
                  }}
                  placeholder="1"
                  size={Math.max(leverage.length || 1, 1)}
                />

                {/* Overlay NumberFlow when animation should show */}

                {!isFocused && (
                  <div
                    className="absolute inset-0 flex cursor-text items-center justify-center bg-transparent text-center text-5xl"
                    onClick={handleNumberFlowClick}
                  >
                    <NumberFlow
                      value={parseFloat(leverage) || 0}
                      format={{
                        minimumFractionDigits: 0,
                        maximumFractionDigits: 0,
                        useGrouping: false,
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
              <motion.span
                className="pointer-events-none text-5xl text-slate-500"
                layout={!isFocused}
              >
                x
              </motion.span>
            </div>
          </div>
          <Form {...form}>
            <form className="mb-6 flex flex-col gap-4 p-4">
              <Slider
                form={form}
                maxLeverage={tradingToken.maxLeverage}
                name={`leverage`}
                onChange={(value) => form.setValue('leverage', String(value))}
              />
            </form>
          </Form>
          <p className="text-xs text-slate-400">{t('Leverage_description')}</p>
          {tradingToken.hasPosition && (
            <p className="text-brand-yellow text-xs">{t('Leverage_warning')}</p>
          )}
          <Button
            className="h-10 w-full rounded-full"
            onClick={handleSubmit}
            disabled={
              isCommittingLeverage ||
              String(leverage) === String(tradingToken.leverage) ||
              Number(leverage) > tradingToken.maxLeverage ||
              Number(leverage) <= 0
            }
          >
            {isCommittingLeverage && (
              <Loader2 className="size-4 animate-spin" />
            )}
            {t('Save Changes')}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default LeverageModal;
