// import SolIcon from '../SolIcon';
import WorkIcon from '@/public/footer_work.svg';
// import BalanceIcon from '@/public/balance.svg';
// import DisplayNumber from '../DisplayNumber';
// import { useBalance } from '@/hooks/use-balance';
import { useActiveWallet } from '@/context/wallet';
// import HyperliquidUSDCIcon from '../HyperliquidUSDCIcon';
import { Separator } from '@/components/ui/separator';
import { useAtomValue } from 'jotai';
import { useTranslations } from 'next-intl';
import numbro from 'numbro';
import {
  // creditPositionsAtom,
  totalAccountValueAtom,
} from '../ActiveWallet/atoms';
// import { CreditStatusIcon } from '../ActiveWallet/routes/Home/CreditStatus';
import Tooltip from '../Tooltip';
import CrossMarginStatus from './CrossMarginStatus';

const Balance = () => {
  const { wallet } = useActiveWallet();
  const t = useTranslations();

  const totalAccountValue = useAtomValue(totalAccountValueAtom);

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
      <CrossMarginStatus />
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
