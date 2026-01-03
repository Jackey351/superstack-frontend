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
import { useAtomValue } from 'jotai';
import { repayCreditAtom } from '@/components/TradingPage/components/TradePanel/atoms';

const PerpsClosePositionInfo: FC = () => {
  const t = useTranslations();
  const { form, payToken, isLongOrder, orderType, receiveToken } =
    useOrderService();
  const repayCredit = useAtomValue(repayCreditAtom);

  // Mock data
  const mockRepayAmount = '120.42';
  const mockRemainingBorrow = '301.88';
  const { getPerpsPosition } = usePositions();
  const position = getPerpsPosition({ tokenId: payToken.symbol });
  const formPayPriceInUSD = form.watch('core.pay.priceInUSD');
  const payAmountInNative = form.watch('core.pay.amountInNative');

  let estimatedClosedPnL = '';
  let receivingAmount = '';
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

    // Calculate proportional margin for the portion being closed
    const positionSize = BigNumber(position.position.szi ?? '0').abs();
    const marginUsed = BigNumber(position.position.marginUsed ?? '0');
    const proportionalMargin =
      positionSize.gt(0) && isValidNumber(payAmountInNative)
        ? marginUsed.multipliedBy(payAmountInNative).dividedBy(positionSize)
        : BigNumber(0);

    // Receiving amount = margin + PnL
    const pnlValue = isValidNumber(estimatedClosedPnL)
      ? BigNumber(estimatedClosedPnL)
      : BigNumber(0);
    receivingAmount = proportionalMargin.plus(pnlValue).toString();
  }

  return (
    <div className="mx-3 flex flex-col gap-2 rounded-lg border border-white/2 bg-white/4 p-3">
      <Row
        label={t('Closing PnL')}
        labelClassName="text-xs"
        valueClassName={cn('text-[11px] text-slate-50', {
          'text-green-500':
            isValidNumber(estimatedClosedPnL) &&
            BigNumber(estimatedClosedPnL).abs().gte(0.005) &&
            BigNumber(estimatedClosedPnL).gt(0),
          'text-red-500':
            isValidNumber(estimatedClosedPnL) &&
            BigNumber(estimatedClosedPnL).abs().gte(0.005) &&
            BigNumber(estimatedClosedPnL).lt(0),
          'text-slate-500': !isValidNumber(estimatedClosedPnL),
        })}
        value={
          isValidNumber(estimatedClosedPnL)
            ? (() => {
                const pnlValue = BigNumber(estimatedClosedPnL);
                // For very small values that round to zero, show $0.00 instead of -$.00
                if (pnlValue.abs().lt(0.005)) {
                  return numbro(0).format({
                    thousandSeparated: true,
                    mantissa: 2,
                    output: 'currency',
                  });
                }
                return numbro(estimatedClosedPnL).format({
                  thousandSeparated: true,
                  mantissa: 2,
                  output: 'currency',
                });
              })()
            : '-'
        }
      />
      {repayCredit && (
        <>
          <Row
            label={t('Repay Amount')}
            labelClassName="text-xs"
            valueClassName="text-xs"
            value={`${mockRepayAmount} USDC`}
          />
          <Row
            label={t('Remaining Borrow')}
            labelClassName="text-xs"
            valueClassName="text-xs"
            value={`${mockRemainingBorrow} USDC`}
          />
        </>
      )}
      <Row
        label={t('Receiving')}
        labelClassName="text-xs"
        valueClassName={cn('text-[11px]', {
          'text-slate-500': !isValidNumber(receivingAmount),
        })}
        value={
          isValidNumber(receivingAmount)
            ? `${numbro(receivingAmount).format({
                thousandSeparated: true,
                mantissa: 2,
                optionalMantissa: true,
                trimMantissa: true,
              })} ${receiveToken?.displaySymbol ?? 'USDC (Perps)'}`
            : '—'
        }
      />
    </div>
  );
};

export default PerpsClosePositionInfo;
