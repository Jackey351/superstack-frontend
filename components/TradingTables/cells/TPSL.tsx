import { cn } from '@/lib/utils';
import React, { FC, MouseEvent, useState } from 'react';
import EditIcon from '@/public/edit.svg';
import EditTPSL from '@/components/EditTPSL';
import {
  BaseToken,
  TokenChain,
  TradeSide,
} from '@/services/OrderService/types';
import numbro from 'numbro';

export const TPSLHeader: FC<{
  className?: string;
  style?: React.CSSProperties;
  align?: 'left' | 'right';
}> = ({ className, style, align = 'right' }) => {
  return (
    <span
      className={cn(
        'inline-flex w-full min-w-[70px]',
        align === 'left' ? 'justify-start' : 'justify-end',
        align === 'left' ? 'text-left' : 'text-right',
        className,
      )}
      style={style}
    >
      TP/SL
    </span>
  );
};

export const TPSLCell: FC<{
  className?: string;
  style?: React.CSSProperties;
  align?: 'left' | 'right';
  tpUsd?: string;
  slUsd?: string;
  symbol: string;
  amountInUSD?: string;
  entryPriceInUSD?: string;
  positionSide?: TradeSide;
  isPositionTPSL?: boolean;
  editable?: boolean;
}> = ({
  className,
  style,
  align = 'right',
  tpUsd,
  slUsd,
  symbol,
  amountInUSD,
  entryPriceInUSD,
  positionSide,
  editable = false,
  isPositionTPSL = true,
}) => {
  const [editTPSLModalOpen, setEditTPSLModalOpen] = useState(false);
  return (
    <div
      className={cn(
        'inline-flex w-full min-w-[70px] items-center gap-2 text-right text-xs',
        align === 'left' ? 'justify-start' : 'justify-end',
        align === 'left' ? 'text-left' : 'text-right',
        className,
      )}
      style={style}
    >
      <div className="flex items-center gap-1">
        {tpUsd ? (
          <span className="text-slate-50">
            $
            {numbro(tpUsd).format({
              thousandSeparated: true,
            })}
          </span>
        ) : (
          <span className="text-slate-500">-</span>
        )}
        <span className="text-slate-500">/</span>
        {slUsd ? (
          <span className="text-slate-50">
            $
            {numbro(slUsd).format({
              thousandSeparated: true,
            })}
          </span>
        ) : (
          <span className="text-slate-500">-</span>
        )}
      </div>
      {editable && (
        <EditIcon
          className="size-4 cursor-pointer text-slate-500 transition-colors duration-200 hover:text-slate-50"
          onClick={(e: MouseEvent) => {
            e.preventDefault();
            e.stopPropagation();
            setEditTPSLModalOpen(true);
          }}
        />
      )}
      {editable && (
        <EditTPSL
          open={editTPSLModalOpen}
          onOpenChange={setEditTPSLModalOpen}
          receiveToken={{
            symbol,
            chain: TokenChain.HyperPerps,
          }}
          payToken={{
            baseToken: BaseToken.HyperPerpsUSDC,
          }}
          amountInUSD={amountInUSD}
          entryPriceInUSD={entryPriceInUSD}
          positionSide={positionSide}
          isPositionTPSL={isPositionTPSL}
        />
      )}
    </div>
  );
};
