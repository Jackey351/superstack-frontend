import React, { FC } from 'react';
import USDCImage from '@/public/usdc.png';
import Image from 'next/image';
import { cn } from '@/lib/utils';

const USDCIcon: FC<{
  className?: string;
  imgProps?: Omit<
    React.ImgHTMLAttributes<HTMLImageElement>,
    'width' | 'height' | 'src' | 'alt'
  >;
}> = ({ className, imgProps }) => {
  return (
    <Image
      unoptimized
      src={USDCImage}
      alt="usdc"
      className={cn('size-4', className)}
      {...imgProps}
    />
  );
};

export default USDCIcon;
