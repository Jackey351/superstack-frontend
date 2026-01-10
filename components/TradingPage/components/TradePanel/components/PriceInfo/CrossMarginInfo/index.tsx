import { Row } from '@/components/TradingPage/components/DetailsInfo/components/Row';
import React from 'react';
import { useTranslations } from 'next-intl';
import { useOrderService } from '@/services/OrderService/OrderServiceProvider';
import { cn } from '@/lib/utils';
import { useCrossMargin } from '@/context/crossMargin';
import { AccountMode } from 'superstack-wallet-sdk';

const CrossMarginInfo = () => {
  const t = useTranslations();
  const { isAutoBorrow, isAutoRepay, isOpenPosition } = useOrderService();
  const { accountMode } = useCrossMargin();

  if (accountMode !== AccountMode.Unified) {
    return null;
  }
  if (isOpenPosition && isAutoBorrow) {
    return (
      <Row
        label={t('Borrowing')}
        labelClassName="text-xs"
        valueClassName={cn('text-[11px]', {
          'text-slate-500': false,
        })}
        value={0 + ' USDC'}
      />
    );
  }
  if (!isOpenPosition && isAutoRepay) {
    return (
      <>
        <Row
          label={t('Repay Amount')}
          labelClassName="text-xs"
          valueClassName={cn('text-[11px]', {
            'text-slate-500': false,
          })}
          value={0 + ' USDC'}
        />
        <Row
          label={t('Remaining Borrow')}
          labelClassName="text-xs"
          valueClassName={cn('text-[11px]', {
            'text-slate-500': false,
          })}
          value={0 + ' USDC'}
        />
      </>
    );
  }

  return null;
};

export default CrossMarginInfo;
