import { cn } from '@/lib/utils';
import { BaseToken } from '@/services/OrderService/types';
import { Info } from 'lucide-react';
import { FC } from 'react';

const SolToHyperliquidExchangeMessage: FC<{
  solAmountInNative: string;
  targetAmountInNative: string;
  targetTokenSymbol: string;
  className?: string;
}> = ({
  solAmountInNative,
  targetAmountInNative,
  targetTokenSymbol,
  className,
}) => {
  return (
    <div
      className={cn(
        'bg-dark-900 flex items-center gap-2 rounded-md p-2 text-xs',
        className,
      )}
    >
      <Info className="text-gray-500" />
      {/* TODO: Add translation */}
      <div>
        Superstack will auto-convert{' '}
        <span className="text-brand-primary">{solAmountInNative} SOL</span> for{' '}
        <span className="text-brand-primary">
          {targetAmountInNative} {targetTokenSymbol}
        </span>{' '}
        on Hyperliquid and place the order.{' '}
        {targetTokenSymbol === BaseToken.HyperliquidUSDC &&
          'A one-time $1 deposit fee applies to your first order on Hyperliquid.'}
      </div>
    </div>
  );
};

export default SolToHyperliquidExchangeMessage;
