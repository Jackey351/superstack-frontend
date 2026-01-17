import { useQueryAccountByIds } from '@/app/margin/hooks/useQueryAccountByIds';
import { getMarginStatus, MarginStatus } from '@/app/margin/utils';
import { useCrossMargin } from '@/context/crossMargin';
import { useActiveWallet } from '@/context/wallet';
import VaultIcon from '@/public/footer_vault.svg';
import { useTranslations } from 'next-intl';
import numbro from 'numbro';
import Tooltip from '../Tooltip';
import { AccountMode } from 'superstack-wallet-sdk';

export const MarginStatusIcon = ({
  status,
  className,
}: {
  status: MarginStatus;
  className?: string;
}) => {
  if (!status) return null;
  if (status === 'safe')
    return (
      <svg
        className={className}
        width="14"
        height="14"
        viewBox="0 0 14 14"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <mask
          id="mask0_17711_46240"
          maskUnits="userSpaceOnUse"
          x="0"
          y="0"
          width="14"
          height="14"
        >
          <rect width="14" height="14" fill="#D9D9D9" />
        </mask>
        <g mask="url(#mask0_17711_46240)">
          <path
            d="M6.18464 9.68268L10.2971 5.57018L9.48047 4.75352L6.18464 8.04935L4.52214 6.38685L3.70547 7.20352L6.18464 9.68268ZM7.0013 12.8327C6.19436 12.8327 5.43602 12.6796 4.7263 12.3733C4.01658 12.0671 3.39922 11.6514 2.87422 11.1264C2.34922 10.6014 1.93359 9.98407 1.62734 9.27435C1.32109 8.56463 1.16797 7.80629 1.16797 6.99935C1.16797 6.1924 1.32109 5.43407 1.62734 4.72435C1.93359 4.01463 2.34922 3.39727 2.87422 2.87227C3.39922 2.34727 4.01658 1.93164 4.7263 1.62539C5.43602 1.31914 6.19436 1.16602 7.0013 1.16602C7.80825 1.16602 8.56658 1.31914 9.2763 1.62539C9.98602 1.93164 10.6034 2.34727 11.1284 2.87227C11.6534 3.39727 12.069 4.01463 12.3753 4.72435C12.6815 5.43407 12.8346 6.1924 12.8346 6.99935C12.8346 7.80629 12.6815 8.56463 12.3753 9.27435C12.069 9.98407 11.6534 10.6014 11.1284 11.1264C10.6034 11.6514 9.98602 12.0671 9.2763 12.3733C8.56658 12.6796 7.80825 12.8327 7.0013 12.8327ZM7.0013 11.666C8.30408 11.666 9.40755 11.2139 10.3117 10.3098C11.2159 9.4056 11.668 8.30213 11.668 6.99935C11.668 5.69657 11.2159 4.5931 10.3117 3.68893C9.40755 2.78477 8.30408 2.33268 7.0013 2.33268C5.69852 2.33268 4.59505 2.78477 3.69089 3.68893C2.78672 4.5931 2.33464 5.69657 2.33464 6.99935C2.33464 8.30213 2.78672 9.4056 3.69089 10.3098C4.59505 11.2139 5.69852 11.666 7.0013 11.666Z"
            fill="#04DF74"
          />
        </g>
      </svg>
    );
  if (status === 'warning')
    return (
      <svg
        className={className}
        width="14"
        height="14"
        viewBox="0 0 14 14"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <mask
          id="mask0_17711_46288"
          maskUnits="userSpaceOnUse"
          x="0"
          y="0"
          width="14"
          height="14"
        >
          <rect width="14" height="14" fill="#D9D9D9" />
        </mask>
        <g mask="url(#mask0_17711_46288)">
          <path
            d="M0.582031 12.2493L6.9987 1.16602L13.4154 12.2493H0.582031ZM2.59453 11.0827H11.4029L6.9987 3.49935L2.59453 11.0827ZM6.9987 10.4993C7.16398 10.4993 7.30252 10.4434 7.41432 10.3316C7.52613 10.2198 7.58203 10.0813 7.58203 9.91602C7.58203 9.75074 7.52613 9.6122 7.41432 9.50039C7.30252 9.38859 7.16398 9.33268 6.9987 9.33268C6.83342 9.33268 6.69488 9.38859 6.58307 9.50039C6.47127 9.6122 6.41536 9.75074 6.41536 9.91602C6.41536 10.0813 6.47127 10.2198 6.58307 10.3316C6.69488 10.4434 6.83342 10.4993 6.9987 10.4993ZM6.41536 8.74935H7.58203V5.83268H6.41536V8.74935Z"
            fill="#FFD024"
          />
        </g>
      </svg>
    );
  if (status === 'at-risk')
    return (
      <svg
        className={className}
        width="12"
        height="12"
        viewBox="0 0 12 12"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <path
          d="M5.83333 8.75C5.99861 8.75 6.13715 8.6941 6.24896 8.58229C6.36076 8.47049 6.41667 8.33195 6.41667 8.16667C6.41667 8.00139 6.36076 7.86285 6.24896 7.75104C6.13715 7.63924 5.99861 7.58333 5.83333 7.58333C5.66806 7.58333 5.52951 7.63924 5.41771 7.75104C5.3059 7.86285 5.25 8.00139 5.25 8.16667C5.25 8.33195 5.3059 8.47049 5.41771 8.58229C5.52951 8.6941 5.66806 8.75 5.83333 8.75ZM5.25 6.41667H6.41667V2.91667H5.25V6.41667ZM5.83333 11.6667C5.02639 11.6667 4.26806 11.5135 3.55833 11.2073C2.84861 10.901 2.23125 10.4854 1.70625 9.96042C1.18125 9.43542 0.765625 8.81806 0.459375 8.10833C0.153125 7.39861 0 6.64028 0 5.83333C0 5.02639 0.153125 4.26806 0.459375 3.55833C0.765625 2.84861 1.18125 2.23125 1.70625 1.70625C2.23125 1.18125 2.84861 0.765625 3.55833 0.459375C4.26806 0.153125 5.02639 0 5.83333 0C6.64028 0 7.39861 0.153125 8.10833 0.459375C8.81806 0.765625 9.43542 1.18125 9.96042 1.70625C10.4854 2.23125 10.901 2.84861 11.2073 3.55833C11.5135 4.26806 11.6667 5.02639 11.6667 5.83333C11.6667 6.64028 11.5135 7.39861 11.2073 8.10833C10.901 8.81806 10.4854 9.43542 9.96042 9.96042C9.43542 10.4854 8.81806 10.901 8.10833 11.2073C7.39861 11.5135 6.64028 11.6667 5.83333 11.6667ZM5.83333 10.5C7.13611 10.5 8.23958 10.0479 9.14375 9.14375C10.0479 8.23958 10.5 7.13611 10.5 5.83333C10.5 4.53056 10.0479 3.42708 9.14375 2.52292C8.23958 1.61875 7.13611 1.16667 5.83333 1.16667C4.53056 1.16667 3.42708 1.61875 2.52292 2.52292C1.61875 3.42708 1.16667 4.53056 1.16667 5.83333C1.16667 7.13611 1.61875 8.23958 2.52292 9.14375C3.42708 10.0479 4.53056 10.5 5.83333 10.5Z"
          fill="#FF5765"
        />
      </svg>
    );
  return null;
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
    enabled: !!wallet?.ethereumAddress && accountMode === AccountMode.Unified,
  });
  const account = accountData?.accounts?.[0];

  if (!AccountMode.Unified) return null;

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
          {t('Available to Borrow')} / {t('Outstanding Borrow')}. Margin Level:{' '}
          {account?.margin_level?.toFixed(2) ?? '0.00'}
        </span>
      </div>
    </Tooltip>
  );
};

export default CrossMarginStatus;
