import Tooltip from '@/components/Tooltip';
import { cn } from '@/lib/utils';
import { FC, ReactNode } from 'react';
import { AccountTokenChain } from '../context/useAccountTokenList';
import TokenIcon from './TokenIcon';
import DisplayNumber, { formatNumber } from '@/components/DisplayNumber';

interface TokenCardProps {
  chain: AccountTokenChain | string;
  address: string;
  name: string;
  symbol: string;
  displayAmount: string;
  amountUSD: string;
  displaySymbol?: string;
  withdrawable?: string;
  imageUrl?: string;
  image?: ReactNode;
}

const TokenCard: FC<{
  token: TokenCardProps;
  amountTooltip?: React.ReactNode;
  onClick?: () => void;
  className?: string;
  subAvatarClassName?: string;
  disabled?: boolean;
  forWithdraw?: boolean;
  dayChange?: number;
}> = ({
  amountTooltip,
  token,
  onClick,
  className,
  subAvatarClassName,
  disabled,
  forWithdraw,
  dayChange,
}) => {
  const showAmount = (
    <span>
      {formatNumber({
        output: 'currency',
        amount:
          forWithdraw && token.withdrawable
            ? token.withdrawable
            : token.amountUSD,
        decimalsCount: 2,
        thousandSeparated: true,
      })}
    </span>
  );

  return (
    <div
      className={cn(
        'hover:bg-white-200 flex w-full shrink-0 cursor-pointer items-center justify-between gap-2 overflow-hidden px-4 py-2.5',
        className,
        disabled && 'opacity-50',
      )}
      onClick={disabled ? undefined : onClick}
    >
      <div className="flex items-center gap-2 overflow-hidden">
        <TokenIcon token={token} subAvatarClassName={subAvatarClassName} />
        <div className="flex w-full flex-col justify-between overflow-hidden">
          <div className="overflow-hidden text-ellipsis whitespace-nowrap">
            {token.displaySymbol || token.name}
          </div>
          <span className="overflow-hidden text-sm text-ellipsis whitespace-nowrap text-slate-500">
            <DisplayNumber
              amount={
                forWithdraw && token.withdrawable
                  ? token.withdrawable
                  : (token.displayAmount ?? 0)
              }
              className={cn(
                'flex w-full items-center gap-1 text-right text-sm',
                'justify-start',
              )}
              suffix={` ${token.displaySymbol || token.symbol}`}
            />
          </span>
        </div>
      </div>
      <div className="flex shrink-0 flex-col items-end">
        {amountTooltip ? (
          <Tooltip
            side="bottom"
            trigger={
              <div
                className={cn(
                  // 'inline-flex',
                  'justify-end text-right',
                  'cursor-pointer underline decoration-slate-500 decoration-dashed decoration-1 underline-offset-4',
                )}
              >
                {showAmount}
              </div>
            }
          >
            <div className="max-w-[200px] text-left text-pretty">
              {amountTooltip}
            </div>
          </Tooltip>
        ) : (
          showAmount
        )}

        {dayChange !== null && dayChange !== undefined && (
          <DisplayNumber
            amount={dayChange}
            prefix="$"
            className="text-right text-sm"
            colored
            showSign
          />
        )}
      </div>
    </div>
  );
};

export default TokenCard;
