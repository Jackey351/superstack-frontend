/* eslint-disable @next/next/no-img-element */
import { cn } from '@/lib/utils';
import { FC, useMemo, useState } from 'react';
import HyperliquidIcon from '../HyperliquidIcon';
import Image from 'next/image';
import { TokenChain } from '@/services/OrderService/types';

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

export const getPerpsIconUrl = (coin: string, useProxy = false) => {
  let name = coin;
  if (name?.startsWith('k')) {
    name = name.slice(1);
  }

  const originalUrl = `https://app.hyperliquid.xyz/coins/${name}.svg`;
  const finalUrl = useProxy
    ? `/api/image-proxy?url=${encodeURIComponent(originalUrl)}`
    : originalUrl;

  return finalUrl;
};

const PerpsIcon: FC<{
  coin: string;
  className?: string;
  chain?: string;
  imageUrl?: string;
  useProxy?: boolean;
}> = ({ coin, className, chain, imageUrl, useProxy = false }) => {
  const imgUrl = useMemo(
    () => imageUrl || getPerpsIconUrl(coin, useProxy),
    [coin, useProxy, imageUrl],
  );

  const [imageLoadError, setImageLoadError] = useState(false);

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
          onError={() => setImageLoadError(true)}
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
