import { useOrderService } from '@/services/OrderService/OrderServiceProvider';
import { Row } from '@/components/TradingPage/components/DetailsInfo/components/Row';
import { useTranslations } from 'next-intl';
import BigNumber from 'bignumber.js';
import numbro from 'numbro';
import { cn } from '@/lib/utils';

export const MarginRequired = () => {
  const t = useTranslations();
  const { form } = useOrderService();
  const reduceOnly = form.watch('hyperliquid.reduceOnly');

  const payMarginInUSD = form.watch('core.pay.marginInUSD');
  const marginRequired = BigNumber(payMarginInUSD);
  
  // Show '-' when reduce-only is enabled (closing a position doesn't require new margin)
  const shouldShowDash = reduceOnly;

  return (
    <Row
      label={t('Margin required')}
      labelClassName="text-xs"
      valueClassName={cn('text-[11px]', {
        'text-slate-500': marginRequired.isNaN() || shouldShowDash,
      })}
      value={
        marginRequired.isNaN()  || shouldShowDash
          ? '-'
          : `$${numbro(marginRequired.toString()).format({
              thousandSeparated: true,
              mantissa: 2,
            })}`
      }
    />
  );
};
