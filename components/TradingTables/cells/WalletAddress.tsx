import { cn } from '@/lib/utils';
import { Funnel } from 'lucide-react';
import ExternalLink from '@/public/external_link.svg';
import Link from 'next/link';
import React, { FC } from 'react';
import { useTradeFilter } from '../hooks/useTradeFilter';
import CopyIcon from '@/components/CopyIcon';

export function formatAddress(address: string) {
  return (
    address.slice(
      address.startsWith('0x') ? 2 : 0,
      address.startsWith('0x') ? 6 : 4,
    ) +
    '...' +
    address.slice(-4)
  );
}

export const WalletAddressHeader: FC<{
  className?: string;
  style?: React.CSSProperties;
  align?: 'left' | 'right';
  title?: string;
}> = ({ className, style, align = 'right', title = 'Wallet' }) => {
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
      {title}
    </span>
  );
};

export const WalletAddressCell: FC<{
  className?: string;
  style?: React.CSSProperties;
  align?: 'left' | 'right';
  address: string | null;
  prefix?: string;
  href?: string | null;
  copyable?: boolean;
  filterKey:
    | 'makerAddress'
    | 'takerAddress'
    | 'traderAddress'
    | 'holderAddress'
    | undefined;
}> = ({
  className,
  style,
  align = 'right',
  address,
  href,
  filterKey,
  prefix,
  copyable,
}) => {
  const { applyTradeFilter, filterData } = useTradeFilter();

  return (
    <div
      className={cn(
        'flex w-full flex-wrap items-center justify-end gap-2 sm:flex-nowrap',
        'min-w-[100px]',
        align === 'left' ? 'justify-start' : 'justify-end',
        !!address ? 'text-slate-50' : 'text-slate-500',
        className,
      )}
      style={style}
    >
      <span>
        {prefix}
        {address ? formatAddress(address) : '-'}
      </span>
      {copyable && address && (
        <CopyIcon
          value={address}
          className="text-slate-500"
          toastMessage={`${address?.slice(0, 6)}...${address?.slice(-4)} copied`}
        />
      )}
      {href && (
        <Link target="_blank" rel="noopener noreferrer" href={href}>
          <ExternalLink className="size-3 text-slate-500" />
        </Link>
      )}
      {filterKey && address && (
        <Funnel
          className={cn('size-3 cursor-pointer text-slate-500', {
            'text-slate-50': filterData[filterKey] === address,
          })}
          fill={filterData[filterKey] === address ? 'currentColor' : undefined}
          onClick={() => {
            const newAddress = filterData[filterKey] === address ? '' : address;
            applyTradeFilter((prev) => ({ ...prev, [filterKey]: newAddress }));
          }}
        />
      )}
    </div>
  );
};
