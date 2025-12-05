/* eslint-disable @next/next/no-img-element */
import { cn } from '@/lib/utils';
import React, { useState } from 'react';
import { TokenInfoList } from '@/components/DepositModal/store/chainConfig';
import { getPerpsIconUrl } from '@/components/PerpsIcon';

const TokenImage = ({
  image,
  symbol,
  className,
}: {
  image?: string;
  symbol?: string;
  className?: string;
}) => {
  const [failedUrl, setFailedUrl] = useState<string | undefined>();

  // edgecases
  image = image?.replace('kBONK', 'BONK');
  symbol = symbol?.replace('BZEC', 'ZEC');

  const defaultImg = (
    <div className="text-xs font-medium text-slate-400">
      {symbol?.substring(0, 2)?.toUpperCase() || '?'}
    </div>
  );

  const spotFallbackUrl = TokenInfoList.find(
    (t) => t.symbol.toUpperCase() === symbol?.toUpperCase(),
  )?.imageUrl;
  const perpsFallbackUrl = symbol ? getPerpsIconUrl(symbol) : undefined;

  const fallbackUrls = [image, spotFallbackUrl, perpsFallbackUrl].filter(
    (url): url is string => Boolean(url),
  );

  const src = fallbackUrls.find((url) => url !== failedUrl);

  return (
    <div
      className={cn(
        'bg-white-100 flex size-8 items-center justify-center rounded-full',
        className,
      )}
    >
      {!src ? (
        defaultImg
      ) : (
        <img
          src={src}
          onError={() => setFailedUrl(src)}
          alt={symbol}
          className="h-full w-full rounded-full object-cover"
        />
      )}
    </div>
  );
};

export default TokenImage;
