// import SolIcon from '../SolIcon';
import VaultIcon from '@/public/footer_vault.svg';
import WorkIcon from '@/public/footer_work.svg';
// import BalanceIcon from '@/public/balance.svg';
// import DisplayNumber from '../DisplayNumber';
// import { useBalance } from '@/hooks/use-balance';
import { useActiveWallet } from '@/context/wallet';
// import HyperliquidUSDCIcon from '../HyperliquidUSDCIcon';
import { Separator } from '@/components/ui/separator';
import { useCrossMargin } from '@/context/crossMargin';
import { useAtomValue } from 'jotai';
import { useTranslations } from 'next-intl';
import numbro from 'numbro';
import {
  // creditPositionsAtom,
  totalAccountValueAtom,
} from '../ActiveWallet/atoms';
// import { CreditStatusIcon } from '../ActiveWallet/routes/Home/CreditStatus';
import Tooltip from '../Tooltip';

const Balance = () => {
  const { wallet } = useActiveWallet();
  const t = useTranslations();
  const { isCrossMarginEnabled } = useCrossMargin();

  const totalAccountValue = useAtomValue(totalAccountValueAtom);
  // const creditPositions = useAtomValue(creditPositionsAtom);
  // const maxToBorrow = useAtomValue(creditMaxBorrowAmountAtom);

  if (!wallet?.solanaAddress) return null;

  return (
    <div className="flex items-center gap-4 text-xs text-slate-50">
      <Tooltip
        trigger={
          <div className="flex items-center gap-1.5 font-mono text-slate-500 select-none">
            <WorkIcon className="size-4" />$
            {numbro(totalAccountValue).format({
              thousandSeparated: true,
              mantissa: 2,
            })}
          </div>
        }
      >
        {t('Total Account Value')}
      </Tooltip>
      {isCrossMarginEnabled && (
        <Tooltip
          trigger={
            <div className="flex items-center gap-1.5 font-mono text-slate-500 select-none">
              <VaultIcon className="size-4" />
              $100.00/$40.30
              {/* {creditPositions.currentLtv && (
                <CreditStatusIcon status={creditPositions.status} />
              )} */}
            </div>
          }
        >
          {
            <div className="flex items-center gap-1">
              <span>
                {t('Available to Borrow')} / {t('Outstanding Borrow')}. ML: 2.33
              </span>
            </div>
          }
        </Tooltip>
      )}

      {/* <Tooltip
        trigger={
          <div className="flex items-center gap-1.5 font-mono text-slate-500 select-none">
            $0.00
            <div className="relative">
              <BalanceIcon className="size-4" />
            </div>
          </div>
        }
      >
        {t('Coming Soon')}
      </Tooltip> */}
      <Separator orientation="vertical" className="bg-white-300 !h-4" />
    </div>
  );
};

export default Balance;
