import React, { FC, ReactNode, useMemo, useRef } from 'react';
import { useOrderService } from '@/services/OrderService/OrderServiceProvider';
import { useTranslations } from 'next-intl';
import { cn } from '@/lib/utils';
import { formatNumber } from '../DisplayNumber';
import { Checkbox } from '../ui/checkbox';
import BigNumber from 'bignumber.js';
import { useCrossMargin } from '@/context/crossMargin';
import { motion, AnimatePresence } from 'framer-motion';
import { AccountMode } from 'superstack-wallet-sdk';
import { useActiveWallet } from '@/context/wallet';

const Rows: FC<{ entryPriceInUSD: string | undefined }> = ({
  entryPriceInUSD,
}) => {
  const { accountMode } = useCrossMargin();
  const { wallet } = useActiveWallet();
  const isInitialRender = useRef(true);
  const t = useTranslations();
  const { form, isLongOrder, isAutoRepay, setIsAutoRepay } = useOrderService();
  const payPriceInUSD = form.watch('core.pay.priceInUSD');
  const payAmountInNative = form.watch('core.pay.amountInNative');
  const estimatedClosedPnL = isLongOrder
    ? BigNumber(entryPriceInUSD ?? '0')
        .minus(payPriceInUSD)
        .multipliedBy(payAmountInNative)
    : BigNumber(payPriceInUSD)
        .minus(entryPriceInUSD ?? '0')
        .multipliedBy(payAmountInNative);

  const rows = useMemo<
    Array<{
      label: ReactNode;
      value: string;
      labelClassName?: string;
      valueClassName?: string;
      visible: boolean;
    }>
  >(() => {
    return [
      {
        label: (
          <div
            className="flex cursor-pointer items-center gap-2"
            onClick={() => setIsAutoRepay(!isAutoRepay)}
          >
            <Checkbox checked={isAutoRepay} className="size-3.5" />
            <span className="text-slate-50">{t('Repay Margin')}</span>
          </div>
        ),
        value: t('outstanding_borrow', {
          amount: 0,
          tokenName: 'USDC',
        }),
        valueClassName: 'text-slate-500',
        visible: true,
      },
      {
        label: t('Repay Amount'),
        value: `${formatNumber({
          amount: payAmountInNative,
          output: 'currency',
        })}`,
        visible: isAutoRepay,
      },
      {
        label: t('Remaining Borrow'),
        value: `${formatNumber({
          amount: payAmountInNative,
          output: 'currency',
        })}`,
        visible: isAutoRepay,
      },
      {
        label: t('Estimated_closed_PnL'),
        value: `${estimatedClosedPnL.gt(0) ? '+' : ''}${formatNumber({
          amount: estimatedClosedPnL,
          output: 'currency',
        })}`,
        valueClassName: cn(
          estimatedClosedPnL.isGreaterThan(0)
            ? 'text-green-500'
            : estimatedClosedPnL.isLessThan(0)
              ? 'text-red-500'
              : 'text-slate-500',
        ),
        visible: !estimatedClosedPnL.isNaN(),
      },
    ];
  }, [estimatedClosedPnL, isAutoRepay, payAmountInNative, setIsAutoRepay, t]);

  if (
    accountMode !== AccountMode.Unified ||
    !wallet?.isSuperstackRootEthereumAddress
  ) {
    return null;
  }

  return null;

  return (
    <motion.div
      layout
      className="flex flex-col gap-2 overflow-hidden"
      transition={{
        layout: {
          type: 'spring',
          stiffness: 400,
          damping: 30,
          mass: 0.5,
        },
      }}
    >
      <AnimatePresence mode="sync">
        {rows.map((row, index) =>
          row.visible ? (
            <motion.div
              key={index}
              layout
              initial={
                isInitialRender.current
                  ? { opacity: 1, height: 'auto' }
                  : { opacity: 0, height: 0 }
              }
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              transition={{
                type: 'spring',
                stiffness: 400,
                damping: 30,
                mass: 0.5,
                opacity: {
                  duration: 0.2,
                  ease: 'easeOut',
                },
              }}
              onAnimationComplete={() => {
                if (isInitialRender.current) {
                  isInitialRender.current = false;
                }
              }}
            >
              <div className="flex justify-between">
                <span className="text-sm text-slate-500">{row.label}</span>
                <span className={cn(row.valueClassName, 'text-sm')}>
                  {row.value}
                </span>
              </div>
            </motion.div>
          ) : null,
        )}
      </AnimatePresence>
    </motion.div>
  );
};

export default Rows;
