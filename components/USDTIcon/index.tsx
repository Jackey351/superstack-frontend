import React, { FC } from 'react';
import USDTImage from '@/public/usdt.png';
import Image from 'next/image';
import { cn } from '@/lib/utils';

const USDTIcon: FC<{
  className?: string;
  imgProps?: Omit<
    React.ImgHTMLAttributes<HTMLImageElement>,
    'width' | 'height' | 'src' | 'alt'
  >;
}> = ({ className, imgProps }) => {
  return (
    <Image
      src={USDTImage}
      alt="usdt"
      className={cn('size-4', className)}
      {...imgProps}
    />
  );
};

export default USDTIcon;
