/* eslint-disable @next/next/no-img-element */
import { cn } from '@/lib/utils';
import { FC, useEffect, useMemo, useState } from 'react';
import HyperliquidIcon from '../HyperliquidIcon';
import Image from 'next/image';
import { TokenChain } from '@/services/OrderService/types';
import { getDefaultStore } from 'jotai';
import { tokenImageAtom } from '@/context/hyperliquid/useTokenImage';

const whiteIcons = [
  'ONDO',
  'WLD',
  'XRP',
  'ETH',
  'XLM',
  'NEAR',
  'AR',
  'CFX',
  'DYM',
  'GALA',
  'BIGTIME',
];

export const getPerpsIconUrl = (coin: string, useProxy = false): string[] => {
  let name = coin;
  if (name?.startsWith('k')) {
    name = name.slice(1);
  }
  if (name?.includes(':')) {
    name = name.split(':')[1];
  }
  let formattedCoin = coin;
  if (coin?.includes(':')) {
    const [dex, symbol] = coin.split(':');
    formattedCoin = `${dex.toLowerCase()}:${symbol}`;
  }

  const tokenImages = getDefaultStore().get(tokenImageAtom);
  const imageUrl = tokenImages[coin] || tokenImages[formattedCoin];
  if (!imageUrl) {
    console.log('no image for', coin, formattedCoin);
  }

  const urls = [
    imageUrl,
    `https://app.hyperliquid.xyz/coins/${formattedCoin}.svg`,
    `https://app.hyperliquid.xyz/coins/${name}.svg`,
    `https://static.superstack.xyz/files/perp-images/${name}.png`,
  ].filter(Boolean);

  return useProxy
    ? urls.map((url) => `/api/image-proxy?url=${encodeURIComponent(url)}`)
    : urls;
};

const PerpsIcon: FC<{
  coin: string;
  className?: string;
  chain?: string;
  imageUrl?: string;
  useProxy?: boolean;
}> = ({ coin, className, chain, imageUrl, useProxy = false }) => {
  const imgUrls = useMemo(() => {
    const urls: string[] = [];
    if (imageUrl) {
      urls.push(imageUrl);
    }
    urls.push(...getPerpsIconUrl(coin, useProxy));
    return urls;
  }, [coin, useProxy, imageUrl]);

  const [currentUrlIndex, setCurrentUrlIndex] = useState(0);

  useEffect(() => {
    setCurrentUrlIndex(0);
  }, [imgUrls]);

  const imgUrl = imgUrls[currentUrlIndex];
  const imageLoadError = currentUrlIndex >= imgUrls.length;

  const defaultImg = (
    <div
      className={cn(
        className,
        'bg-white-200 flex h-full w-full items-center justify-center overflow-hidden rounded-full text-xs font-bold text-slate-400',
      )}
    >
      {coin?.substring(0, 2)?.toUpperCase() || '?'}
    </div>
  );

  const subAvatar = useMemo(() => {
    if (
      chain?.toLowerCase?.() === 'hyperliquid' ||
      chain?.toLowerCase?.() === 'hypercore' ||
      chain === TokenChain.HyperPerps
    ) {
      return (
        <div className="absolute right-0 bottom-0 z-1 h-[45%] w-[45%] translate-x-[15%] translate-y-[15%]">
          <HyperliquidIcon className={cn('h-full w-full')} />
        </div>
      );
    }
    if (
      chain?.toLowerCase?.() === 'lighter' ||
      chain === TokenChain.LighterPerps
    ) {
      return (
        <div className="absolute right-0 bottom-0 z-1 h-[45%] w-[45%] translate-x-[15%] translate-y-[15%]">
          <img src="/lighter.svg" alt="lighter" className="h-full w-full" />
        </div>
      );
    }
    return null;
  }, [chain]);

  return (
    <div className={cn('relative flex items-center', className)}>
      {subAvatar}
      {imageLoadError || !imgUrl ? (
        defaultImg
      ) : (
        <Image
          unoptimized
          onError={() => setCurrentUrlIndex((i) => i + 1)}
          src={imgUrl}
          alt={coin}
          fill
          className={cn(className, whiteIcons.includes(coin) && 'bg-white')}
          style={{ aspectRatio: '1/1' }}
        />
      )}
    </div>
  );
};

export default PerpsIcon;
