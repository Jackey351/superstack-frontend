import { BaseToken, TokenChain } from '@/services/OrderService/types';
import { useTradingPageContext } from '../../context';
import { usePathname } from 'next/navigation';
import { useSpotMetaData } from '../../store/spot';
import { TokenParams } from '@/services/OrderService/hooks/useToken/types';
import { useMemo } from 'react';
import { useParsePerpsId } from '@/app/perps/hooks/useParsePerpsId';
import { useOpenOnMarketsPage } from '@/hooks/use-open-on-trading-page';
import { useSelectedMarket } from '../../store/perps/useSelectedMarket';

export const useResolveTokens = () => {
  const { currentBaseTokenForOpenPosition, currentBaseTokenForClosePosition } =
    useTradingPageContext();
  const { tokenId } = useParsePerpsId();
  const pathname = usePathname();
  const { spotMetaData, selectedPoolData } = useSpotMetaData();
  const { isLastVisitedMarketPerps } = useOpenOnMarketsPage();
  const { selectedMarket } = useSelectedMarket();

  const tokens = useMemo(() => {
    let token: TokenParams;
    const baseTokenForOpenPosition = {
      baseToken: currentBaseTokenForOpenPosition as BaseToken,
    };
    const baseTokenForClosePosition = {
      baseToken: currentBaseTokenForClosePosition as BaseToken,
    };

    if (pathname.includes('/perps/') || isLastVisitedMarketPerps) {
      const chainMap: Record<
        string,
        TokenChain.HyperPerps | TokenChain.LighterPerps
      > = {
        hyperliquid: TokenChain.HyperPerps,
        lighter: TokenChain.LighterPerps,
      };
      const chain = chainMap[selectedMarket.toLowerCase()];
      token = {
        symbol: tokenId,
        chain: chain ?? TokenChain.HyperPerps,
      };
    } else {
      switch (spotMetaData?.chain) {
        case 'hypercore': {
          token = {
            pairName: tokenId,
            chain: TokenChain.HyperCore,
          };
          break;
        }
        case 'hyperevm': {
          token = {
            chain: TokenChain.HyperEVM,
            decimals: spotMetaData?.decimals ?? 0,
            imageUrl: spotMetaData?.imageUrl ?? '',
            symbol: spotMetaData?.symbol ?? '',
            address: spotMetaData?.tokenMint ?? '',
            marketCapUsd: selectedPoolData?.marketCapUsd ?? 0,
            priceUsd: selectedPoolData?.priceUsd ?? 0,
            balanceInNative: 0,
            sellInitialsInNative: '0',
          };
          break;
        }
        default: {
          token = {
            baseToken: BaseToken.SOL,
          };
          break;
        }
      }
    }
    return {
      token,
      baseTokenForOpenPosition,
      baseTokenForClosePosition,
    };
  }, [
    pathname,
    isLastVisitedMarketPerps,
    tokenId,
    currentBaseTokenForOpenPosition,
    currentBaseTokenForClosePosition,
    spotMetaData?.chain,
    spotMetaData?.decimals,
    spotMetaData?.imageUrl,
    spotMetaData?.symbol,
    spotMetaData?.tokenMint,
    selectedPoolData?.marketCapUsd,
    selectedPoolData?.priceUsd,
    selectedMarket,
  ]);

  return tokens;
};
