import React from 'react';
import { Row } from '@/components/TradingPage/components/DetailsInfo/components/Row';
import { useTranslations } from 'next-intl';
import { useOrderService } from '@/services/OrderService/OrderServiceProvider';
import BigNumber from 'bignumber.js';
import numbro from 'numbro';
import { cn } from '@/lib/utils';

export const TWAP_FREQUENCY = 0.5; // 0.5 minute
export const Frequency = () => {
  const t = useTranslations();
  const { form, payToken, receiveToken } = useOrderService();
  const hyperTWAP = form.watch('hyperliquid.twap');
  const payAmountInPercentOfBalance = form.watch(
    'core.pay.amountInPercentageOfBalance',
  );
  let hours = BigNumber(hyperTWAP.hours ?? 0);
  if (hours.isNaN()) {
    hours = BigNumber(0);
  }
  let minutes = BigNumber(hyperTWAP.minutes ?? 0);
  if (minutes.isNaN()) {
    minutes = BigNumber(0);
  }
  const totalMinutes = minutes.plus(hours.times(60));
  const numOfOrders = totalMinutes.div(TWAP_FREQUENCY).plus(1);

  const payAmountInUSD = BigNumber(payToken.balanceInNative)
    .times(payAmountInPercentOfBalance)
    .div(100)
    .times(payToken.currentPriceInUSD);
  const size = payAmountInUSD.isNaN()
    ? BigNumber(0)
    : payAmountInUSD.div(receiveToken.currentPriceInUSD);
  const sizePerSuborder = size.div(numOfOrders);

  return (
    <>
      <Row
        label={t('Frequency')}
        labelClassName="text-xs"
        valueClassName="text-[11px] text-slate-50"
        value={`${TWAP_FREQUENCY * 60} ${t('seconds')}`}
      />
      <Row
        label={t('Runtime')}
        labelClassName="text-xs"
        valueClassName={cn('text-[11px]', {
          'text-slate-500':
            totalMinutes.isNaN() || totalMinutes.isLessThanOrEqualTo(0),
        })}
        value={
          totalMinutes.isNaN() || totalMinutes.isLessThanOrEqualTo(0)
            ? '-'
            : `${numbro(totalMinutes.toString()).format({
                thousandSeparated: true,
                mantissa: 0,
              })} ${t('minutes')}`
        }
      />
      <Row
        label={t('Number of Orders')}
        labelClassName="text-xs"
        valueClassName={cn('text-[11px]', {
          'text-slate-500':
            totalMinutes.isNaN() || totalMinutes.isLessThanOrEqualTo(0),
        })}
        value={
          totalMinutes.isNaN() || totalMinutes.isLessThanOrEqualTo(0)
            ? '-'
            : numbro(numOfOrders.toString()).format({
                thousandSeparated: true,
                mantissa: 0,
              })
        }
      />
      <Row
        label={t('Size per Suborder')}
        labelClassName="text-xs"
        valueClassName="text-[11px] text-slate-50"
        value={`${numbro(sizePerSuborder.toString()).format({
          thousandSeparated: true,
          mantissa: 4,
        })} ${receiveToken.symbol}`}
      />
    </>
  );
};
