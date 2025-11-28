import React, { FC } from 'react';
import { useOrderService } from '@/services/OrderService/OrderServiceProvider';
import { Row } from '@/components/TradingPage/components/DetailsInfo/components/Row';
import { useTranslations } from 'next-intl';
import BigNumber from 'bignumber.js';
import numbro from 'numbro';
import { isValidNumber } from '@/lib/isValidNumber';
import { cn } from '@/lib/utils';
import { usePositions } from '@/hooks/use-positions';
import { OrderType } from '@/services/OrderService/types';

const PerpsClosePositionInfo: FC = () => {
  const t = useTranslations();
  const { form, payToken, isLongOrder, orderType } = useOrderService();
  const { getPerpsPosition } = usePositions();
  const position = getPerpsPosition({ tokenId: payToken.symbol });
  const payAmountInUSD = form.watch('core.pay.amountInUSD');
  const formPayPriceInUSD = form.watch('core.pay.priceInUSD');
  const payAmountInNative = form.watch('core.pay.amountInNative');

  let estimatedClosedPnL = '';
  const payPriceInUSD =
    orderType === OrderType.LIMIT
      ? formPayPriceInUSD
      : payToken.currentPriceInUSD;
  if (position) {
    estimatedClosedPnL = isLongOrder
      ? BigNumber(position.position.entryPx ?? '0')
          .minus(payPriceInUSD)
          .multipliedBy(payAmountInNative)
          .toString()
      : BigNumber(payPriceInUSD)
          .minus(position.position.entryPx ?? '0')
          .multipliedBy(payAmountInNative)
          .toString();
  }

  return (
    <div className="mx-3 flex flex-col gap-2 rounded-lg border border-white/2 bg-white/4 p-3">
      <Row
        label={t('Position Size')}
        labelClassName="text-xs"
        valueClassName={cn('text-[11px] text-slate-50', {
          'text-slate-500':
            !isValidNumber(payToken.balanceInUSD) || !payToken.hasPosition,
        })}
        value={
          payToken.hasPosition
            ? `$${numbro(payToken.balanceInUSD).format({
                thousandSeparated: true,
                mantissa: 2,
              })}`
            : '-'
        }
      />
      <Row
        label={t('Closing Size')}
        labelClassName="text-xs"
        valueClassName={cn('text-[11px] text-slate-50', {
          'text-slate-500':
            !isValidNumber(payAmountInUSD) || !payToken.hasPosition,
        })}
        value={
          isValidNumber(payAmountInUSD) && payToken.hasPosition
            ? `$${numbro(payAmountInUSD).format({
                thousandSeparated: true,
                mantissa: 2,
              })}`
            : '-'
        }
      />
      <Row
        label={t('Closing PnL')}
        labelClassName="text-xs"
        valueClassName={cn('text-[11px] text-slate-50', {
          'text-green-500': BigNumber(estimatedClosedPnL ?? '0').gt(0),
          'text-red-500': BigNumber(estimatedClosedPnL ?? '0').lt(0),
          'text-slate-500': !isValidNumber(estimatedClosedPnL),
        })}
        value={
          isValidNumber(estimatedClosedPnL)
            ? numbro(estimatedClosedPnL).format({
                thousandSeparated: true,
                mantissa: 2,
                output: 'currency',
              })
            : '-'
        }
      />
    </div>
  );
};

export default PerpsClosePositionInfo;
