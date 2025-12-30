import { isSearchOpenAtom } from '@/components/Search';
import { MarketSkeleton } from '@/components/Skeleton/MarketSkeleton';
import SpotTokenCard from '@/components/SpotTokenCard';
import {
  useSelectedPool,
  useSpotMetaData,
} from '@/components/TradingPage/store/spot';
import { useIsMobile } from '@/hooks/use-mobile';
import { useSetAtom } from 'jotai';

const TokenCard = () => {
  const { spotMetaData, selectedPoolData } = useSpotMetaData();
  const { selectedPool } = useSelectedPool();
  const isMobile = useIsMobile();
  const setIsSearchOpen = useSetAtom(isSearchOpenAtom);

  if (!spotMetaData) {
    return (
      <div className="flex items-center gap-3">
        <div className="animate-shimmer aspect-square size-3 flex-shrink-0 rounded-full bg-gradient-to-r from-[#5E5E5E] via-[#C4C4C4] to-[#5E5E5E] bg-[length:200%_100%] opacity-15" />
        <MarketSkeleton
          className="h-8 w-40"
          avatarClassName="size-8"
          isSecondRowHidden={true}
          rightContainerClassName="h-5"
          firstRowClassName="h-5"
        />
      </div>
    );
  }

  return (
    <div className="cursor-pointer" onClick={() => setIsSearchOpen(true)}>
      <SpotTokenCard
        imageUrl={spotMetaData.imageUrl}
        name={spotMetaData.name}
        symbol={spotMetaData.symbol}
        dex={spotMetaData.launchDex}
        website={spotMetaData.website}
        telegram={spotMetaData.telegram}
        twitter={spotMetaData.twitter}
        tokenMint={spotMetaData.tokenMint}
        chain={spotMetaData.chain}
        showStarIcon={true}
        poolAddress={selectedPool ? selectedPoolData?.address : undefined}
        infoLayout={isMobile ? 'verticalTokenPage' : 'horizontal'}
        showSocial={false}
      />
    </div>
  );
};

export default TokenCard;
