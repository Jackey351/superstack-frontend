import HyperliquidIcon from '@/components/HyperliquidIcon';
import LighterIcon from '@/components/LighterIcon';
import PerpsIcon from '@/components/PerpsIcon';
import TokenAvatar from '@/components/TokenAvatar';
import { assetDataFamily } from '@/context/hyperliquid/useWebDataCtxs';
import { cn, getDisplaySymbolAndName } from '@/lib/utils';
import { TokenChain } from '@/services/OrderService/types';
import { useAtomValue } from 'jotai';
import { useTranslations } from 'next-intl';
import React, { FC, ReactNode, useMemo } from 'react';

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
  if (chain === 'hypercore') {
    [finalSymbol] = getDisplaySymbolAndName(symbol, name ?? '');
  }

  let subAvatar: ReactNode = null;
  switch (chain) {
    // case TokenChain.HyperCore:
    // case AccountTokenChain.HYPERCORE:
    // case ChainType.HYPERCORE_SPOT:
    case TokenChain.HyperPerps: {
      subAvatar = (
        <HyperliquidIcon className="absolute -right-1 -bottom-1 size-3" />
      );
      break;
    }
    // case TokenChain.Solana: {
    //   subAvatar = <SolIcon className="absolute -right-1 -bottom-1 size-3" />;
    //   break;
    // }
    case TokenChain.LighterPerps: {
      subAvatar = (
        <LighterIcon className="absolute -right-1 -bottom-1 size-3" />
      );
      break;
    }
  }

  const [deployer, displaySymbol] = useMemo(() => {
    const name = displayName || finalSymbol;
    if (name.includes(':')) {
      return symbol.split(':');
    }
    return ['hyperliquid', name];
  }, [symbol, displayName, finalSymbol]);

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
        <span>{displaySymbol}</span>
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
        {deployer !== 'hyperliquid' && (
          <div className="flex h-4 items-center justify-center rounded-md border border-[#0092FF]/8 bg-[#0092FF]/12 px-1 text-[10px] text-[#0092FF] uppercase">
            {deployer}
          </div>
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
