/* eslint-disable @next/next/no-img-element */
import {
  IS_SIT_ENV,
  SOLANA_MINT,
  SOLANA_USDC_MINT,
  USDT_MINT,
} from '@/constants';
import { cn } from '@/lib/utils';
import React, { FC, ReactNode, useMemo, useState } from 'react';
import HyperliquidIcon from '../HyperliquidIcon';
import SolIcon from '../SolIcon';
import USDCIcon from '../USDCIcon';
import USDTIcon from '../USDTIcon';

export const getProxyImageUrl = (originalUrl: string) => {
  if (!originalUrl) {
    return originalUrl;
  }
  const finalUrl = `/api/image-proxy?url=${encodeURIComponent(originalUrl)}`;

  return finalUrl;
};

const TokenAvatar: FC<{
  tokenMint: string;
  src?: string;
  alt?: string;
  className?: string;
  chain?: string;
  subAvatar?: React.ReactNode;
  subAvatarClassName?: string;
  containerClassName?: string;
  searchClassName?: string;
  imgProps?: React.ImgHTMLAttributes<HTMLImageElement>;
  extraContent?: React.ReactNode;
  imageWrapperStyle?: React.CSSProperties;
  defaultImgClassName?: string;
  hideSubAvatar?: boolean;
  useProxy?: boolean;
  onClick?: () => void;
}> = ({
  tokenMint,
  src,
  alt,
  className,
  chain,
  containerClassName,
  imgProps,
  subAvatar,
  subAvatarClassName,
  extraContent,
  // searchClassName,
  imageWrapperStyle,
  defaultImgClassName,
  hideSubAvatar = !IS_SIT_ENV,
  useProxy = false,
  onClick,
}) => {
  // const [, setShowSearch] = useState(false);
  const [imageLoadError, setImageLoadError] = useState(false);
  const imageUrl = useMemo(
    () => (useProxy ? getProxyImageUrl(src ?? '') : src),
    [useProxy, src],
  );
  // const handleSearch = useCallback(() => {
  //   if (imageUrl) {
  //     window.open(
  //       `https://lens.google.com/uploadbyurl?url=${encodeURIComponent(imageUrl)}`,
  //     );
  //   }
  // }, [imageUrl]);

  const mainSize = imageWrapperStyle?.width || 32;
  const subAvatarSize = Math.max(10, Math.round(Number(mainSize) * 0.45));

  let finalSubAvatar: ReactNode = null;

  if (!hideSubAvatar) {
    if (subAvatar !== undefined) {
      finalSubAvatar = subAvatar;
    } else if (chain?.toLowerCase?.() === 'solana') {
      if (tokenMint !== SOLANA_MINT) {
        finalSubAvatar = (
          <div
            className="absolute -right-0.5 -bottom-0.5"
            style={{ width: subAvatarSize, height: subAvatarSize }}
          >
            <SolIcon className={cn('h-full w-full', subAvatarClassName)} />
          </div>
        );
      }
    } else if (
      chain?.toLowerCase?.() === 'hyperliquid' ||
      chain?.toLowerCase?.() === 'hypercore'
    ) {
      finalSubAvatar = (
        <div
          className="absolute -right-0.5 -bottom-0.5"
          style={{ width: subAvatarSize, height: subAvatarSize }}
        >
          <HyperliquidIcon
            className={cn('h-full w-full', subAvatarClassName)}
          />
        </div>
      );
    } else if (chain?.toLowerCase?.() === 'lighter') {
      finalSubAvatar = (
        <div
          className="absolute -right-0.5 -bottom-0.5"
          style={{ width: subAvatarSize, height: subAvatarSize }}
        >
          <img src="/lighter.svg" alt="lighter" className="size-4" />
        </div>
      );
    }
  }

  const defaultImg = (
    <div
      className={cn(
        'flex h-full w-full items-center justify-center text-sm font-medium text-slate-500',
        defaultImgClassName,
      )}
    >
      {alt?.substring(0, 2)?.toUpperCase() || '?'}
    </div>
  );
  let img = defaultImg;
  if (tokenMint === SOLANA_USDC_MINT) {
    img = (
      <USDCIcon
        className="h-full w-full rounded-full object-cover"
        imgProps={imgProps}
      />
    );
  } else if (tokenMint === USDT_MINT) {
    img = (
      <USDTIcon
        className="h-full w-full rounded-full object-cover"
        imgProps={imgProps}
      />
    );
  } else if (imageUrl && !imageLoadError) {
    img = (
      <img
        src={imageUrl}
        onError={() => setImageLoadError(true)}
        alt={alt}
        className="h-full w-full rounded-full object-cover"
        {...imgProps}
      />
    );
  }

  return (
    <div
      // onMouseEnter={() => setShowSearch(true)}
      // onMouseLeave={() => setShowSearch(false)}
      className={cn(
        'relative flex items-center justify-center',
        onClick && 'cursor-pointer',
        containerClassName,
      )}
      onClick={onClick}
    >
      <div
        className={cn(
          'flex h-full w-full items-center justify-center overflow-hidden rounded-full',
          tokenMint !== SOLANA_USDC_MINT &&
            tokenMint !== USDT_MINT &&
            'bg-white-200',
          className,
        )}
        style={{ aspectRatio: '1/1', ...imageWrapperStyle }}
      >
        {img}
      </div>
      {/* <div
        className={cn(
          'absolute inset-0 flex cursor-pointer items-center justify-center rounded-full bg-black/0 transition-all duration-200',
          showSearch && imageUrl
            ? 'bg-black/70 opacity-100'
            : 'pointer-events-none opacity-0',
          searchClassName,
        )}
        onClick={handleSearch}
      >
        <Camera className="size-4 text-slate-50" />
      </div> */}
      {finalSubAvatar}
      {extraContent}
    </div>
  );
};

export default TokenAvatar;
