/* eslint-disable @next/next/no-img-element */
import { cn } from '@/lib/utils';
import { FC, useMemo, useState } from 'react';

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
  useProxy?: boolean;
}> = ({ coin, className, useProxy = false }) => {
  const imageUrl = useMemo(
    () => getPerpsIconUrl(coin, useProxy),
    [coin, useProxy],
  );
  const [imageLoadError, setImageLoadError] = useState(false);
  const defaultImg = (
    <div
      className={cn(
        className,
        'bg-white-200 flex items-center justify-center overflow-hidden rounded-full text-xs font-bold text-slate-400',
      )}
    >
      {coin?.substring(0, 2)?.toUpperCase() || '?'}
    </div>
  );

  return imageLoadError || !imageUrl ? (
    defaultImg
  ) : (
    <img
      onError={() => setImageLoadError(true)}
      src={imageUrl}
      alt={coin}
      className={cn(className, whiteIcons.includes(coin) && 'bg-white')}
    />
  );
};

export default PerpsIcon;
