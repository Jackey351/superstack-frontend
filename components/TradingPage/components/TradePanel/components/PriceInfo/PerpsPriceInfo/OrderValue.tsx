import React from 'react';
import { Row } from '@/components/TradingPage/components/DetailsInfo/components/Row';
import { cn } from '@/lib/utils';
import { isValidNumber } from '@/lib/isValidNumber';
import { useOrderService } from '@/services/OrderService/OrderServiceProvider';
import { useTranslations } from 'next-intl';
import numbro from 'numbro';

const OrderValue = () => {
  const t = useTranslations();
  const { form } = useOrderService();

  const payAmountInUSD = form.watch('core.pay.amountInUSD');

  return (
    <Row
      label={t('Order Value')}
      labelClassName="text-xs"
      valueClassName={cn('text-[11px]', {
        'text-slate-500': !isValidNumber(payAmountInUSD),
      })}
      value={
        isValidNumber(payAmountInUSD)
          ? `$${numbro(payAmountInUSD).format({
              thousandSeparated: true,
              mantissa: 2,
              optionalMantissa: true,
              trimMantissa: true,
            })}`
          : '—'
      }
    />
  );
};

export default OrderValue;
