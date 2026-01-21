import React, { FC, useState, useEffect } from 'react';
import Logo from '@/public/logo.svg';
import DisplayNumber from '../DisplayNumber';
import { Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';
import Title from './Title';
import Statistics from './Statistics';
import { usePNLShareContext } from './context';

export const PnLCardAspectRatio = 1.44;

const PnLCard: FC = () => {
  const { data, containerRef, background } = usePNLShareContext();
  const [bgImage, setBgImage] = useState<HTMLImageElement>();

  useEffect(() => {
    if (background?.image) {
      setBgImage(undefined);
      const img = new Image();
      img.src = background.isDefault
        ? background.image
        : `/api/image-proxy?url=${encodeURIComponent(background.image)}`;
      img.onload = () => {
        setBgImage(img);
      };
    }
  }, [background]);

  return (
    <div
      ref={containerRef}
      className="flex w-full flex-col"
      style={{
        aspectRatio: PnLCardAspectRatio,
      }}
    >
      <div
        className={cn(
          'relative flex w-full flex-1 flex-col items-start justify-between rounded-lg',
        )}
        style={{
          backgroundImage: `url(${bgImage?.src})`,
          backgroundSize: 'cover',
          backgroundPosition: 'center',
        }}
      >
        <div
          className={cn(
            'absolute inset-0 z-3 flex w-full flex-1 flex-col items-start justify-between',
            'rounded-lg pt-6 pb-4 pl-4',
            'md:pt-8 md:pb-5 md:pl-6',
          )}
        >
          <Logo className="text-brand-primary h-2.5 w-auto md:h-4" />
          <div className="flex flex-col gap-1 pt-4 md:gap-0">
            <Title />
            <DisplayNumber
              amount={data.pnlInUSD}
              prefix="$"
              showSign
              colored
              className="pt-1 text-2xl md:text-[56px]"
            />
            {data.pnlPercentage !== undefined &&
              isFinite(data.pnlPercentage) && (
                <div className="flex items-center gap-2">
                  <DisplayNumber
                    amount={data.pnlPercentage}
                    suffix="%"
                    showSign
                    colored
                    className="text-base md:text-[24px]"
                  />
                </div>
              )}
          </div>
          <Statistics />
        </div>
        {/* {bgImage && (
        <img className="absolute inset-0 z-1 h-full w-full" src={bgImage.src} />
      )} */}
        {!background?.isDefault && bgImage && (
          <div className="absolute inset-0 z-2 h-full w-full rounded-lg bg-gradient-to-r from-black to-transparent" />
        )}
        {!bgImage && background && (
          <div className="absolute inset-0 z-2 flex h-full w-full items-center justify-center">
            <Loader2 className="text-brand-primary size-10 animate-spin" />
          </div>
        )}
      </div>
    </div>
  );
};

export default PnLCard;
