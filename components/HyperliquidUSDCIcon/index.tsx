import React, { FC } from 'react';
import usdcIcon from '@/public/hyperUSDC.webp';
import Image from 'next/image';
import { cn } from '@/lib/utils';

const HyperliquidUSDCIcon: FC<{ className?: string }> = ({ className }) => {
  return (
    <Image
      src={usdcIcon}
      alt="hyperliquid usdc"
      className={cn('size-4', className)}
    />
  );
};

export default HyperliquidUSDCIcon;
