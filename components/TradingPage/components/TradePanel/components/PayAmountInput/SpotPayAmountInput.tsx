import React, { FC, useCallback, useEffect, useState } from 'react';
import { Loader2 } from 'lucide-react';
import { FieldPath } from 'react-hook-form';
import { z } from 'zod';
import Balance from './components/Balance';
import AmountInput from '@/components/AmountInput';
import { orderSchema } from '@/services/OrderService/formSchema';
// import QuickAmount from './components/QuickAmount';
import { Button } from '@/components/ui/button';
import Slider from '@/components/Slider';
import { useOrderService } from '@/services/OrderService/OrderServiceProvider';
import { useTranslations } from 'next-intl';
import BigNumber from 'bignumber.js';
import { OrderType } from '@/services/OrderService/types';

const SpotPayAmountInput: FC = () => {
  const t = useTranslations();
  const {
    calculator,
    form,
    formHandlers,
    payToken,
    isOpenPosition,
    orderType,
  } = useOrderService();
  const [hasMounted, setHasMounted] = useState(false);
  const [sellInitialsLoading, setSellInitialsLoading] = useState(false);

  const handleSliderChange = useCallback(
    (value: number[]) => {
      calculator.handlePayAmountInPercentageOfBalanceChange?.({
        value: value[0].toString(),
      });
    },
    [calculator],
  );
  const handleClickSellInitials = useCallback(
    async (e: React.MouseEvent) => {
      setSellInitialsLoading(true);
      try {
        await formHandlers.handleSellInitials?.(e);
      } finally {
        setSellInitialsLoading(false);
      }
      setSellInitialsLoading(false);
    },
    [formHandlers],
  );

  const handleChange = useCallback(
    (value: string) => {
      calculator.handlePayAmountInNativeChange({
        value,
      });
    },
    [calculator],
  );

  const handleMaxClick = useCallback(() => {
    calculator.handlePayAmountInNativeChange({
      value: payToken.balanceInNative.toString(),
    });
  }, [calculator, payToken]);

  useEffect(() => {
    setHasMounted(true);
  }, []);

  if (!hasMounted) {
    return null;
  }

  const name: FieldPath<z.infer<typeof orderSchema>> =
    'core.pay.amountInNative';

  return (
    <div className="flex w-full flex-col items-center justify-start gap-2.5">
      <AmountInput
        title={t('Amount')}
        className="rounded-md border border-white/5 bg-black/40"
        shouldRestoreInvalidValueOnBlur={false}
        // footer={
        //   !currentPayToken.symbol ||
        //   currentPayToken.symbol === BaseToken.HyperliquidUSDC ? null : (
        //     <PayMethodSwitch
        //       payTokenDecimals={currentPayToken.decimals}
        //       payTokenSymbol={currentPayToken.symbol}
        //       useMargin={false}
        //     />
        //   )
        // }
        subtitle={<Balance onClick={handleMaxClick} />}
        form={form}
        onChange={handleChange}
        name={name}
        key={name}
        suffix={payToken.displaySymbol}
        placeholder="0.0"
        animated={false}
      />
      <div className="flex w-full flex-col gap-5">
        {/* <QuickAmount
          handleClickQuickAmount={formHandlers.handleClickPayQuickAmount}
        /> */}
        <Slider
          form={form}
          name={'core.pay.amountInPercentageOfBalance'}
          className="mb-6"
          min={0}
          max={100}
          step={1}
          tracks={[0, 25, 50, 75, 100]}
          renderTrack={(track) => `${track}%`}
          onValueChange={handleSliderChange}
        />
        {!isOpenPosition &&
          orderType === OrderType.MARKET &&
          BigNumber(payToken.sellInitialsInNative).isGreaterThan(0) &&
          !BigNumber(payToken.sellInitialsInNative).isNaN() && (
            <div className="flex w-full flex-row items-center justify-start">
              <Button
                variant="sell"
                className="h-auto! rounded-md px-2 py-1 text-xs"
                onClick={handleClickSellInitials}
                disabled={sellInitialsLoading}
              >
                {sellInitialsLoading && (
                  <Loader2 className="size-4 animate-spin" />
                )}
                Sell Init.
              </Button>
            </div>
          )}
      </div>
    </div>
  );
};

export default SpotPayAmountInput;
