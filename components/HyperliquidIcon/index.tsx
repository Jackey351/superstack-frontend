import React, { FC } from 'react';
import HyperliquidImage from '@/public/hyperliquid.webp';
import Image from 'next/image';
import { cn } from '@/lib/utils';

const HyperliquidIcon: FC<{ className?: string }> = ({ className }) => {
  return (
    <Image
      src={HyperliquidImage}
      alt="hyperliquid"
      className={cn('size-4', className)}
    />
  );
};

export default HyperliquidIcon;
