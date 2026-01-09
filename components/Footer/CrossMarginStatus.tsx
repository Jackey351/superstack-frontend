import VaultIcon from '@/public/footer_vault.svg';
import CheckCircleIcon from '@/public/wallet/check_circle.svg';
import CautionIcon from '@/public/caution.svg';
import ErrorIcon from '@/public/error.svg';
import { useActiveWallet } from '@/context/wallet';
import { useCrossMargin } from '@/context/crossMargin';
import { useTranslations } from 'next-intl';
import numbro from 'numbro';
import Tooltip from '../Tooltip';
import { useQueryAccountByIds } from '@/app/margin/hooks/useQueryAccountByIds';
import { getMarginStatus, MarginStatus } from '@/app/margin/utils';

const MarginStatusIcon = ({ status }: { status: MarginStatus }) => {
  if (!status) return null;
  if (status === 'safe')
    return <CheckCircleIcon className="size-4 text-green-500" />;
  if (status === 'warning')
    return <CautionIcon className="size-4 text-yellow-500" />;
  return <ErrorIcon className="size-4 text-red-500" />;
};

const formatUsd = (value: number | undefined) => {
  if (value === undefined) return '$0.00';
  return `$${numbro(value).format({ thousandSeparated: true, mantissa: 2 })}`;
};

const CrossMarginStatus = () => {
  const { wallet } = useActiveWallet();
  const t = useTranslations();
  const { accountMode } = useCrossMargin();

  const { data: accountData } = useQueryAccountByIds({
    accountIds: wallet?.ethereumAddress ? [wallet.ethereumAddress] : [],
    enabled: !!wallet?.ethereumAddress && accountMode === 'unified',
  });
  const account = accountData?.accounts?.[0];

  if (accountMode !== 'unified') return null;

  return (
    <Tooltip
      trigger={
        <div className="flex items-center gap-1.5 font-mono text-slate-500 select-none">
          <VaultIcon className="size-4" />
          {formatUsd(account?.available_to_borrow)}/
          {formatUsd(account?.outstanding_borrow)}
          <MarginStatusIcon status={getMarginStatus(account?.margin_level)} />
        </div>
      }
    >
      <div className="flex items-center gap-1">
        <span>
          {t('Available to Borrow')} / {t('Outstanding Borrow')}. ML:{' '}
          {account?.margin_level?.toFixed(2) ?? '0.00'}
        </span>
      </div>
    </Tooltip>
  );
};

export default CrossMarginStatus;
