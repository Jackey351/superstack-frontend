import { cn } from '@/lib/utils';
import Link from 'next/link';
import React, { FC } from 'react';
import ExternalLink from '@/public/external_link.svg';
import { formatAddress } from './WalletAddress';
import { useTranslations } from 'next-intl';

export const TransactionHashHeader: FC<{
  className?: string;
  style?: React.CSSProperties;
  align?: 'left' | 'right';
}> = ({ className, style, align = 'right' }) => {
  const t = useTranslations();

  return (
    <span
      className={cn(
        'inline-flex w-full min-w-[100px]',
        align === 'left' ? 'justify-start' : 'justify-end',
        align === 'left' ? 'text-left' : 'text-right',
        className,
      )}
      style={style}
    >
      {t('transaction_hash')}
    </span>
  );
};

const EMPTY_HASH =
  '0x0000000000000000000000000000000000000000000000000000000000000000';

export const TransactionHashCell: FC<{
  className?: string;
  style?: React.CSSProperties;
  align?: 'left' | 'right';
  hash: string;
  href?: string;
}> = ({ className, style, align = 'right', hash, href }) => {
  return (
    <div
      className={cn(
        'flex w-full items-center justify-end gap-2 text-slate-50',
        'min-w-[100px]',
        align === 'left' ? 'justify-start' : 'justify-end',
        className,
      )}
      style={style}
    >
      <span className={hash === EMPTY_HASH ? 'text-slate-500' : ''}>
        {hash === EMPTY_HASH ? '-' : formatAddress(hash)}
      </span>
      {href && hash !== EMPTY_HASH && (
        <Link target="_blank" rel="noopener noreferrer" href={href}>
          <ExternalLink className="size-3 text-slate-500" />
        </Link>
      )}
    </div>
  );
};
