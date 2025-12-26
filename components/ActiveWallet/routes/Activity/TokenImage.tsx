/* eslint-disable @next/next/no-img-element */
import { cn } from '@/lib/utils';
import React, { useState } from 'react';
import { getPerpsIconUrl } from '@/components/PerpsIcon';
import { getHyperliquidCoinInfo } from '@/services/OrderService/utils/getHyperliquidCoinInfo';
import { TokenChain } from '@/services/OrderService/types';
import { useHyperliquidMarketData } from '@/hooks/use-hyperliquid-market-data';

const TokenImage = ({
  image,
  symbol,
  className,
}: {
  image?: string;
  symbol?: string;
  className?: string;
}) => {
  const [failedUrls, setFailedUrls] = useState<Set<string>>(new Set());
  const { hyperCoreMarketData } = useHyperliquidMarketData();

  // edgecases
  image = image?.replace('kBONK', 'BONK');
  symbol = symbol?.replace('BZEC', 'ZEC');

  const defaultImg = (
    <div className="text-xs font-medium text-slate-400">
      {symbol?.substring(0, 2)?.toUpperCase() || '?'}
    </div>
  );

  const spotFallbackUrl = getHyperliquidCoinInfo({
    chain: TokenChain.HyperCore,
    pairName: `${symbol}_USDC`,
    hyperCoreMarketData,
    spotBalances: [],
  })?.imageUrl;
  const perpsFallbackUrl = symbol ? getPerpsIconUrl(symbol) : undefined;

  const fallbackUrls = [
    image,
    spotFallbackUrl,
    ...(perpsFallbackUrl ?? []),
  ].filter((url): url is string => Boolean(url));

  const src = fallbackUrls.find((url) => !failedUrls.has(url));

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
          onError={() => {
            setFailedUrls((prev) => new Set(prev).add(src));
          }}
          alt={symbol}
          className="h-full w-full rounded-full object-cover"
        />
      )}
    </div>
  );
};

export default TokenImage;
