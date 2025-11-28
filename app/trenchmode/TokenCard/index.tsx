'use client';

import { FC, memo, useCallback } from 'react';
import { cn } from '@/lib/utils';
import { useRouter } from 'next/navigation';
import { TrenchData } from '@/api/trench';
import Name from './Name';
import Stats from './Stats';
import BuyButton from './BuyButton';
import Social from './Social';
import Market from './Market';
import TokenImage from './TokenImage';
import { isEqual } from 'lodash-es';

const TokenCard: FC<{
  data: TrenchData;
  className?: string;
  isMigrated?: boolean;
}> = ({ className, data, isMigrated }) => {
  const router = useRouter();
  // const top10Holders = coin.holders.slice(0, 10);
  // const top10HoldersPercentage = top10Holders
  //   .reduce((acc, holder) => acc + holder.ownedPercentage, 0)
  //   .toFixed(0);
  // const devHolders = coin.holders.filter(
  //   (holder) => holder.holderId === coin.dev
  // );
  // const devPercentage = devHolders
  //   .reduce((acc, holder) => acc + holder.ownedPercentage, 0)
  //   .toFixed(0);
  // const snipers = coin.holders.filter((holder) => holder.isSniper);
  // const snipersPercentage = snipers
  //   .reduce((acc, holder) => acc + holder.ownedPercentage, 0)
  //   .toFixed(0);

  const handleClick = useCallback(() => {
    router.push(`/spot/${data.tokenMint}`);
  }, [data.tokenMint, router]);

  return (
    <div
      className={cn(
        'flex h-26 w-auto cursor-pointer items-center justify-between gap-3 overflow-hidden border-b px-4 transition-colors duration-200 hover:bg-[#161718] md:h-22.5',
        className,
      )}
      onClick={handleClick}
    >
      <TokenImage
        tokenMint={data.tokenMint}
        imageUrl={data.imageUrl}
        ticker={data.symbol}
        isMigrated={isMigrated}
        progress={data.bondingCurveProgress}
      />

      <div className="flex flex-1 flex-col gap-1.5 overflow-hidden">
        <div className="flex flex-2 items-center justify-between gap-2 overflow-hidden">
          <div className="flex h-full flex-col justify-between gap-1.5 overflow-hidden md:flex-col">
            <div className="flex flex-row gap-1.5 overflow-hidden md:flex-col">
              <div className="min-w-0 overflow-hidden">
                <Name
                  name={data.name}
                  ticker={data.symbol}
                  coinMint={data.tokenMint}
                />
              </div>
              <Social
                creationTime={data.creationTime}
                website={data.website}
                telegram={data.telegram}
                twitter={data.twitter}
                tokenMint={data.tokenMint}
              />
            </div>
          </div>
          <div className="hidden md:block">
            <BuyButton coinMint={data.tokenMint} />
          </div>
        </div>

        <div className="relative flex flex-col justify-between gap-2 overflow-hidden pt-0.5 md:flex-1 md:flex-row md:items-center md:gap-0">
          <Stats
            top10Holders={data.top10Holding}
            numHolders={data.holders}
            devHolders={data.devHolding}
            devSold={data.devSold}
            sniperHolding={data.sniperHolding}
            // insiders={data.insiders}
          />
          <Market
            people={data.holders}
            volume={data.volumeUsd}
            marketCap={data.marketCapUsd}
          />
          <div className="absolute top-1/2 right-0 mt-0.5 -translate-y-1/2 md:hidden">
            <BuyButton coinMint={data.tokenMint} />
          </div>
        </div>
      </div>
    </div>
  );
};

export default memo(TokenCard, (prev, next) => {
  return isEqual(prev, next);
});
