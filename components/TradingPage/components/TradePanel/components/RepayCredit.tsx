import { useTranslations } from 'next-intl';
import { Switch } from '@/components/ui/switch';
import { useCrossMargin } from '@/context/crossMargin';
import { useOrderService } from '@/services/OrderService/OrderServiceProvider';
import { TokenChain } from '@/services/OrderService/types';
import { useAtom } from 'jotai';
import { repayCreditAtom } from '../atoms';

const RepayCredit = () => {
  const { accountMode } = useCrossMargin();
  const { isOpenPosition, tradingToken } = useOrderService();
  const t = useTranslations();
  const [repayCredit, setRepayCredit] = useAtom(repayCreditAtom);

  // Mock data
  const mockOutstandingBorrow = '402.32';

  const isSpotOrder = [
    TokenChain.Solana,
    TokenChain.HyperCore,
    TokenChain.HyperEVM,
  ].includes(tradingToken.chain);

  const isPerpsOrder = [
    TokenChain.HyperPerps,
    TokenChain.LighterPerps,
  ].includes(tradingToken.chain);

  // Show for unified mode + (spot sell OR perps close)
  const shouldShow =
    accountMode === 'unified' &&
    !isOpenPosition &&
    (isSpotOrder || isPerpsOrder);

  if (!shouldShow) {
    return null;
  }

  return (
    <>
      <div className="flex items-center justify-between">
        <span className="text-xs text-slate-500">{t('Repay Credit')}</span>
        <Switch
          checked={repayCredit}
          onCheckedChange={setRepayCredit}
          className="cursor-pointer data-[state=unchecked]:!bg-white/8 [&>span]:bg-slate-100"
        />
      </div>
      {repayCredit && (
        <div className="flex items-center justify-between">
          <span className="text-xs text-slate-500">
            {t('Outstanding Borrow')}
          </span>
          <span className="text-xs text-slate-50">
            {mockOutstandingBorrow} USDC
          </span>
        </div>
      )}
    </>
  );
};

export default RepayCredit;
