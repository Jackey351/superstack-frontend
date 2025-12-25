/* eslint-disable @next/next/no-img-element */
import React, { FC, useCallback, useMemo } from 'react';
import ColorThief from 'colorthief';
import { TradeType } from '../TradingPage/store/tradeType';
import { useSpotMetaData } from '../TradingPage/store/spot';
import { usePerpsTokenInfo } from '../TradingPage/store/perps/usePerpsTokenInfo';
import { getPerpsIconUrl } from '../PerpsIcon';

const Avatar: FC<{
  tradeType: TradeType;
  open: boolean;
  setDominantColor: (color: string) => void;
  imgRef: React.RefObject<HTMLImageElement | null>;
  symbol: string;
}> = ({ tradeType, open, setDominantColor, imgRef, symbol }) => {
  const { spotMetaData } = useSpotMetaData();
  const { universe } = usePerpsTokenInfo();

  const imageUrl = useMemo(() => {
    switch (tradeType) {
      case TradeType.PERPS: {
        return getPerpsIconUrl(universe?.name || '', true)?.[0] ?? '';
      }
      default: {
        return spotMetaData?.imageUrl;
      }
    }
  }, [tradeType, spotMetaData?.imageUrl, universe?.name]);

  const extractColor = useCallback(() => {
    if (imageUrl && open && imgRef.current) {
      try {
        if (
          imgRef.current.complete &&
          imgRef.current.naturalWidth > 0 &&
          imgRef.current.naturalHeight > 0
        ) {
          const colorThief = new ColorThief();
          const color = colorThief.getColor(imgRef.current).join(',');
          const background = `linear-gradient(180deg, rgba(${color}, 0.10) 0%, rgba(${color}, 0.00) 150px)`;
          console.log('Color extracted successfully:', background);
          setDominantColor(background);
        }
      } catch (error) {
        console.error('Failed to extract dominant color:', error);
        const fallbackColor =
          tradeType === TradeType.PERPS ? '59, 130, 246' : '34, 197, 94';
        const fallbackBackground = `linear-gradient(180deg, rgba(${fallbackColor}, 0.10) 0%, rgba(${fallbackColor}, 0.00) 150px)`;
        console.log('Using fallback color:', fallbackBackground);
        setDominantColor(fallbackBackground);
      }
    }
  }, [imageUrl, imgRef, open, setDominantColor, tradeType]);
  const handleImageLoad = useCallback(() => {
    // Add a small delay to ensure the image is fully rendered
    setTimeout(() => {
      extractColor();
    }, 100);
  }, [extractColor]);

  return (
    <div className="relative size-16">
      <img
        src={imageUrl}
        alt={symbol}
        className="flex h-full w-full items-center justify-center overflow-hidden rounded-full"
        crossOrigin="anonymous"
        onLoad={handleImageLoad}
        onError={() =>
          console.warn('Failed to load token image for color extraction')
        }
        ref={imgRef}
      />
    </div>
  );
};

export default Avatar;
