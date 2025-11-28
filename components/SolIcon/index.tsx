import React, { FC } from 'react';
import SolImage from '@/public/sol_black_bg.webp';
import Image from 'next/image';
import { cn } from '@/lib/utils';

const SolIcon: FC<{ className?: string }> = ({ className }) => {
  return <Image src={SolImage} alt="sol" className={cn('size-4', className)} />;
};

export default SolIcon;
