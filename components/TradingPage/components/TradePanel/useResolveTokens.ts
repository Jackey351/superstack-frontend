import { BaseToken, TokenChain } from '@/services/OrderService/types';
import { useTradingPageContext } from '../../context';
import { useTokenMint } from '@/hooks/use-token-mint';
import { usePathname } from 'next/navigation';
import { useSpotMetaData } from '../../store/spot';
import { usePositions } from '@/hooks/use-positions';
import { TokenParams } from '@/services/OrderService/hooks/useToken/types';
import { useMemo } from 'react';
import { useParsePerpsId } from '@/app/perps/hooks/useParsePerpsId';
import { useOpenOnTradingPage } from '@/hooks/use-open-on-trading-page';
import { useSelectedMarket } from '../../store/perps/useSelectedMarket';

export const useResolveTokens = () => {
  const { currentBaseToken } = useTradingPageContext();
  const { tokenId } = useParsePerpsId();
  const { tokenMint } = useTokenMint();
  const pathname = usePathname();
  const { spotMetaData, selectedPoolData } = useSpotMetaData();
  const { solanaPositionsData } = usePositions();
  const { isLastVisitedMarketPerps } = useOpenOnTradingPage();
  const { selectedMarket } = useSelectedMarket();

  const tokens = useMemo(() => {
    let token: TokenParams;
    let baseToken: TokenParams;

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
      baseToken = {
        baseToken: currentBaseToken[chain ?? TokenChain.HyperPerps],
      };
    } else {
      switch (spotMetaData?.chain) {
        case 'solana': {
          const position = solanaPositionsData.find(
            (position) => position.metadata.tokenMint === tokenMint,
          );
          token = {
            tokenMint,
            chain: TokenChain.Solana,
            decimals: spotMetaData?.decimals ?? 0,
            imageUrl: spotMetaData?.imageUrl ?? '',
            symbol: spotMetaData?.symbol ?? '',
            marketCapUsd: selectedPoolData?.marketCapUsd ?? 0,
            priceUsd: selectedPoolData?.priceUsd ?? 0,
            balanceInNative: position?.amountInNative ?? 0,
            sellInitialsInNative: String(position?.sellInitialsInNative ?? 0),
            dex: selectedPoolData?.dex ?? '',
          };
          baseToken = {
            baseToken: currentBaseToken[TokenChain.Solana],
          };
          break;
        }
        case 'hypercore': {
          token = {
            pairName: tokenId,
            chain: TokenChain.HyperCore,
          };
          baseToken = {
            baseToken: currentBaseToken[TokenChain.HyperCore],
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
          baseToken = {
            baseToken: currentBaseToken[TokenChain.HyperEVM],
          };
          break;
        }
        default: {
          token = {
            baseToken: BaseToken.HyperPerpsUSDC,
          };
          baseToken = {
            symbol: BaseToken.HyperPerpsUSDC,
            chain: TokenChain.HyperPerps,
          };
          break;
        }
      }
    }
    return {
      token,
      baseToken,
    };
  }, [
    pathname,
    isLastVisitedMarketPerps,
    tokenId,
    currentBaseToken,
    spotMetaData?.chain,
    spotMetaData?.decimals,
    spotMetaData?.imageUrl,
    spotMetaData?.symbol,
    spotMetaData?.tokenMint,
    solanaPositionsData,
    tokenMint,
    selectedPoolData?.marketCapUsd,
    selectedPoolData?.priceUsd,
    selectedPoolData?.dex,
    selectedMarket,
  ]);

  return tokens;
};
