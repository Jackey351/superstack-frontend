import { USD_DECIMALS } from '@/constants';
import { isValidNumber } from '@/lib/isValidNumber';
import { useOrderService } from '@/services/OrderService/OrderServiceProvider';
import { BaseToken } from '@/services/OrderService/types';
import { ArrowDownUp } from 'lucide-react';
import numbro from 'numbro';
import React, { FC } from 'react';

const PayMethodSwitch: FC<{
  payTokenDecimals: number;
  payTokenSymbol: string;
  useMargin: boolean;
}> = ({ payTokenDecimals, payTokenSymbol, useMargin }) => {
  const { form, payToken, isOpenPosition } = useOrderService();
  const payAmountInNative = form.watch('core.pay.amountInNative');
  const payMarginInNative = form.watch('core.pay.marginInNative');
  const payMarginInUSD = form.watch('core.pay.marginInUSD');
  const payAmountInUSD = form.watch('core.pay.amountInUSD');
  const currentPayMethod = form.watch('payMethod');

  if (
    !payToken.displaySymbol ||
    payToken.displaySymbol === BaseToken.HyperliquidUSDC
  ) {
    return null;
  }
  return (
    <span
      className="flex cursor-pointer flex-row items-center gap-1 text-xs text-slate-500 transition-colors duration-200 hover:text-slate-50"
      onClick={() => {
        if (currentPayMethod === 'native') {
          form.setValue('payMethod', 'usd');
        } else {
          form.setValue('payMethod', 'native');
        }
      }}
    >
      <span className="font-mono">
        {currentPayMethod === 'usd'
          ? isValidNumber(useMargin ? payMarginInNative : payAmountInNative)
            ? `${numbro(
                useMargin ? payMarginInNative : payAmountInNative,
              ).format({
                thousandSeparated: true,
                trimMantissa: true,
                mantissa: payTokenDecimals,
                roundingFunction: Math.floor,
              })} ${payTokenSymbol}`
            : `0.00 ${payTokenSymbol || ''}`
          : isValidNumber(useMargin ? payMarginInUSD : payAmountInUSD)
            ? `$${numbro(useMargin ? payMarginInUSD : payAmountInUSD).format({
                thousandSeparated: true,
                trimMantissa: true,
                mantissa: USD_DECIMALS,
                roundingFunction: Math.floor,
              })}`
            : `$0.00`}
      </span>
      {isOpenPosition && <ArrowDownUp className="size-3" />}
    </span>
  );
};

export default PayMethodSwitch;
