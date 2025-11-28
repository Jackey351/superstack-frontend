/* eslint-disable @next/next/no-img-element */
import { cn } from '@/lib/utils';
import React, { useState } from 'react';

const TokenImage = ({
  image,
  symbol,
  className,
}: {
  image?: string;
  symbol?: string;
  className?: string;
}) => {
  const [imageLoadError, setImageLoadError] = useState(false);
  const defaultImg = (
    <div className="text-xs font-medium text-slate-400">
      {symbol?.substring(0, 2)?.toUpperCase() || '?'}
    </div>
  );

  return (
    <div
      className={cn(
        'bg-white-100 flex size-8 items-center justify-center rounded-full',
        className,
      )}
    >
      {imageLoadError || !image ? (
        defaultImg
      ) : (
        <img
          src={image.replace('kBONK', 'BONK')}
          onError={() => {
            setImageLoadError(true);
          }}
          alt={symbol}
          className="h-full w-full rounded-full object-cover"
        />
      )}
    </div>
  );
};

export default TokenImage;
