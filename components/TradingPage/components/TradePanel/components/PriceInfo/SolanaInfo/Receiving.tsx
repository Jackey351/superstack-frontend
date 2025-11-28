import { Row } from '@/components/TradingPage/components/DetailsInfo/components/Row';
import { cn, isValidNumber } from '@/lib/utils';
import { useOrderService } from '@/services/OrderService/OrderServiceProvider';
import { useTranslations } from 'next-intl';
import numbro from 'numbro';
import React from 'react';

const Receiving = () => {
  const t = useTranslations();
  const { form, receiveToken } = useOrderService();

  const receiveAmountInNative = Number(
    form.watch('core.receive.amountInNative'),
  );

  return (
    <Row
      label={t('Receiving')}
      labelClassName="text-xs"
      valueClassName={cn('text-[11px]', {
        'text-slate-500': !isValidNumber(receiveAmountInNative),
      })}
      value={
        isValidNumber(receiveAmountInNative)
          ? `${numbro(receiveAmountInNative).format({
              thousandSeparated: true,
              mantissa: 2,
              optionalMantissa: true,
              trimMantissa: true,
            })} ${receiveToken?.displaySymbol}`
          : '—'
      }
    />
  );
};

export default Receiving;
