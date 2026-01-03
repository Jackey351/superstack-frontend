import React from 'react';
import MaxSlippage from '../PerpsPriceInfo/MaxSlippage';
import Receiving from '../SolanaInfo/Receiving';
import { useAtomValue } from 'jotai';
import { repayCreditAtom } from '@/components/TradingPage/components/TradePanel/atoms';
import { useTranslations } from 'next-intl';
import { useOrderService } from '@/services/OrderService/OrderServiceProvider';

const HyperCoreInfo = () => {
  const repayCredit = useAtomValue(repayCreditAtom);
  const t = useTranslations();
  const { isOpenPosition } = useOrderService();

  // Mock data
  const mockRepayAmount = '120.42';
  const mockRemainingBorrow = '301.88';

  // Only show repay info when selling (not buying)
  const showRepayInfo = repayCredit && !isOpenPosition;

  return (
    <div className="mx-3 flex flex-col gap-2 rounded-lg border border-white/2 bg-white/4 p-3">
      {showRepayInfo && (
        <>
          <div className="flex items-center justify-between">
            <span className="text-xs text-slate-500">{t('Repay Amount')}</span>
            <span className="text-xs text-slate-50">
              {mockRepayAmount} USDC
            </span>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-xs text-slate-500">
              {t('Remaining Borrow')}
            </span>
            <span className="text-xs text-slate-50">
              {mockRemainingBorrow} USDC
            </span>
          </div>
        </>
      )}
      <Receiving />
      <MaxSlippage />
    </div>
  );
};

export default HyperCoreInfo;
