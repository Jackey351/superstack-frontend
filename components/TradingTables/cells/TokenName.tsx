import HyperliquidIcon from '@/components/HyperliquidIcon';
import PerpsIcon from '@/components/PerpsIcon';
import SolIcon from '@/components/SolIcon';
import TokenAvatar from '@/components/TokenAvatar';
import { IS_SIT_ENV } from '@/constants';
import { assetDataFamily } from '@/context/hyperliquid/useWebDataCtxs';
import { cn } from '@/lib/utils';
import { useAtomValue } from 'jotai';
import { useTranslations } from 'next-intl';
import React, { FC, ReactNode } from 'react';

export const TokenNameHeader: FC<{
  className?: string;
  style?: React.CSSProperties;
  align?: 'left' | 'right';
}> = ({ className, style, align = 'left' }) => {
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
      {t('Coin')}
    </span>
  );
};

export const TokenNameCell: FC<{
  className?: string;
  style?: React.CSSProperties;
  align?: 'left' | 'right';
  symbol: string;
  imageUrl?: string;
  tokenMint?: string;
  leverage?: number;
  usePerpsIcon?: boolean;
  isBuy?: boolean;
  chain?: string;
  name?: string;
  displayName?: string;
  onClick?: () => void;
}> = ({
  className,
  style,
  align = 'left',
  symbol,
  imageUrl,
  tokenMint,
  leverage: maxLeverage,
  usePerpsIcon = false,
  isBuy,
  chain,
  name,
  displayName,
  onClick,
}) => {
  const handleClick = (event: React.MouseEvent) => {
    if (onClick) {
      event.stopPropagation();
      onClick();
    }
  };

  let finalSymbol = symbol;
  if (
    chain === 'hypercore' &&
    name?.startsWith('Unit ') &&
    symbol.startsWith('U')
  ) {
    finalSymbol = symbol.slice(1);
  }

  let subAvatar: ReactNode = null;
  if (IS_SIT_ENV) {
    if (chain === 'hypercore') {
      subAvatar = (
        <HyperliquidIcon className="absolute -right-1 -bottom-1 size-3" />
      );
    } else if (chain === 'solana') {
      subAvatar = <SolIcon className="absolute -right-1 -bottom-1 size-3" />;
    }
  }

  return (
    <div
      className={cn(
        'flex w-full min-w-[100px] items-center gap-2 font-sans text-sm',
        align === 'left' ? 'justify-start' : 'justify-end',
        onClick ? 'cursor-pointer' : '',
        className,
      )}
      style={style}
      onClick={handleClick}
    >
      <div className="relative size-5 flex-[0_0_20px]">
        {usePerpsIcon ? (
          <PerpsIcon
            coin={symbol}
            className="size-5 flex-[0_0_20px] rounded-full bg-gray-600"
          />
        ) : (
          <TokenAvatar
            tokenMint={tokenMint ?? ''}
            src={imageUrl}
            alt={finalSymbol}
            className="size-5 flex-[0_0_20px] rounded-full bg-gray-600"
          />
        )}
        {subAvatar}
      </div>
      <div className="flex items-center gap-1.5">
        <span>{displayName || finalSymbol}</span>
        {maxLeverage && (
          <span
            className={cn(
              'mt-[1px] text-[13px]',
              isBuy !== undefined
                ? isBuy
                  ? 'text-green-400'
                  : 'text-red-400'
                : 'text-[#FFC43C]',
            )}
          >
            {maxLeverage}x
          </span>
        )}
      </div>
    </div>
  );
};

export const TokenNameWithLeverageCell: FC<
  React.ComponentProps<typeof TokenNameCell>
> = ({ ...props }) => {
  const assetData = useAtomValue(assetDataFamily(props.symbol));
  return (
    <TokenNameCell leverage={assetData?.universe.maxLeverage} {...props} />
  );
};
