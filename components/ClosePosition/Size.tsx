import React, { FC, useCallback } from 'react';
import { useOrderService } from '@/services/OrderService/OrderServiceProvider';
import Slider from '../Slider';
import AmountInput from '../AmountInput';
import Balance from '../TradingPage/components/TradePanel/components/PayAmountInput/components/Balance';
import { useTranslations } from 'next-intl';

const Size: FC = () => {
  const { form, calculator } = useOrderService();
  const t = useTranslations();

  const handleMaxClick = useCallback(() => {
    calculator.handlePayAmountInPercentageOfBalanceChange({
      value: '100',
    });
  }, [calculator]);

  return (
    <div className="flex flex-col gap-3 text-xs">
      <AmountInput
        form={form}
        onChange={(value) => {
          calculator.handlePayAmountInUSDChange({
            value,
          });
        }}
        prefix="$"
        prefixClassName="text-sm"
        name="core.pay.amountInUSD"
        placeholder="0.0"
        min={0}
        title={t('Size')}
        subtitle={<Balance onClick={handleMaxClick} />}
        inputClassName="text-base [&::placeholder]:font-sans"
        suffixClassName="text-xs"
        className="border border-white/5 bg-[#0A0A0B]/50"
        shouldRestoreInvalidValueOnBlur={false}
      />
      <Slider
        form={form}
        name="core.pay.amountInPercentageOfBalance"
        className="mb-3"
        min={0}
        max={100}
        step={1}
        tracks={[0, 25, 50, 75, 100]}
        renderTrack={(track) => `${track}%`}
        onValueChange={(value) => {
          calculator.handlePayAmountInPercentageOfBalanceChange({
            value: value[0].toString(),
          });
        }}
      />
    </div>
  );
};

export default Size;
