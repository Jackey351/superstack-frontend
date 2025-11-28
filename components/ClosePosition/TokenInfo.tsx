import React, { FC } from 'react';
import numbro from 'numbro';
import { useOrderService } from '@/services/OrderService/OrderServiceProvider';
import { useTranslations } from 'next-intl';
import { OrderType } from '@/services/OrderService/types';

const TokenInfo: FC = () => {
  const t = useTranslations();
  const { tradingToken, orderType } = useOrderService();

  if (orderType === OrderType.LIMIT) {
    return null;
  }

  return (
    <div className="flex flex-col gap-3 text-sm">
      <div className="flex items-center justify-between gap-2">
        <span className="text-slate-500">{t('Size')}</span>
        <div>
          $
          {numbro(tradingToken.balanceInUSD).format({
            thousandSeparated: true,
            mantissa: 2,
          })}
        </div>
      </div>
      <div className="flex items-center justify-between gap-2">
        <span className="text-slate-500">{t('Price')}</span>
        <div>{t('Market')}</div>
      </div>
    </div>
  );
};

export default TokenInfo;
