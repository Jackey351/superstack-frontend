import React, { useState } from 'react';
import PumpfunIcon from '@/public/pumpfun.svg';
import PumpfunYellowIcon from '@/public/pumpfun_yellow.svg';
import { cn } from '@/lib/utils';
import TokenAvatar from '@/components/TokenAvatar';

const TokenImage = ({
  tokenMint,
  imageUrl,
  ticker,
  isMigrated,
  progress,
}: {
  tokenMint: string;
  imageUrl: string;
  ticker: string;
  isMigrated?: boolean;
  progress?: number;
}) => {
  const [imageLoaded, setImageLoaded] = useState(false);
  const progressColor = isMigrated ? '#CBB93C' : '#54D38E';
  // const progressColor2 = isMigrated
  //   ? 'rgba(203, 185, 60, 0.3)'
  //   : 'rgb(84, 211, 142, 0.3)';

  return (
    <TokenAvatar
      tokenMint={tokenMint}
      src={imageUrl}
      alt={ticker}
      className="absolute z-2 aspect-square size-full rounded-full border"
      containerClassName="relative size-16 flex-[0_0_64px]"
      searchClassName="z-3"
      imageWrapperStyle={{
        width: 'calc(100% - 4px)',
        height: 'calc(100% - 4px)',
      }}
      imgProps={{
        onLoad: () => setImageLoaded(true),
      }}
      subAvatar={
        <div className="absolute -right-0.5 -bottom-1 z-4 flex size-4.5 items-center justify-center">
          {isMigrated ? <PumpfunYellowIcon /> : <PumpfunIcon />}
        </div>
      }
      extraContent={
        imageLoaded ? (
          <div
            className={cn('absolute rounded-full bg-black')}
            style={{
              backgroundImage: `conic-gradient(${progressColor}, ${progressColor} ${
                (progress ?? 0) * 100
              }%, transparent ${(progress ?? 0) * 100}%)`,
              left: 0,
              top: 0,
              right: 0,
              bottom: 0,
              zIndex: 1,
            }}
          />
        ) : null
      }
    />
  );
};

export default TokenImage;
