'use client';

import React, { FC } from 'react';
import WalletLogo from '@/public/account_balance_wallet.svg';
import SolLogo from '@/public/sol.svg';
import { useBalance } from '@/hooks/use-balance';
import DisplayNumber from '@/components/DisplayNumber';
import { cn } from '@/lib/utils';

const WalletBalance: FC<{
  className?: string;
  logoClassName?: string;
  currencyClassName?: string;
}> = ({ className, logoClassName, currencyClassName }) => {
  const { solBalance } = useBalance();

  return (
    <div
      className={cn(
        'flex cursor-pointer items-center justify-center gap-2 rounded-md bg-white/10 px-3 py-1',
        className,
      )}
    >
      <WalletLogo className={cn('size-6 flex-[0_0_24px]', logoClassName)} />
      <SolLogo className={cn('size-6 flex-[0_0_24px]', logoClassName)} />
      <DisplayNumber
        amount={solBalance}
        className={cn('flex-1 text-sm', currencyClassName)}
      />
    </div>
  );
};

export default WalletBalance;
